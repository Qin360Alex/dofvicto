'use server'

import { revalidatePath } from 'next/cache'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { customers, deliveries, orders } from '@/lib/db/schema'
import { requireRole } from '@/lib/rbac'
import { DOFVICTO_BRANCH } from '@/lib/company'
import { nextDeliveryNumber } from '@/lib/document-numbers'
import { DELIVERY_STATUSES, type DeliveryStatus } from '@/lib/delivery-types'
import { updateOrderStatus } from '@/app/actions/orders'
import type { OrderStatus } from '@/lib/order-types'

export type DeliveryActionState = { success: boolean; message: string }

const ACTIVE_DELIVERY_STATUSES = ['scheduled', 'in_transit'] as const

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

  const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1)
  if (!order) return { success: false, message: 'Order not found.' }
  if (order.status === 'cancelled' || order.status === 'draft') {
    return { success: false, message: 'Confirm the order before scheduling delivery.' }
  }

  const [existing] = await db.select().from(deliveries).where(eq(deliveries.orderId, orderId)).limit(1)
  if (existing && ACTIVE_DELIVERY_STATUSES.includes(existing.status as (typeof ACTIVE_DELIVERY_STATUSES)[number])) {
    return { success: false, message: 'This order already has an active delivery run.' }
  }
  if (existing && existing.status === 'delivered') {
    return { success: false, message: 'Delivery already completed for this order.' }
  }

  const [customer] = await db.select().from(customers).where(eq(customers.id, order.customerId)).limit(1)

  const scheduledDate = scheduledDateIso ? new Date(scheduledDateIso) : null
  const scheduled =
    scheduledDate && !Number.isNaN(scheduledDate.getTime()) ? scheduledDate : null

  if (existing && (existing.status === 'failed' || existing.status === 'cancelled')) {
    await db
      .update(deliveries)
      .set({
        status: 'scheduled',
        assignedTo: assignedTo?.trim() || null,
        scheduledDate: scheduled,
        deliveryAddress: order.deliveryAddress ?? customer?.location,
        recipientPhone: customer?.phone ?? null,
        dispatchedAt: null,
        deliveredAt: null,
        updatedAt: new Date(),
      })
      .where(eq(deliveries.id, existing.id))

    revalidatePath('/dashboard/deliveries')
    revalidatePath(`/dashboard/deliveries/${existing.id}`)
    revalidatePath(`/dashboard/orders/${orderId}`)
    revalidatePath('/portal/orders')

    return {
      success: true,
      message: `Delivery ${existing.deliveryNumber} rescheduled.`,
    }
  }

  const deliveryNumber = await nextDeliveryNumber()

  await db.insert(deliveries).values({
    deliveryNumber,
    orderId,
    status: 'scheduled',
    assignedTo: assignedTo?.trim() || null,
    scheduledDate: scheduled,
    deliveryAddress: order.deliveryAddress ?? customer?.location,
    recipientPhone: customer?.phone ?? null,
    branch: DOFVICTO_BRANCH.code,
    createdBy: session.user.id,
  })

  revalidatePath('/dashboard/deliveries')
  revalidatePath(`/dashboard/orders/${orderId}`)
  revalidatePath('/portal/orders')

  return {
    success: true,
    message: `Delivery ${deliveryNumber} scheduled.`,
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

  revalidatePath(`/dashboard/deliveries/${deliveryId}`)
  revalidatePath(`/portal/orders/${existing.orderId}`)

  return { success: true, message: 'Delivery notes saved.' }
}