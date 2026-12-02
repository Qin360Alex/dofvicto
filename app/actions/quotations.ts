'use server'

import { saveLearnedPrices } from '@/lib/learned-prices'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { quotationItems, quotations } from '@/lib/db/schema'
import { nextQuoteNumber } from '@/lib/document-numbers'
import {
  sendQuotationToCustomer,
} from '@/lib/email'
import { requireRole } from '@/lib/rbac'
import { parseLineItemsFromForm, sumLineItems, toEmailLineItems } from '@/lib/sales-parse'
import { QUOTATION_STATUSES, type QuotationStatus } from '@/lib/quotation-types'
import { getQuotationById } from '@/lib/quotations'

export type QuotationActionState = { success: boolean; message: string }

export async function createQuotation(
  _prev: QuotationActionState,
  formData: FormData,
): Promise<QuotationActionState> {
  const session = await requireRole(['super_admin', 'sales'])

  const customerId = Number(formData.get('customerId'))
  const notes = String(formData.get('notes') ?? '').trim() || null
  const validUntilRaw = String(formData.get('validUntil') ?? '').trim()
  const items = parseLineItemsFromForm(formData)

  if (!Number.isFinite(customerId) || items.length === 0) {
    return { success: false, message: 'Select a customer and add at least one line item.' }
  }

  const { subtotal, total } = sumLineItems(items)
  const quoteNumber = await nextQuoteNumber()

  const [quote] = await db
    .insert(quotations)
    .values({
      quoteNumber,
      customerId,
      status: 'draft',
      subtotal,
      total,
      notes,
      validUntil: validUntilRaw ? new Date(validUntilRaw) : null,
      createdBy: session.user.id,
    })
    .returning({ id: quotations.id })

  if (!quote) return { success: false, message: 'Could not create quotation.' }

  await db.insert(quotationItems).values(
    items.map((item) => ({
      quotationId: quote.id,
      productId: item.productId,
      description: item.description,
      quantity: item.quantity,
      unit: item.unit,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
    })),
  )

  revalidatePath('/dashboard/quotations')
  await saveLearnedPrices(formData)
  redirect(`/dashboard/quotations/${quote.id}`)
}

export async function sendQuotation(quotationId: number): Promise<QuotationActionState> {
  await requireRole(['super_admin', 'sales'])

  const quote = await getQuotationById(quotationId)
  if (!quote) return { success: false, message: 'Quotation not found.' }
  if (!quote.customerEmail) {
    return { success: false, message: 'Customer has no email on file.' }
  }

  await db
    .update(quotations)
    .set({ status: 'sent', updatedAt: new Date() })
    .where(eq(quotations.id, quotationId))

  const items = quote.items ?? []
  sendQuotationToCustomer({
    to: quote.customerEmail,
    customerName: quote.customerName,
    quoteNumber: quote.quoteNumber,
    validUntil: quote.validUntil
      ? new Intl.DateTimeFormat('en-KE', { dateStyle: 'long' }).format(new Date(quote.validUntil))
      : undefined,
    items: toEmailLineItems(
      items.map((i) => ({
        productId: i.productId,
        description: i.description,
        quantity: i.quantity,
        unit: i.unit,
        unitPrice: i.unitPrice,
        lineTotal: i.lineTotal,
      })),
    ),
    subtotal: quote.subtotal,
    total: quote.total,
    notes: quote.notes ?? undefined,
  })

  revalidatePath('/dashboard/quotations')
  revalidatePath(`/dashboard/quotations/${quotationId}`)

  return { success: true, message: `Quotation emailed to ${quote.customerEmail}.` }
}

export async function updateQuotationStatus(
  quotationId: number,
  status: QuotationStatus,
): Promise<QuotationActionState> {
  await requireRole(['super_admin', 'sales'])

  if (!(QUOTATION_STATUSES as readonly string[]).includes(status)) {
    return { success: false, message: 'Invalid status.' }
  }

  await db
    .update(quotations)
    .set({ status, updatedAt: new Date() })
    .where(eq(quotations.id, quotationId))

  revalidatePath('/dashboard/quotations')
  revalidatePath(`/dashboard/quotations/${quotationId}`)

  return { success: true, message: 'Quotation status updated.' }
}
