import { desc, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { customers, orderItems, orders, user } from '@/lib/db/schema'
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
  }
}
