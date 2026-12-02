'use server'

import { revalidatePath } from 'next/cache'
import { eq, inArray } from 'drizzle-orm'
import { db } from '@/lib/db'
import { CASH_ONLY_POLICY } from '@/lib/company'
import { invoiceItems, invoiceOrders, invoices, orderItems, orders } from '@/lib/db/schema'
import { nextInvoiceNumber } from '@/lib/document-numbers'
import { getBillingProfile } from '@/lib/billing-profiles'
import { buildInvoiceLines, paymentTerms } from '@/lib/invoice-builder'
import { getInvoiceByOrderId, orderIdsAlreadyInvoiced } from '@/lib/invoices'
import { getOrdersForCustomer } from '@/lib/orders'
import type { OrderRow } from '@/lib/order-types'
import { requireRole } from '@/lib/rbac'
import { getSettings } from '@/lib/settings'
import { INVOICE_STATUSES, type InvoiceStatus } from '@/lib/invoice-types'
import { recordInvoicePayment } from '@/app/actions/payments'
import { parseMoney } from '@/lib/format-money'

export type InvoiceActionState = { success: boolean; message: string; invoiceId?: number }

async function orderAlreadyInvoiced(orderId: number): Promise<boolean> {
  return Boolean(await getInvoiceByOrderId(orderId))
}

export async function loadConsolidationOrders(customerId: number): Promise<OrderRow[]> {
  await requireRole(['super_admin', 'sales'])
  if (!Number.isFinite(customerId) || customerId <= 0) return []

  const invoiced = await orderIdsAlreadyInvoiced()
  const rows = await getOrdersForCustomer(customerId)
  return rows.filter(
    (o) => !['draft', 'cancelled'].includes(o.status) && !invoiced.has(o.id),
  )
}

export async function createInvoiceFromOrder(orderId: number): Promise<InvoiceActionState> {
  await requireRole(['super_admin', 'sales'])

  const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1)
  if (!order) return { success: false, message: 'Order not found.' }
  if (order.status === 'draft' || order.status === 'cancelled') {
    return { success: false, message: 'Cannot invoice a draft or cancelled order.' }
  }

  if (await orderAlreadyInvoiced(orderId)) {
    return { success: false, message: 'Invoice already exists for this order.' }
  }

  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId))
  const [settings, profile] = await Promise.all([getSettings(), getBillingProfile(order.customerId)])
  const built = await buildInvoiceLines(items, settings)
  const terms = paymentTerms(profile.paymentTermsDays, CASH_ONLY_POLICY)
  const invoiceNumber = await nextInvoiceNumber()

  const [invoice] = await db
    .insert(invoices)
    .values({
      invoiceNumber,
      orderId,
      customerId: order.customerId,
      isConsolidated: false,
      status: 'draft',
      subtotal: built.subtotal,
      taxTotal: built.taxTotal,
      total: built.total,
      dueDate: terms.dueDate,
      notes: terms.note,
      lpoReference: order.lpoReference,
    })
    .returning({ id: invoices.id })

  if (!invoice) return { success: false, message: 'Could not create invoice.' }

  await db.insert(invoiceOrders).values({ invoiceId: invoice.id, orderId })

  if (built.lines.length) {
    await db.insert(invoiceItems).values(built.lines.map((line) => ({ invoiceId: invoice.id, ...line })))
  }

  revalidatePath('/dashboard/invoices')
  revalidatePath(`/dashboard/orders/${orderId}`)

  return {
    success: true,
    message: `Invoice ${invoiceNumber} created${profile.paymentTermsDays > 0 ? ` (${profile.paymentTermsDays}-day terms)` : ''}.`,
    invoiceId: invoice.id,
  }
}

export async function createConsolidatedInvoice(
  orderIds: number[],
  lpoReference?: string | null,
): Promise<InvoiceActionState> {
  await requireRole(['super_admin', 'sales'])

  const uniqueIds = [...new Set(orderIds)].filter((id) => Number.isFinite(id) && id > 0)
  if (uniqueIds.length < 2) {
    return { success: false, message: 'Select at least two orders for a consolidated invoice.' }
  }

  const orderRows = await db
    .select()
    .from(orders)
    .where(inArray(orders.id, uniqueIds))
  if (orderRows.length !== uniqueIds.length) {
    return { success: false, message: 'One or more orders were not found.' }
  }

  const customerId = orderRows[0]!.customerId
  if (!orderRows.every((o) => o.customerId === customerId)) {
    return { success: false, message: 'All orders must belong to the same customer.' }
  }

  for (const id of uniqueIds) {
    if (await orderAlreadyInvoiced(id)) {
      return { success: false, message: 'One or more selected orders already have an invoice.' }
    }
  }

  const blocked = orderRows.some((o) => o.status === 'draft' || o.status === 'cancelled')
  if (blocked) {
    return { success: false, message: 'Remove draft or cancelled orders from the selection.' }
  }

  const lineItems = await db
    .select()
    .from(orderItems)
    .where(inArray(orderItems.orderId, uniqueIds))

  const [settings, profile] = await Promise.all([getSettings(), getBillingProfile(customerId)])
  const built = await buildInvoiceLines(lineItems, settings)
  const terms = paymentTerms(profile.paymentTermsDays, CASH_ONLY_POLICY)
  const invoiceNumber = await nextInvoiceNumber()
  // Fall back to the orders' own LPO when every selected order carries the same one.
  const orderLpos = [...new Set(orderRows.map((o) => o.lpoReference).filter(Boolean))]
  const lpo = lpoReference?.trim() || (orderLpos.length === 1 ? orderLpos[0]! : null)

  const [invoice] = await db
    .insert(invoices)
    .values({
      invoiceNumber,
      orderId: null,
      customerId,
      isConsolidated: true,
      lpoReference: lpo,
      status: 'draft',
      subtotal: built.subtotal,
      taxTotal: built.taxTotal,
      total: built.total,
      dueDate: terms.dueDate,
      notes: terms.note,
    })
    .returning({ id: invoices.id })

  if (!invoice) return { success: false, message: 'Could not create invoice.' }

  await db.insert(invoiceOrders).values(
    uniqueIds.map((orderId) => ({ invoiceId: invoice.id, orderId })),
  )

  if (built.lines.length) {
    await db.insert(invoiceItems).values(built.lines.map((line) => ({ invoiceId: invoice.id, ...line })))
  }

  revalidatePath('/dashboard/invoices')
  for (const id of uniqueIds) revalidatePath(`/dashboard/orders/${id}`)

  return {
    success: true,
    message: `Consolidated invoice ${invoiceNumber} created for ${uniqueIds.length} orders.`,
    invoiceId: invoice.id,
  }
}

export async function updateInvoiceStatus(
  invoiceId: number,
  status: InvoiceStatus,
): Promise<InvoiceActionState> {
  await requireRole(['super_admin', 'sales'])

  if (!(INVOICE_STATUSES as readonly string[]).includes(status)) {
    return { success: false, message: 'Invalid status.' }
  }

  await db
    .update(invoices)
    .set({ status, updatedAt: new Date() })
    .where(eq(invoices.id, invoiceId))

  revalidatePath('/dashboard/invoices')
  revalidatePath(`/dashboard/invoices/${invoiceId}`)

  return { success: true, message: 'Invoice status updated.' }
}

export async function markInvoicePaid(
  invoiceId: number,
  method: 'cash' | 'mpesa' = 'cash',
): Promise<InvoiceActionState> {
  await requireRole(['super_admin', 'sales'])
  if (method !== 'cash' && method !== 'mpesa') return { success: false, message: 'Choose cash or M-Pesa.' }

  const [invoice] = await db.select().from(invoices).where(eq(invoices.id, invoiceId)).limit(1)
  if (!invoice) return { success: false, message: 'Invoice not found.' }

  const balance = parseMoney(invoice.total) - parseMoney(invoice.amountPaid)
  if (balance <= 0) return { success: false, message: 'Invoice is already paid.' }

  return recordInvoicePayment(
    invoiceId,
    balance,
    method,
    `Marked paid (${method === 'cash' ? 'cash' : 'M-Pesa'}) from invoice screen`,
  )
}