import { desc, eq, sql } from 'drizzle-orm'
import type { CustomerRow } from '@/lib/customer-types'
import { db } from '@/lib/db'
import { customers } from '@/lib/db/schema'
import type { CustomerSegment } from '@/lib/customer-types'

export async function getAllCustomers(): Promise<CustomerRow[]> {
  const rows = await db.select().from(customers).orderBy(desc(customers.createdAt))
  return rows.map((row) => ({
    ...row,
    segment: row.segment as CustomerSegment,
  }))
}

export async function getCustomerById(id: number): Promise<CustomerRow | null> {
  const rows = await db.select().from(customers).where(eq(customers.id, id)).limit(1)
  const row = rows[0]
  if (!row) return null
  return { ...row, segment: row.segment as CustomerSegment }
}

export async function getCustomerByUserId(userId: string): Promise<CustomerRow | null> {
  const rows = await db.select().from(customers).where(eq(customers.userId, userId)).limit(1)
  const row = rows[0]
  if (!row) return null
  return { ...row, segment: row.segment as CustomerSegment }
}

export async function getCustomerCount(): Promise<number> {
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(customers)
  return row?.count ?? 0
}
