import { desc, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { customers, invoiceItems, invoices, orders } from '@/lib/db/schema'
import type { InvoiceItemRow, InvoiceRow, InvoiceStatus } from '@/lib/invoice-types'

export async function getAllInvoices(): Promise<InvoiceRow[]> {
  const rows = await db
    .select({
      id: invoices.id,
      invoiceNumber: invoices.invoiceNumber,
      orderId: invoices.orderId,
      orderNumber: orders.orderNumber,
      customerId: invoices.customerId,
      customerName: customers.name,
      customerEmail: customers.email,
      status: invoices.status,
      subtotal: invoices.subtotal,
      total: invoices.total,
      amountPaid: invoices.amountPaid,
      dueDate: invoices.dueDate,
      notes: invoices.notes,
      createdAt: invoices.createdAt,
      updatedAt: invoices.updatedAt,
    })
    .from(invoices)
    .innerJoin(orders, eq(invoices.orderId, orders.id))
    .innerJoin(customers, eq(invoices.customerId, customers.id))
    .orderBy(desc(invoices.createdAt))

  return rows.map((r) => ({ ...r, status: r.status as InvoiceStatus }))
}

export async function getInvoiceById(id: number): Promise<InvoiceRow | null> {
  const rows = await db
    .select({
      id: invoices.id,
      invoiceNumber: invoices.invoiceNumber,
      orderId: invoices.orderId,
      orderNumber: orders.orderNumber,
      customerId: invoices.customerId,
      customerName: customers.name,
      customerEmail: customers.email,
      status: invoices.status,
      subtotal: invoices.subtotal,
      total: invoices.total,
      amountPaid: invoices.amountPaid,
      dueDate: invoices.dueDate,
      notes: invoices.notes,
      createdAt: invoices.createdAt,
      updatedAt: invoices.updatedAt,
    })
    .from(invoices)
    .innerJoin(orders, eq(invoices.orderId, orders.id))
    .innerJoin(customers, eq(invoices.customerId, customers.id))
    .where(eq(invoices.id, id))
    .limit(1)

  const row = rows[0]
  if (!row) return null

  const items = await db.select().from(invoiceItems).where(eq(invoiceItems.invoiceId, id))

  return {
    ...row,
    status: row.status as InvoiceStatus,
    items: items as InvoiceItemRow[],
  }
}

export async function getInvoicesForCustomer(customerId: number): Promise<InvoiceRow[]> {
  const rows = await db
    .select({
      id: invoices.id,
      invoiceNumber: invoices.invoiceNumber,
      orderId: invoices.orderId,
      orderNumber: orders.orderNumber,
      customerId: invoices.customerId,
      customerName: customers.name,
      customerEmail: customers.email,
      status: invoices.status,
      subtotal: invoices.subtotal,
      total: invoices.total,
      amountPaid: invoices.amountPaid,
      dueDate: invoices.dueDate,
      notes: invoices.notes,
      createdAt: invoices.createdAt,
      updatedAt: invoices.updatedAt,
    })
    .from(invoices)
    .innerJoin(orders, eq(invoices.orderId, orders.id))
    .innerJoin(customers, eq(invoices.customerId, customers.id))
    .where(eq(invoices.customerId, customerId))
    .orderBy(desc(invoices.createdAt))

  return rows.map((r) => ({ ...r, status: r.status as InvoiceStatus }))
}

export async function getInvoiceByOrderId(orderId: number): Promise<InvoiceRow | null> {
  const rows = await db.select({ id: invoices.id }).from(invoices).where(eq(invoices.orderId, orderId)).limit(1)
  if (!rows[0]) return null
  return getInvoiceById(rows[0].id)
}
