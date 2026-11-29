import { desc, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { customers, quotationItems, quotations, user } from '@/lib/db/schema'
import type { QuotationItemRow, QuotationRow, QuotationStatus } from '@/lib/quotation-types'

export async function getAllQuotations(): Promise<QuotationRow[]> {
  const rows = await db
    .select({
      id: quotations.id,
      quoteNumber: quotations.quoteNumber,
      customerId: quotations.customerId,
      customerName: customers.name,
      customerEmail: customers.email,
      leadId: quotations.leadId,
      status: quotations.status,
      subtotal: quotations.subtotal,
      total: quotations.total,
      notes: quotations.notes,
      validUntil: quotations.validUntil,
      createdBy: quotations.createdBy,
      createdByName: user.name,
      createdAt: quotations.createdAt,
      updatedAt: quotations.updatedAt,
    })
    .from(quotations)
    .innerJoin(customers, eq(quotations.customerId, customers.id))
    .leftJoin(user, eq(quotations.createdBy, user.id))
    .orderBy(desc(quotations.createdAt))

  return rows.map((r) => ({ ...r, status: r.status as QuotationStatus }))
}

export async function getQuotationById(id: number): Promise<QuotationRow | null> {
  const rows = await db
    .select({
      id: quotations.id,
      quoteNumber: quotations.quoteNumber,
      customerId: quotations.customerId,
      customerName: customers.name,
      customerEmail: customers.email,
      leadId: quotations.leadId,
      status: quotations.status,
      subtotal: quotations.subtotal,
      total: quotations.total,
      notes: quotations.notes,
      validUntil: quotations.validUntil,
      createdBy: quotations.createdBy,
      createdByName: user.name,
      createdAt: quotations.createdAt,
      updatedAt: quotations.updatedAt,
    })
    .from(quotations)
    .innerJoin(customers, eq(quotations.customerId, customers.id))
    .leftJoin(user, eq(quotations.createdBy, user.id))
    .where(eq(quotations.id, id))
    .limit(1)

  const row = rows[0]
  if (!row) return null

  const items = await db
    .select()
    .from(quotationItems)
    .where(eq(quotationItems.quotationId, id))

  return {
    ...row,
    status: row.status as QuotationStatus,
    items: items as QuotationItemRow[],
  }
}

export async function getQuotationItems(quotationId: number): Promise<QuotationItemRow[]> {
  return db.select().from(quotationItems).where(eq(quotationItems.quotationId, quotationId))
}

export async function getQuotationsForCustomer(customerId: number): Promise<QuotationRow[]> {
  const rows = await db
    .select({
      id: quotations.id,
      quoteNumber: quotations.quoteNumber,
      customerId: quotations.customerId,
      customerName: customers.name,
      customerEmail: customers.email,
      leadId: quotations.leadId,
      status: quotations.status,
      subtotal: quotations.subtotal,
      total: quotations.total,
      notes: quotations.notes,
      validUntil: quotations.validUntil,
      createdBy: quotations.createdBy,
      createdByName: user.name,
      createdAt: quotations.createdAt,
      updatedAt: quotations.updatedAt,
    })
    .from(quotations)
    .innerJoin(customers, eq(quotations.customerId, customers.id))
    .leftJoin(user, eq(quotations.createdBy, user.id))
    .where(eq(quotations.customerId, customerId))
    .orderBy(desc(quotations.createdAt))

  return rows.map((r) => ({ ...r, status: r.status as QuotationStatus }))
}
