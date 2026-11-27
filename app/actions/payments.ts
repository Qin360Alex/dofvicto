'use server'

import { revalidatePath } from 'next/cache'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { invoices, payments, purchaseOrders } from '@/lib/db/schema'
import { requireRole } from '@/lib/rbac'
import { DOFVICTO_BRANCH } from '@/lib/company'
import { PAYMENT_METHODS, type PaymentMethod } from '@/lib/books-types'
import { parseMoney } from '@/lib/format-money'

export type PaymentActionState = { success: boolean; message: string }

function syncInvoiceStatus(total: string, amountPaid: number, dueDate: Date | null) {
  const totalNum = parseMoney(total)
  if (amountPaid >= totalNum - 0.009) return 'paid' as const
  if (dueDate && new Date(dueDate) < new Date()) return 'overdue' as const
  return 'sent' as const
}

export async function recordInvoicePayment(
  invoiceId: number,
  amount: number,
  method: PaymentMethod,
  notes?: string | null,
  paidAt?: Date,
): Promise<PaymentActionState> {
  const session = await requireRole(['super_admin', 'sales'])

  if (amount <= 0) return { success: false, message: 'Payment amount must be positive.' }
  if (!(PAYMENT_METHODS as readonly string[]).includes(method)) {
    return { success: false, message: 'Invalid payment method.' }
  }

  const [invoice] = await db.select().from(invoices).where(eq(invoices.id, invoiceId)).limit(1)
  if (!invoice) return { success: false, message: 'Invoice not found.' }
  if (invoice.status === 'cancelled') return { success: false, message: 'Invoice is cancelled.' }

  const balance = parseMoney(invoice.total) - parseMoney(invoice.amountPaid)
  if (balance <= 0) return { success: false, message: 'Invoice is already fully paid.' }
  if (amount > balance + 0.01) {
    return { success: false, message: `Amount exceeds balance (${balance.toFixed(2)}).` }
  }

  const newPaid = parseMoney(invoice.amountPaid) + amount
  const status = syncInvoiceStatus(invoice.total, newPaid, invoice.dueDate)

  await db.insert(payments).values({
    direction: 'in',
    amount: amount.toFixed(2),
    method,
    referenceType: 'invoice',
    invoiceId,
    customerId: invoice.customerId,
    notes: notes ?? `Payment for ${invoice.invoiceNumber}`,
    paidAt: paidAt ?? new Date(),
    branch: DOFVICTO_BRANCH.code,
    recordedBy: session.user.id,
  })

  await db
    .update(invoices)
    .set({
      amountPaid: newPaid.toFixed(2),
      status,
      updatedAt: new Date(),
    })
    .where(eq(invoices.id, invoiceId))

  revalidatePath('/dashboard/invoices')
  revalidatePath(`/dashboard/invoices/${invoiceId}`)
  revalidatePath('/dashboard/books')
  revalidatePath('/dashboard/books/ar')
  revalidatePath('/dashboard/books/payments')

  return { success: true, message: status === 'paid' ? 'Invoice fully paid.' : 'Payment recorded.' }
}

export async function recordPurchaseOrderPayment(
  poId: number,
  amount: number,
  method: PaymentMethod,
  notes?: string | null,
  paidAt?: Date,
): Promise<PaymentActionState> {
  const session = await requireRole(['super_admin', 'procurement'])

  if (amount <= 0) return { success: false, message: 'Payment amount must be positive.' }

  const [po] = await db.select().from(purchaseOrders).where(eq(purchaseOrders.id, poId)).limit(1)
  if (!po) return { success: false, message: 'Purchase order not found.' }
  if (po.status !== 'received') {
    return { success: false, message: 'Pay suppliers only after stock is received.' }
  }

  const paidSoFar = parseMoney(po.amountPaid ?? '0')
  const balance = parseMoney(po.total) - paidSoFar
  if (balance <= 0) return { success: false, message: 'PO is already fully paid.' }
  if (amount > balance + 0.01) {
    return { success: false, message: `Amount exceeds balance (${balance.toFixed(2)}).` }
  }

  const newPaid = paidSoFar + amount

  await db.insert(payments).values({
    direction: 'out',
    amount: amount.toFixed(2),
    method,
    referenceType: 'purchase_order',
    purchaseOrderId: poId,
    supplierId: po.supplierId,
    notes: notes ?? `Payment for ${po.poNumber}`,
    paidAt: paidAt ?? new Date(),
    branch: DOFVICTO_BRANCH.code,
    recordedBy: session.user.id,
  })

  await db
    .update(purchaseOrders)
    .set({ amountPaid: newPaid.toFixed(2), updatedAt: new Date() })
    .where(eq(purchaseOrders.id, poId))

  revalidatePath('/dashboard/procurement')
  revalidatePath(`/dashboard/procurement/${poId}`)
  revalidatePath('/dashboard/books')
  revalidatePath('/dashboard/books/ap')
  revalidatePath('/dashboard/books/payments')

  return { success: true, message: 'Supplier payment recorded.' }
}

export async function recordPaymentFromForm(
  _prev: PaymentActionState,
  formData: FormData,
): Promise<PaymentActionState> {
  const type = String(formData.get('referenceType') ?? '')
  const amount = parseMoney(String(formData.get('amount') ?? ''))
  const method = String(formData.get('method') ?? 'mpesa') as PaymentMethod
  const notes = String(formData.get('notes') ?? '').trim() || null
  const paidAtRaw = String(formData.get('paidAt') ?? '').trim()
  const paidAt = paidAtRaw ? new Date(paidAtRaw) : new Date()

  if (type === 'invoice') {
    const invoiceId = Number(formData.get('invoiceId'))
    if (!Number.isFinite(invoiceId)) return { success: false, message: 'Select an invoice.' }
    return recordInvoicePayment(invoiceId, amount, method, notes, paidAt)
  }

  if (type === 'purchase_order') {
    const poId = Number(formData.get('purchaseOrderId'))
    if (!Number.isFinite(poId)) return { success: false, message: 'Select a purchase order.' }
    return recordPurchaseOrderPayment(poId, amount, method, notes, paidAt)
  }

  return { success: false, message: 'Unsupported payment type.' }
}