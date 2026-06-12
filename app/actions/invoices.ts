'use server'

import { revalidatePath } from 'next/cache'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { invoiceItems, invoices, orderItems, orders } from '@/lib/db/schema'
import { nextInvoiceNumber } from '@/lib/document-numbers'
import { sendInvoiceToCustomer } from '@/lib/email'
import { getInvoiceById } from '@/lib/invoices'
import { requireRole } from '@/lib/rbac'
import { toEmailLineItems } from '@/lib/sales-parse'
import { INVOICE_STATUSES, type InvoiceStatus } from '@/lib/invoice-types'

export type InvoiceActionState = { success: boolean; message: string }

export async function createInvoiceFromOrder(orderId: number): Promise<InvoiceActionState> {
  await requireRole(['super_admin', 'sales'])

  const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1)
  if (!order) return { success: false, message: 'Order not found.' }

  const existing = await db
    .select({ id: invoices.id })
    .from(invoices)
    .where(eq(invoices.orderId, orderId))
    .limit(1)
  if (existing[0]) {
    return { success: false, message: 'Invoice already exists for this order.' }
  }

  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId))
  const invoiceNumber = await nextInvoiceNumber()
  const dueDate = new Date()
  dueDate.setDate(dueDate.getDate() + 14)

  const [invoice] = await db
    .insert(invoices)
    .values({
      invoiceNumber,
      orderId,
      customerId: order.customerId,
      status: 'draft',
      subtotal: order.subtotal,
      total: order.total,
      dueDate,
    })
    .returning({ id: invoices.id })

  if (!invoice) return { success: false, message: 'Could not create invoice.' }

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

  return { success: true, message: `Invoice ${invoiceNumber} created.` }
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

export async function markInvoicePaid(invoiceId: number): Promise<InvoiceActionState> {
  await requireRole(['super_admin', 'sales'])

  const [invoice] = await db.select().from(invoices).where(eq(invoices.id, invoiceId)).limit(1)
  if (!invoice) return { success: false, message: 'Invoice not found.' }

  await db
    .update(invoices)
    .set({
      status: 'paid',
      amountPaid: invoice.total,
      updatedAt: new Date(),
    })
    .where(eq(invoices.id, invoiceId))

  revalidatePath('/dashboard/invoices')
  revalidatePath(`/dashboard/invoices/${invoiceId}`)

  return { success: true, message: 'Invoice marked as paid.' }
}
