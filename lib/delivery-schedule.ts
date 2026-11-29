import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { customers, deliveries, orders } from '@/lib/db/schema'
import { DOFVICTO_BRANCH } from '@/lib/company'
import { nextDeliveryNumber } from '@/lib/document-numbers'
import {
  sendDeliveryScheduledToCustomer,
  sendDeliveryScheduledToStaff,
} from '@/lib/email'

const ACTIVE = ['scheduled', 'in_transit'] as const

export type ScheduleDeliveryResult =
  | { ok: true; deliveryId: number; deliveryNumber: string; created: boolean }
  | { ok: false; message: string }

export async function scheduleDeliveryForOrder(opts: {
  orderId: number
  createdBy: string
  scheduledDate?: Date | null
  assignedTo?: string | null
  notify: boolean
  source: 'auto' | 'manual'
}): Promise<ScheduleDeliveryResult> {
  const [order] = await db.select().from(orders).where(eq(orders.id, opts.orderId)).limit(1)
  if (!order) return { ok: false, message: 'Order not found.' }
  if (order.status === 'cancelled' || order.status === 'draft') {
    return { ok: false, message: 'Confirm the order before scheduling delivery.' }
  }

  const [existing] = await db.select().from(deliveries).where(eq(deliveries.orderId, opts.orderId)).limit(1)

  if (existing && ACTIVE.includes(existing.status as (typeof ACTIVE)[number])) {
    return {
      ok: true,
      deliveryId: existing.id,
      deliveryNumber: existing.deliveryNumber,
      created: false,
    }
  }
  if (existing?.status === 'delivered') {
    return { ok: false, message: 'Delivery already completed.' }
  }

  const [customer] = await db.select().from(customers).where(eq(customers.id, order.customerId)).limit(1)

  let deliveryId: number
  let deliveryNumber: string
  let created = false

  if (existing && (existing.status === 'failed' || existing.status === 'cancelled')) {
    await db
      .update(deliveries)
      .set({
        status: 'scheduled',
        assignedTo: opts.assignedTo?.trim() || null,
        scheduledDate: opts.scheduledDate ?? null,
        deliveryAddress: order.deliveryAddress ?? customer?.location,
        recipientPhone: customer?.phone ?? null,
        dispatchedAt: null,
        deliveredAt: null,
        updatedAt: new Date(),
      })
      .where(eq(deliveries.id, existing.id))
    deliveryId = existing.id
    deliveryNumber = existing.deliveryNumber
  } else {
    deliveryNumber = await nextDeliveryNumber()
    const [row] = await db
      .insert(deliveries)
      .values({
        deliveryNumber,
        orderId: opts.orderId,
        status: 'scheduled',
        assignedTo: opts.assignedTo?.trim() || null,
        scheduledDate: opts.scheduledDate ?? null,
        deliveryAddress: order.deliveryAddress ?? customer?.location,
        recipientPhone: customer?.phone ?? null,
        branch: DOFVICTO_BRANCH.code,
        createdBy: opts.createdBy,
      })
      .returning({ id: deliveries.id })
    if (!row) return { ok: false, message: 'Could not create delivery.' }
    deliveryId = row.id
    created = true
  }

  if (opts.notify) {
    const payload = {
      orderNumber: order.orderNumber,
      deliveryNumber,
      customerName: customer?.name ?? 'Customer',
      deliveryAddress: order.deliveryAddress ?? customer?.location ?? undefined,
      scheduledDate: opts.scheduledDate ?? undefined,
      source: opts.source,
    }
    sendDeliveryScheduledToStaff(payload)
    if (customer?.email) {
      sendDeliveryScheduledToCustomer({ ...payload, to: customer.email })
    }
  }

  return { ok: true, deliveryId, deliveryNumber, created }
}