import { and, desc, eq, inArray } from 'drizzle-orm'
import { orderIdsAlreadyInvoiced } from '@/lib/invoices'
import { db } from '@/lib/db'
import { customers, deliveries, orderItems, orders, user } from '@/lib/db/schema'
import type { OrderItemRow, OrderRow, OrderStatus } from '@/lib/order-types'

const orderSelect = {
  id: orders.id,
  orderNumber: orders.orderNumber,
  customerId: orders.customerId,
  customerName: customers.name,
  customerEmail: customers.email,
  quotationId: orders.quotationId,
  status: orders.status,
  subtotal: orders.subtotal,
  total: orders.total,
  notes: orders.notes,
  deliveryAddress: orders.deliveryAddress,
  lpoReference: orders.lpoReference,
  awaitingStockConfirm: orders.awaitingStockConfirm,
  stockDeductedAt: orders.stockDeductedAt,
  createdBy: orders.createdBy,
  createdByName: user.name,
  createdAt: orders.createdAt,
  updatedAt: orders.updatedAt,
}

export async function getAllOrders(): Promise<OrderRow[]> {
  const rows = await db
    .select(orderSelect)
    .from(orders)
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .leftJoin(user, eq(orders.createdBy, user.id))
    .orderBy(desc(orders.createdAt))

  return rows.map((r) => ({ ...r, status: r.status as OrderStatus }))
}

export async function getOrdersForCustomer(customerId: number): Promise<OrderRow[]> {
  const rows = await db
    .select(orderSelect)
    .from(orders)
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .leftJoin(user, eq(orders.createdBy, user.id))
    .where(eq(orders.customerId, customerId))
    .orderBy(desc(orders.createdAt))

  return rows.map((r) => ({ ...r, status: r.status as OrderStatus }))
}

/** Orders that have a delivery run assigned to this driver (drivers only see their own work). */
export async function getOrdersForDriver(driverId: string): Promise<OrderRow[]> {
  const assigned = await db
    .selectDistinct({ orderId: deliveries.orderId })
    .from(deliveries)
    .where(eq(deliveries.assignedTo, driverId))
  const ids = assigned.map((a) => a.orderId)
  if (ids.length === 0) return []

  const rows = await db
    .select(orderSelect)
    .from(orders)
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .leftJoin(user, eq(orders.createdBy, user.id))
    .where(inArray(orders.id, ids))
    .orderBy(desc(orders.createdAt))

  return rows.map((r) => ({ ...r, status: r.status as OrderStatus }))
}

export async function isOrderAssignedToDriver(orderId: number, driverId: string): Promise<boolean> {
  const rows = await db
    .select({ id: deliveries.id })
    .from(deliveries)
    .where(and(eq(deliveries.orderId, orderId), eq(deliveries.assignedTo, driverId)))
    .limit(1)
  return rows.length > 0
}

export async function getOrderById(id: number): Promise<OrderRow | null> {
  const rows = await db
    .select(orderSelect)
    .from(orders)
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .leftJoin(user, eq(orders.createdBy, user.id))
    .where(eq(orders.id, id))
    .limit(1)

  const row = rows[0]
  if (!row) return null

  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, id))

  return {
    ...row,
    status: row.status as OrderStatus,
    items: items as OrderItemRow[],
  }
}

export async function getOrderStats() {
  const all = await getAllOrders()
  return {
    total: all.length,
    active: all.filter((o) => !['completed', 'cancelled'].includes(o.status)).length,
    completed: all.filter((o) => o.status === 'completed').length,
    awaitingStockConfirm: all.filter((o) => o.awaitingStockConfirm).length,
  }
}

export async function getOrdersAwaitingStockConfirm(): Promise<OrderRow[]> {
  const all = await getAllOrders()
  return all.filter((o) => o.awaitingStockConfirm && !o.stockDeductedAt)
}

export async function getOrdersReadyToInvoice(limit = 12): Promise<OrderRow[]> {
  const invoiced = await orderIdsAlreadyInvoiced()
  const all = await getAllOrders()
  return all
    .filter((o) => !['draft', 'cancelled'].includes(o.status) && !invoiced.has(o.id))
    .slice(0, limit)
}
