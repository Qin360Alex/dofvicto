'use server'

import { revalidatePath } from 'next/cache'
import { eq, inArray } from 'drizzle-orm'
import { db } from '@/lib/db'
import { CASH_ONLY_POLICY } from '@/lib/company'
import { invoiceItems, invoiceOrders, invoices, orderItems, orders } from '@/lib/db/schema'
import { nextInvoiceNumber } from '@/lib/document-numbers'
import { sendInvoiceToCustomer } from '@/lib/email'
import { getInvoiceById, getInvoiceByOrderId, orderIdsAlreadyInvoiced } from '@/lib/invoices'
import { getOrdersForCustomer } from '@/lib/orders'
import type { OrderRow } from '@/lib/order-types'
import { requireRole } from '@/lib/rbac'
import { toEmailLineItems } from '@/lib/sales-parse'
import { INVOICE_STATUSES, type InvoiceStatus } from '@/lib/invoice-types'
import { recordInvoicePayment } from '@/app/actions/payments'
import { parseMoney } from '@/lib/format-money'

export type InvoiceActionState = { success: boolean; message: string }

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
  const invoiceNumber = await nextInvoiceNumber()
  const dueDate = new Date()

  const [invoice] = await db
    .insert(invoices)
    .values({
      invoiceNumber,
      orderId,
      customerId: order.customerId,
      isConsolidated: false,
      status: 'draft',
      subtotal: order.subtotal,
      total: order.total,
      dueDate,
      notes: CASH_ONLY_POLICY,
    })
    .returning({ id: invoices.id })

  if (!invoice) return { success: false, message: 'Could not create invoice.' }

  await db.insert(invoiceOrders).values({ invoiceId: invoice.id, orderId })

  await db.insert(invoiceItems).values(
    items.map((item) => ({
      invoiceId: invoice.id,
      description: item.description,
      quantity: item.quantity,
      unit: item.unit,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
    })),
  )

  revalidatePath('/dashboard/invoices')
  revalidatePath(`/dashboard/orders/${orderId}`)

  return { success: true, message: `Invoice ${invoiceNumber} created (pay on delivery).` }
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

  let subtotal = 0
  for (const o of orderRows) subtotal += parseMoney(o.total)

  const invoiceNumber = await nextInvoiceNumber()
  const dueDate = new Date()
  const lpo = lpoReference?.trim() || null
  const notes = lpo ? `${CASH_ONLY_POLICY}\nLPO / reference: ${lpo}` : CASH_ONLY_POLICY

  const [invoice] = await db
    .insert(invoices)
    .values({
      invoiceNumber,
      orderId: null,
      customerId,
      isConsolidated: true,
      lpoReference: lpo,
      status: 'draft',
      subtotal: subtotal.toFixed(2),
      total: subtotal.toFixed(2),
      dueDate,
      notes,
    })
    .returning({ id: invoices.id })

  if (!invoice) return { success: false, message: 'Could not create invoice.' }

  await db.insert(invoiceOrders).values(
    uniqueIds.map((orderId) => ({ invoiceId: invoice.id, orderId })),
  )

  await db.insert(invoiceItems).values(
    lineItems.map((item) => ({
      invoiceId: invoice.id,
      description: item.description,
      quantity: item.quantity,
      unit: item.unit,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
    })),
  )

  revalidatePath('/dashboard/invoices')
  for (const id of uniqueIds) revalidatePath(`/dashboard/orders/${id}`)

  return {
    success: true,
    message: `Consolidated invoice ${invoiceNumber} created for ${uniqueIds.length} orders.`,
  }
}

export async function sendInvoice(invoiceId: number): Promise<InvoiceActionState> {
  await requireRole(['super_admin', 'sales'])

  const invoice = await getInvoiceById(invoiceId)
  if (!invoice) return { success: false, message: 'Invoice not found.' }
  if (!invoice.customerEmail) {
    return { success: false, message: 'Customer has no email on file.' }
  }

  await db
    .update(invoices)
    .set({ status: 'sent', updatedAt: new Date() })
    .where(eq(invoices.id, invoiceId))

  const items = invoice.items ?? []
  sendInvoiceToCustomer({
    to: invoice.customerEmail,
    customerName: invoice.customerName,
    invoiceNumber: invoice.invoiceNumber,
    orderNumber: invoice.orderNumber,
    items: toEmailLineItems(
      items.map((i) => ({
        productId: null,
        description: i.description,
        quantity: i.quantity,
        unit: i.unit,
        unitPrice: i.unitPrice,
        lineTotal: i.lineTotal,
      })),
    ),
    total: invoice.total,
    dueDate: invoice.dueDate
      ? new Intl.DateTimeFormat('en-KE', { dateStyle: 'long' }).format(new Date(invoice.dueDate))
      : undefined,
    amountPaid: invoice.amountPaid,
  })

  revalidatePath('/dashboard/invoices')
  revalidatePath(`/dashboard/invoices/${invoiceId}`)

  return { success: true, message: `Invoice emailed to ${invoice.customerEmail}.` }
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