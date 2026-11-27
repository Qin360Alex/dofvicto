import { desc, eq, inArray, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { leads, user } from '@/lib/db/schema'
import type { LeadRow, LeadStatus } from '@/lib/lead-types'

const leadSelect = {
  id: leads.id,
  name: leads.name,
  phone: leads.phone,
  email: leads.email,
  productInterest: leads.productInterest,
  message: leads.message,
  source: leads.source,
  status: leads.status,
  assignedTo: leads.assignedTo,
  assigneeName: user.name,
  notes: leads.notes,
  customerId: leads.customerId,
  buyerSegment: leads.buyerSegment,
  createdAt: leads.createdAt,
  updatedAt: leads.updatedAt,
}

export async function getAllLeads(): Promise<LeadRow[]> {
  const rows = await db
    .select(leadSelect)
    .from(leads)
    .leftJoin(user, eq(leads.assignedTo, user.id))
    .orderBy(desc(leads.createdAt))

  return rows.map((row) => ({
    ...row,
    status: row.status as LeadStatus,
  }))
}

export async function getLeadById(id: number): Promise<LeadRow | null> {
  const rows = await db
    .select(leadSelect)
    .from(leads)
    .leftJoin(user, eq(leads.assignedTo, user.id))
    .where(eq(leads.id, id))
    .limit(1)

  const row = rows[0]
  if (!row) return null
  return { ...row, status: row.status as LeadStatus }
}

export async function getLeadStats() {
  const [result] = await db
    .select({
      total: sql<number>`count(*)::int`,
      newCount: sql<number>`count(*) filter (where ${leads.status} = 'new')::int`,
      active: sql<number>`count(*) filter (where ${leads.status} not in ('won', 'lost'))::int`,
      won: sql<number>`count(*) filter (where ${leads.status} = 'won')::int`,
    })
    .from(leads)

  return result ?? { total: 0, newCount: 0, active: 0, won: 0 }
}

export async function getSalesTeam() {
  return db
    .select({ id: user.id, name: user.name })
    .from(user)
    .where(inArray(user.role, ['super_admin', 'sales']))
    .orderBy(user.name)
}
