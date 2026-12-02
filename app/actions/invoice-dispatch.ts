'use server'

import { revalidatePath } from 'next/cache'
import { eq, inArray } from 'drizzle-orm'
import { db } from '@/lib/db'
import { invoices } from '@/lib/db/schema'
import type { AttachmentRef } from '@/lib/email/outbox'
import { normalizeRecipients } from '@/lib/email/transport'
import {
  attachDeliveryProof,
  deleteInvoiceDocument,
  getInvoiceDocument,
  listInvoiceDocuments,
} from '@/lib/invoice-documents'
import { renderInvoiceEmailHtml, sendInvoiceToBuyer, sendInvoiceWithDefaults } from '@/lib/invoice-dispatch'
import { getInvoicesWithItems } from '@/lib/invoices'
import { isEtimsStatus, type EtimsStatus } from '@/lib/invoice-types'
import { requireRole } from '@/lib/rbac'
import { getSettings } from '@/lib/settings'

export type DispatchActionState = { success: boolean; message: string }

const SALES = ['super_admin', 'sales'] as const

function revalidateInvoice(id: number) {
  revalidatePath('/dashboard/invoices')
  revalidatePath(`/dashboard/invoices/${id}`)
  revalidatePath('/dashboard/etims')
}

function clean(v: unknown, max = 80): string | null {
  const s = String(v ?? '').trim().slice(0, max)
  return s || null
}

export async function updateInvoiceReferences(
  invoiceId: number,
  input: { lpoReference?: string; grnReference?: string; etimsInvoiceNumber?: string; etimsCuSerial?: string },
): Promise<DispatchActionState> {
  await requireRole(SALES)
  const [inv] = await db.select({ id: invoices.id, etimsStatus: invoices.etimsStatus }).from(invoices).where(eq(invoices.id, invoiceId)).limit(1)
  if (!inv) return { success: false, message: 'Invoice not found.' }

  const etimsNo = clean(input.etimsInvoiceNumber, 60)
  if (etimsNo && !/^[\w\-/]+$/.test(etimsNo)) {
    return { success: false, message: 'eTIMS invoice number can only contain letters, numbers, dashes and slashes.' }
  }

  await db
    .update(invoices)
    .set({
      lpoReference: clean(input.lpoReference),
      grnReference: clean(input.grnReference),
      etimsInvoiceNumber: etimsNo,
      etimsCuSerial: clean(input.etimsCuSerial, 60),
      updatedAt: new Date(),
    })
    .where(eq(invoices.id, invoiceId))

  revalidateInvoice(invoiceId)
  return { success: true, message: 'References saved.' }
}

/** Manual override of the eTIMS step (e.g. "I already keyed this in"). */
export async function setEtimsStatus(invoiceIds: number[], status: EtimsStatus): Promise<DispatchActionState> {
  await requireRole(SALES)
  if (!isEtimsStatus(status)) return { success: false, message: 'Invalid eTIMS status.' }
  const ids = [...new Set(invoiceIds)].filter((id) => Number.isFinite(id) && id > 0)
  if (ids.length === 0) return { success: false, message: 'Select at least one invoice.' }

  const now = new Date()
  await db
    .update(invoices)
    .set({
      etimsStatus: status,
      ...(status === 'downloaded' ? { etimsDownloadedAt: now } : {}),
      ...(status === 'pending' ? { etimsDownloadedAt: null, etimsSignedAt: null } : {}),
      updatedAt: now,
    })
    .where(inArray(invoices.id, ids))

  for (const id of ids) revalidatePath(`/dashboard/invoices/${id}`)
  revalidatePath('/dashboard/etims')
  revalidatePath('/dashboard/invoices')
  return { success: true, message: `${ids.length} invoice${ids.length === 1 ? '' : 's'} updated.` }
}

export async function removeInvoiceDocument(documentId: number): Promise<DispatchActionState> {
  await requireRole(SALES)
  const doc = await getInvoiceDocument(documentId)
  if (!doc) return { success: false, message: 'Document not found.' }
  await deleteInvoiceDocument(doc)
  revalidateInvoice(doc.invoiceId)
  return { success: true, message: `${doc.fileName} removed.` }
}

export async function attachDeliveryProofAction(
  invoiceId: number,
  deliveryId: number,
  kind: 'proof_of_delivery' | 'delivery_note',
): Promise<DispatchActionState> {
  const session = await requireRole(SALES)
  try {
    await attachDeliveryProof({ invoiceId, deliveryId, kind, uploadedBy: session.user.id })
  } catch (err) {
    return { success: false, message: err instanceof Error ? err.message : 'Could not attach the photo.' }
  }
  revalidateInvoice(invoiceId)
  return {
    success: true,
    message: kind === 'delivery_note' ? 'Driver photo attached as the signed delivery note.' : 'Proof-of-delivery photo attached.',
  }
}

function sanitizeRefs(raw: unknown, invoiceId: number): AttachmentRef[] {
  if (!Array.isArray(raw)) return []
  const out: AttachmentRef[] = []
  for (const r of raw) {
    if (!r || typeof r !== 'object') continue
    const ref = r as Record<string, unknown>
    const filename = String(ref.filename ?? '').replace(/[\\/:*?"<>|]+/g, '').slice(0, 120)
    if (!filename) continue
    if (ref.type === 'document' && Number.isFinite(Number(ref.documentId))) {
      out.push({ type: 'document', documentId: Number(ref.documentId), filename })
    } else if (ref.type === 'invoice_pdf') {
      out.push({ type: 'invoice_pdf', invoiceId, filename })
    } else if (ref.type === 'delivery_note_pdf' && Number.isFinite(Number(ref.deliveryId))) {
      out.push({ type: 'delivery_note_pdf', deliveryId: Number(ref.deliveryId), filename })
    }
  }
  return out
}

export async function sendInvoiceEmail(input: {
  invoiceId: number
  to: string
  cc: string
  subject: string
  body: string
  attachments: AttachmentRef[]
}): Promise<DispatchActionState> {
  const session = await requireRole(SALES)
  const to = normalizeRecipients(input.to)
  const cc = normalizeRecipients(input.cc)
  const badTo = input.to.split(/[,;\n]/).map((e) => e.trim()).filter((e) => e && !to.includes(e))
  if (badTo.length) return { success: false, message: `Not a valid email: ${badTo.join(', ')}` }
  const res = await sendInvoiceToBuyer({
    invoiceId: input.invoiceId,
    to,
    cc,
    subject: String(input.subject ?? '').slice(0, 250),
    body: String(input.body ?? '').slice(0, 8000),
    attachments: sanitizeRefs(input.attachments, input.invoiceId),
    sentBy: session.user.id,
  })
  revalidateInvoice(input.invoiceId)
  return { success: res.ok, message: res.message }
}

/** HTML preview of the invoice email exactly as the buyer will see it. */
export async function previewInvoiceEmail(input: {
  invoiceId: number
  body: string
  attachmentNames: string[]
}): Promise<{ html: string } | { error: string }> {
  await requireRole(SALES)
  const [invoice] = await getInvoicesWithItems([input.invoiceId])
  if (!invoice) return { error: 'Invoice not found.' }
  const settings = await getSettings()
  return {
    html: renderInvoiceEmailHtml({
      invoice,
      settings,
      body: String(input.body ?? '').slice(0, 8000),
      attachmentNames: (input.attachmentNames ?? []).map((n) => String(n).slice(0, 120)).slice(0, 20),
    }),
  }
}

export type BulkSendResult = DispatchActionState & {
  results: { invoiceId: number; invoiceNumber: string; ok: boolean; message: string }[]
}

/** Send every selected invoice with its customer's saved setup. Skips (and explains) incomplete ones. */
export async function sendInvoicesWithDefaults(invoiceIds: number[]): Promise<BulkSendResult> {
  const session = await requireRole(SALES)
  const ids = [...new Set(invoiceIds)].filter((id) => Number.isFinite(id) && id > 0).slice(0, 50)
  if (ids.length === 0) return { success: false, message: 'Select at least one invoice.', results: [] }
  const rows = await getInvoicesWithItems(ids)
  const results: BulkSendResult['results'] = []
  for (const inv of rows) {
    const res = await sendInvoiceWithDefaults(inv.id, session.user.id)
    results.push({ invoiceId: inv.id, invoiceNumber: inv.invoiceNumber, ok: res.ok, message: res.message })
  }
  for (const id of ids) revalidatePath(`/dashboard/invoices/${id}`)
  revalidatePath('/dashboard/etims')
  revalidatePath('/dashboard/invoices')
  const sent = results.filter((r) => r.ok).length
  return {
    success: sent > 0,
    message:
      sent === results.length
        ? `Sent ${sent} invoice${sent === 1 ? '' : 's'}.`
        : `Sent ${sent} of ${results.length}. ${results.length - sent} need attention.`,
    results,
  }
}

/** Documents on an invoice — used by the send dialog to refresh after uploads. */
export async function listDocumentsAction(invoiceId: number) {
  await requireRole(SALES)
  const docs = await listInvoiceDocuments(invoiceId)
  return docs.map((d) => ({
    id: d.id,
    kind: d.kind,
    fileName: d.fileName,
    mimeType: d.mimeType,
    sizeBytes: d.sizeBytes,
    reference: d.reference,
    createdAt: d.createdAt.toISOString(),
  }))
}
