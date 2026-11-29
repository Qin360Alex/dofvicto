'use server'

import { revalidatePath } from 'next/cache'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { deliveries } from '@/lib/db/schema'
import { requireRole } from '@/lib/rbac'
import { scheduleDeliveryForOrder } from '@/lib/delivery-schedule'
import {
  DELIVERY_STATUSES,
  DELIVERY_STATUS_LABELS,
  getAllowedDeliveryTransitions,
  type DeliveryStatus,
} from '@/lib/delivery-types'
import { updateOrderStatus } from '@/app/actions/orders'
import type { OrderStatus } from '@/lib/order-types'

export type DeliveryActionState = { success: boolean; message: string }

async function syncOrderForDelivery(orderId: number, status: DeliveryStatus) {
  let orderStatus: OrderStatus | null = null
  if (status === 'in_transit') orderStatus = 'dispatched'
  else if (status === 'delivered') orderStatus = 'delivered'
  if (orderStatus) {
    await updateOrderStatus(orderId, orderStatus)
  }
}

export async function createDeliveryForOrder(
  orderId: number,
  scheduledDateIso?: string | null,
  assignedTo?: string | null,
): Promise<DeliveryActionState> {
  const session = await requireRole(['super_admin', 'sales'])

  const scheduledDate = scheduledDateIso ? new Date(scheduledDateIso) : null
  const scheduled =
    scheduledDate && !Number.isNaN(scheduledDate.getTime()) ? scheduledDate : null

  const result = await scheduleDeliveryForOrder({
    orderId,
    createdBy: session.user.id,
    scheduledDate: scheduled,
    assignedTo: assignedTo ?? null,
    notify: true,
    source: 'manual',
  })

  if (!result.ok) return { success: false, message: result.message }

  revalidatePath('/dashboard/deliveries')
  revalidatePath(`/dashboard/orders/${orderId}`)
  revalidatePath('/portal/orders')

  return {
    success: true,
    message: result.created
      ? `Delivery ${result.deliveryNumber} scheduled.`
      : `Delivery ${result.deliveryNumber} already active.`,
  }
}

export async function assignDeliveryDriver(
  deliveryId: number,
  assignedTo: string | null,
): Promise<DeliveryActionState> {
  await requireRole(['super_admin'])

  const [existing] = await db.select().from(deliveries).where(eq(deliveries.id, deliveryId)).limit(1)
  if (!existing) return { success: false, message: 'Delivery not found.' }
  if (['delivered', 'cancelled'].includes(existing.status)) {
    return { success: false, message: 'Cannot reassign a closed delivery.' }
  }

  await db
    .update(deliveries)
    .set({ assignedTo: assignedTo?.trim() || null, updatedAt: new Date() })
    .where(eq(deliveries.id, deliveryId))

  revalidatePath('/dashboard/deliveries')
  revalidatePath(`/dashboard/deliveries/${deliveryId}`)

  return { success: true, message: 'Driver updated.' }
}

export async function updateDeliveryStatus(
  deliveryId: number,
  status: DeliveryStatus,
): Promise<DeliveryActionState> {
  const session = await requireRole(['super_admin', 'delivery'])

  if (!(DELIVERY_STATUSES as readonly string[]).includes(status)) {
    return { success: false, message: 'Invalid status.' }
  }

  const [existing] = await db.select().from(deliveries).where(eq(deliveries.id, deliveryId)).limit(1)
  if (!existing) return { success: false, message: 'Delivery not found.' }

  if (session.user.role === 'delivery' && existing.assignedTo !== session.user.id) {
    return { success: false, message: 'This delivery is not assigned to you.' }
  }

  const current = existing.status as DeliveryStatus
  if (!getAllowedDeliveryTransitions(current, session.user.role ?? '').includes(status)) {
    return {
      success: false,
      message: `Can't move a run from ${DELIVERY_STATUS_LABELS[current]} to ${DELIVERY_STATUS_LABELS[status]}.`,
    }
  }

  if (
    status === 'delivered' &&
    session.user.role === 'delivery' &&
    !existing.proofImageUrl?.trim() &&
    !existing.proofNotes?.trim()
  ) {
    return {
      success: false,
      message: 'Add a proof-of-delivery photo or note (who received it) before marking delivered.',
    }
  }

  const now = new Date()
  const patch: Partial<typeof deliveries.$inferInsert> = {
    status,
    updatedAt: now,
  }
  if (status === 'in_transit' && !existing.dispatchedAt) patch.dispatchedAt = now
  if (status === 'delivered' && !existing.deliveredAt) patch.deliveredAt = now

  await db.update(deliveries).set(patch).where(eq(deliveries.id, deliveryId))

  if (status === 'in_transit' || status === 'delivered') {
    await syncOrderForDelivery(existing.orderId, status)
  }

  revalidatePath('/dashboard/deliveries')
  revalidatePath(`/dashboard/deliveries/${deliveryId}`)
  revalidatePath(`/dashboard/orders/${existing.orderId}`)
  revalidatePath('/portal/orders')
  revalidatePath(`/portal/orders/${existing.orderId}`)

  return { success: true, message: 'Delivery status updated.' }
}

export async function updateDeliveryProof(
  deliveryId: number,
  proofImageUrl: string | null,
  proofNotes: string | null,
  driverNotes: string | null,
): Promise<DeliveryActionState> {
  const session = await requireRole(['super_admin', 'delivery'])

  const [existing] = await db.select().from(deliveries).where(eq(deliveries.id, deliveryId)).limit(1)
  if (!existing) return { success: false, message: 'Delivery not found.' }

  if (session.user.role === 'delivery' && existing.assignedTo !== session.user.id) {
    return { success: false, message: 'This delivery is not assigned to you.' }
  }

  await db
    .update(deliveries)
    .set({
      proofImageUrl: proofImageUrl?.trim() || null,
      proofNotes: proofNotes?.trim() || null,
      driverNotes: driverNotes?.trim() || null,
      updatedAt: new Date(),
    })
    .where(eq(deliveries.id, deliveryId))

  revalidatePath('/dashboard/deliveries')
  revalidatePath(`/dashboard/deliveries/${deliveryId}`)
  revalidatePath(`/portal/orders/${existing.orderId}`)

  return { success: true, message: 'Proof of delivery saved.' }
}