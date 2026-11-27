import { sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { deliveries, invoices, orders, purchaseOrders, quotations } from '@/lib/db/schema'

function padSeq(n: number): string {
  return String(n).padStart(4, '0')
}

async function yearCount(
  table:
    | typeof quotations
    | typeof orders
    | typeof invoices
    | typeof purchaseOrders
    | typeof deliveries,
): Promise<number> {
  const year = new Date().getFullYear()
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(table)
    .where(sql`extract(year from ${table.createdAt}) = ${year}`)
  return (row?.count ?? 0) + 1
}

export async function nextQuoteNumber(): Promise<string> {
  const seq = await yearCount(quotations)
  return `Q-${new Date().getFullYear()}-${padSeq(seq)}`
}

export async function nextOrderNumber(): Promise<string> {
  const seq = await yearCount(orders)
  return `ORD-${new Date().getFullYear()}-${padSeq(seq)}`
}

export async function nextInvoiceNumber(): Promise<string> {
  const seq = await yearCount(invoices)
  return `INV-${new Date().getFullYear()}-${padSeq(seq)}`
}

export async function nextPONumber(): Promise<string> {
  const seq = await yearCount(purchaseOrders)
  return `PO-${new Date().getFullYear()}-${padSeq(seq)}`
}

export async function nextDeliveryNumber(): Promise<string> {
  const seq = await yearCount(deliveries)
  return `DEL-${new Date().getFullYear()}-${padSeq(seq)}`
}
