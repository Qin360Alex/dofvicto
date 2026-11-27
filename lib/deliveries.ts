import { desc, eq, or } from 'drizzle-orm'
import { alias } from 'drizzle-orm/pg-core'
import { db } from '@/lib/db'
import { customers, deliveries, orders, user } from '@/lib/db/schema'
import type { DeliveryRow, DeliveryStatus } from '@/lib/delivery-types'
import type { Role } from '@/lib/roles'

const assignedUser = alias(user, 'delivery_assigned_user')
const creatorUser = alias(user, 'delivery_creator_user')

const deliverySelect = {
  id: deliveries.id,
  deliveryNumber: deliveries.deliveryNumber,
  orderId: deliveries.orderId,
  orderNumber: orders.orderNumber,
  customerName: customers.name,
  status: deliveries.status,
  assignedTo: deliveries.assignedTo,
  assignedToName: assignedUser.name,
  scheduledDate: deliveries.scheduledDate,
  dispatchedAt: deliveries.dispatchedAt,
  deliveredAt: deliveries.deliveredAt,
  deliveryAddress: deliveries.deliveryAddress,
  recipientPhone: deliveries.recipientPhone,
  driverNotes: deliveries.driverNotes,
  proofImageUrl: deliveries.proofImageUrl,
  proofNotes: deliveries.proofNotes,
  branch: deliveries.branch,
  createdBy: deliveries.createdBy,
  createdByName: creatorUser.name,
  createdAt: deliveries.createdAt,
  updatedAt: deliveries.updatedAt,
}

function mapRow(
  r: Omit<DeliveryRow, 'status' | 'createdByName'> & {
    status: string
    createdByName: string | null
    assignedToName: string | null
  },
): DeliveryRow {
  return {
    ...r,
    status: r.status as DeliveryStatus,
    createdByName: r.createdByName,
    assignedToName: r.assignedToName,
  }
}

export async function getAllDeliveries(): Promise<DeliveryRow[]> {
  const rows = await db
    .select(deliverySelect)
    .from(deliveries)
    .innerJoin(orders, eq(deliveries.orderId, orders.id))
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .leftJoin(assignedUser, eq(deliveries.assignedTo, assignedUser.id))
    .leftJoin(creatorUser, eq(deliveries.createdBy, creatorUser.id))
    .orderBy(desc(deliveries.createdAt))

  return rows.map((r) => mapRow(r))
}

export async function getDeliveriesForStaff(
  role: Role,
  userId: string,
): Promise<DeliveryRow[]> {
  if (role === 'delivery') {
    const rows = await db
      .select(deliverySelect)
      .from(deliveries)
      .innerJoin(orders, eq(deliveries.orderId, orders.id))
      .innerJoin(customers, eq(orders.customerId, customers.id))
      .leftJoin(assignedUser, eq(deliveries.assignedTo, assignedUser.id))
      .leftJoin(creatorUser, eq(deliveries.createdBy, creatorUser.id))
      .where(eq(deliveries.assignedTo, userId))
      .orderBy(desc(deliveries.createdAt))
    return rows.map((r) => mapRow(r))
  }
  return getAllDeliveries()
}

export async function getDeliveryById(id: number): Promise<DeliveryRow | null> {
  const rows = await db
    .select(deliverySelect)
    .from(deliveries)
    .innerJoin(orders, eq(deliveries.orderId, orders.id))
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .leftJoin(assignedUser, eq(deliveries.assignedTo, assignedUser.id))
    .leftJoin(creatorUser, eq(deliveries.createdBy, creatorUser.id))
    .where(eq(deliveries.id, id))
    .limit(1)

  const row = rows[0]
  if (!row) return null
  return mapRow(row)
}

export async function getDeliveryByOrderId(orderId: number): Promise<DeliveryRow | null> {
  const rows = await db
    .select(deliverySelect)
    .from(deliveries)
    .innerJoin(orders, eq(deliveries.orderId, orders.id))
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .leftJoin(assignedUser, eq(deliveries.assignedTo, assignedUser.id))
    .leftJoin(creatorUser, eq(deliveries.createdBy, creatorUser.id))
    .where(eq(deliveries.orderId, orderId))
    .limit(1)

  const row = rows[0]
  if (!row) return null
  return mapRow(row)
}

export type DriverOption = { id: string; name: string; email: string }

export async function getDeliveryDrivers(): Promise<DriverOption[]> {
  const rows = await db
    .select({ id: user.id, name: user.name, email: user.email })
    .from(user)
    .where(or(eq(user.role, 'delivery'), eq(user.role, 'super_admin')))
    .orderBy(user.name)

  return rows.map((r) => ({
    id: r.id,
    name: r.name?.trim() || r.email,
    email: r.email,
  }))
}

export async function getDeliveryStats() {
  const all = await getAllDeliveries()
  return {
    total: all.length,
    active: all.filter((d) => !['delivered', 'cancelled', 'failed'].includes(d.status)).length,
    inTransit: all.filter((d) => d.status === 'in_transit').length,
    delivered: all.filter((d) => d.status === 'delivered').length,
  }
}