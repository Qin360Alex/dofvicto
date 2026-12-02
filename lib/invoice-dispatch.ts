import { after } from 'next/server'
import { eq, inArray } from 'drizzle-orm'
import { db } from '@/lib/db'
import { deliveries, invoices } from '@/lib/db/schema'
import { getBillingProfile } from '@/lib/billing-profiles'
import { DOCUMENT_KIND_INFO, renderTemplate, type BillingProfile, type DocumentKind } from '@/lib/billing-types'
import { escapeHtml, nl2br } from '@/lib/email/escape'
import { deliverEmail, type AttachmentRef, type DeliverResult } from '@/lib/email/outbox'
import { detailRow, detailsTable, renderEmailLayout } from '@/lib/email/templates/layout'
import { normalizeRecipients, type EmailAttachment } from '@/lib/email/transport'
import { formatKes } from '@/lib/format-money'
import { getInvoiceDocument, listInvoiceDocuments, readDocumentBytes, type InvoiceDocumentRow } from '@/lib/invoice-documents'
import { getInvoicesWithItems } from '@/lib/invoices'
import { invoiceBuyerName, type InvoiceRow } from '@/lib/invoice-types'
import { renderDeliveryNotePdf, renderInvoicePdfById } from '@/lib/pdf/render'
import { getSettings } from '@/lib/settings'
import type { AppSettings } from '@/lib/settings-types'

const dateFmt = new Intl.DateTimeFormat('en-KE', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Nairobi' })

/** One requirement from the buyer's billing profile and whether it is met. */
export type RequirementState = { kind: DocumentKind; label: string; satisfied: boolean; documents: InvoiceDocumentRow[] }

export type DispatchState = {
  profile: BillingProfile
  documents: InvoiceDocumentRow[]
  requirements: RequirementState[]
  missing: DocumentKind[]
  to: string[]
  cc: string[]
  /** Everything required is attached and there is a recipient. */
  ready: boolean
  /** Attachments selected by default in the send dialog. */
  defaultAttachments: AttachmentRef[]
  subject: string
  body: string
}

export async function deliveryNumbersForInvoice(invoice: InvoiceRow): Promise<string[]> {
  if (invoice.orderIds.length === 0) return []
  const rows = await db
    .select({ n: deliveries.deliveryNumber })
    .from(deliveries)
    .where(inArray(deliveries.orderId, invoice.orderIds))
  return rows.map((r) => r.n).sort()
}

export function templateValues(
  invoice: InvoiceRow,
  profile: BillingProfile,
  settings: AppSettings,
  deliveryNumbers: string[],
): Record<string, string | null> {
  const balance = Math.max(0, parseFloat(invoice.total) - parseFloat(invoice.amountPaid || '0'))
  return {
    invoiceNumber: invoice.invoiceNumber,
    etimsNumber: invoice.etimsInvoiceNumber,
    lpo: invoice.lpoReference,
    grn: invoice.grnReference,
    deliveryNotes: deliveryNumbers.join(', ') || null,
    orderNumbers: invoice.orderNumber && invoice.orderNumber !== '—' ? invoice.orderNumber : null,
    buyerName: invoiceBuyerName(invoice),
    contactName: profile.contactName || 'Accounts team',
    total: formatKes(invoice.total),
    balance: formatKes(balance),
    invoiceDate: dateFmt.format(new Date(invoice.createdAt)),
    dueDate: invoice.dueDate ? dateFmt.format(new Date(invoice.dueDate)) : null,
    companyName: settings.business.tradingName || settings.business.legalName,
  }
}

function attachmentFilename(doc: InvoiceDocumentRow, invoice: InvoiceRow): string {
  const ext = doc.fileName.match(/\.[a-z0-9]+$/i)?.[0] ?? ''
  const label = DOCUMENT_KIND_INFO[doc.kind].short.replace(/\s+/g, '-')
  const ref = doc.reference ? `-${doc.reference.replace(/[^\w-]+/g, '')}` : ''
  return `${invoice.invoiceNumber}-${label}${ref}${ext}`
}

export function buildDefaultAttachments(
  invoice: InvoiceRow,
  profile: BillingProfile,
  documents: InvoiceDocumentRow[],
): AttachmentRef[] {
  const refs: AttachmentRef[] = []
  const hasEtims = documents.some((d) => d.kind === 'etims_invoice')
  // Required kinds first, then any other uploaded document of a required kind.
  const wanted = new Set<DocumentKind>(profile.requiredDocs)
  for (const doc of documents) {
    if (wanted.has(doc.kind)) refs.push({ type: 'document', documentId: doc.id, filename: attachmentFilename(doc, invoice) })
  }
  if (profile.attachSystemPdf || !hasEtims) {
    refs.push({ type: 'invoice_pdf', invoiceId: invoice.id, filename: `${invoice.invoiceNumber}.pdf` })
  }
  return refs
}

export async function getDispatchState(invoice: InvoiceRow): Promise<DispatchState> {
  const [profile, documents, settings, deliveryNumbers] = await Promise.all([
    getBillingProfile(invoice.customerId),
    listInvoiceDocuments(invoice.id),
    getSettings(),
    deliveryNumbersForInvoice(invoice),
  ])
  const requirements: RequirementState[] = profile.requiredDocs.map((kind) => {
    const docs = documents.filter((d) => d.kind === kind)
    return { kind, label: DOCUMENT_KIND_INFO[kind].label, satisfied: docs.length > 0, documents: docs }
  })
  const missing = requirements.filter((r) => !r.satisfied).map((r) => r.kind)
  const to = normalizeRecipients(profile.toEmails || invoice.customerEmail || '')
  const cc = normalizeRecipients(profile.ccEmails)
  const values = templateValues(invoice, profile, settings, deliveryNumbers)
  return {
    profile,
    documents,
    requirements,
    missing,
    to,
    cc,
    ready: missing.length === 0 && to.length > 0,
    defaultAttachments: buildDefaultAttachments(invoice, profile, documents),
    subject: renderTemplate(profile.subjectTemplate, values, 'subject') || `Invoice ${invoice.invoiceNumber}`,
    body: renderTemplate(profile.bodyTemplate, values, 'body'),
  }
}

function paymentHtml(settings: AppSettings): string {
  const p = settings.payment
  const rows: string[] = []
  if (p.mpesaPaybill) rows.push(detailRow('M-Pesa Paybill', escapeHtml(`${p.mpesaPaybill}${p.mpesaAccount ? ` · Account ${p.mpesaAccount}` : ''}`)))
  if (p.mpesaTill) rows.push(detailRow('M-Pesa Till', escapeHtml(p.mpesaTill)))
  if (p.bankAccountNumber) {
    rows.push(
      detailRow(
        'Bank',
        escapeHtml([p.bankName, p.bankBranch, p.bankAccountName, `A/C ${p.bankAccountNumber}`].filter(Boolean).join(' · ')),
      ),
    )
  }
  if (rows.length === 0) return ''
  return `<p style="margin:20px 0 4px;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;color:#5c6b63;">How to pay</p>${detailsTable(rows.join(''))}`
}

export function renderInvoiceEmailHtml(input: {
  invoice: InvoiceRow
  settings: AppSettings
  body: string
  attachmentNames: string[]
}): string {
  const { invoice, settings } = input
  const summary = [
    detailRow('Invoice', escapeHtml(invoice.invoiceNumber)),
    invoice.etimsInvoiceNumber ? detailRow('eTIMS no.', escapeHtml(invoice.etimsInvoiceNumber)) : '',
    invoice.lpoReference ? detailRow('LPO', escapeHtml(invoice.lpoReference)) : '',
    invoice.grnReference ? detailRow('GRN', escapeHtml(invoice.grnReference)) : '',
    detailRow('Amount', `<strong>${escapeHtml(formatKes(invoice.total))}</strong>`),
    invoice.dueDate ? detailRow('Due', escapeHtml(dateFmt.format(new Date(invoice.dueDate)))) : '',
  ].join('')
  const attachments = input.attachmentNames.length
    ? `<p style="margin:16px 0 6px;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;color:#5c6b63;">Attached</p>
       <ul style="margin:0;padding:0 0 0 18px;font-size:13px;line-height:1.7;color:#3d5248;">${input.attachmentNames
         .map((n) => `<li>${escapeHtml(n)}</li>`)
         .join('')}</ul>`
    : ''
  return renderEmailLayout({
    preheader: `Invoice ${invoice.invoiceNumber} · ${formatKes(invoice.total)}`,
    title: `Invoice ${invoice.invoiceNumber}`,
    bodyHtml: `
      <div style="margin:0 0 8px;font-size:15px;line-height:1.65;color:#3d5248;">${nl2br(input.body)}</div>
      ${detailsTable(summary)}
      ${attachments}
      ${paymentHtml(settings)}`,
    footerNote: `${settings.business.legalName}${settings.business.kraPin ? ` · KRA PIN ${settings.business.kraPin}` : ''}`,
  })
}

/** Turn attachment refs into files. Missing/failed items are reported, not silently dropped. */
export async function resolveAttachments(refs: AttachmentRef[]): Promise<{ files: EmailAttachment[]; errors: string[] }> {
  const files: EmailAttachment[] = []
  const errors: string[] = []
  for (const ref of refs) {
    try {
      if (ref.type === 'document') {
        const doc = await getInvoiceDocument(ref.documentId)
        if (!doc) throw new Error('document no longer exists')
        files.push({ filename: ref.filename, content: await readDocumentBytes(doc), contentType: doc.mimeType })
      } else if (ref.type === 'invoice_pdf') {
        const pdf = await renderInvoicePdfById(ref.invoiceId)
        if (!pdf) throw new Error('invoice not found')
        files.push({ filename: ref.filename, content: pdf.buffer, contentType: 'application/pdf' })
      } else if (ref.type === 'delivery_note_pdf') {
        const pdf = await renderDeliveryNotePdf(ref.deliveryId)
        if (!pdf) throw new Error('delivery not found')
        files.push({ filename: ref.filename, content: pdf.buffer, contentType: 'application/pdf' })
      }
    } catch (err) {
      errors.push(`${ref.filename}: ${err instanceof Error ? err.message : 'could not load'}`)
    }
  }
  return { files, errors }
}

export type SendInvoiceInput = {
  invoiceId: number
  to: string[]
  cc: string[]
  subject: string
  body: string
  attachments: AttachmentRef[]
  sentBy: string | null
}

export type SendInvoiceResult = { ok: boolean; message: string; result?: DeliverResult }

/** Compose, attach, send, log, and update the invoice. */
export async function sendInvoiceToBuyer(input: SendInvoiceInput): Promise<SendInvoiceResult> {
  const [invoice] = await getInvoicesWithItems([input.invoiceId])
  if (!invoice) return { ok: false, message: 'Invoice not found.' }
  if (invoice.status === 'cancelled') return { ok: false, message: 'Cancelled invoices cannot be sent.' }
  const to = normalizeRecipients(input.to)
  const cc = normalizeRecipients(input.cc).filter((e) => !to.some((t) => t.toLowerCase() === e.toLowerCase()))
  if (to.length === 0) return { ok: false, message: 'Add at least one valid recipient email.' }
  const subject = input.subject.trim()
  if (!subject) return { ok: false, message: 'Add a subject line.' }

  // Only allow documents that belong to this invoice.
  const docs = await listInvoiceDocuments(invoice.id)
  const docIds = new Set(docs.map((d) => d.id))
  const refs = input.attachments.filter((r) =>
    r.type === 'document' ? docIds.has(r.documentId) : r.type === 'invoice_pdf' ? r.invoiceId === invoice.id : true,
  )
  const settings = await getSettings()
  const { files, errors } = await resolveAttachments(refs)
  if (errors.length) return { ok: false, message: `Could not attach: ${errors.join('; ')}` }

  const totalBytes = files.reduce((s, f) => s + f.content.length, 0)
  if (totalBytes > 20 * 1024 * 1024) {
    return { ok: false, message: 'Attachments are larger than 20 MB in total. Remove a large photo and try again.' }
  }

  const html = renderInvoiceEmailHtml({ invoice, settings, body: input.body, attachmentNames: files.map((f) => f.filename) })
  const bcc = normalizeRecipients(settings.email.accountsCopy)
  const result = await deliverEmail(
    {
      to,
      cc,
      bcc,
      subject,
      html,
      text: `${input.body}\n\nInvoice ${invoice.invoiceNumber} · ${formatKes(invoice.total)}`,
      replyTo: settings.email.replyTo || undefined,
      attachments: files,
    },
    { kind: 'invoice', relatedType: 'invoice', relatedId: invoice.id, sentBy: input.sentBy, attachmentRefs: refs },
  )
  if (!result.ok) return { ok: false, message: `Email failed: ${result.error ?? 'unknown error'}`, result }

  const sentEtims = refs.some((r) => r.type === 'document' && docs.find((d) => d.id === r.documentId)?.kind === 'etims_invoice')
  await db
    .update(invoices)
    .set({
      status: invoice.status === 'draft' ? 'sent' : invoice.status,
      sentToCustomerAt: new Date(),
      sentToCustomerTo: [...to, ...cc].join(', '),
      ...(sentEtims ? { etimsStatus: 'sent' } : {}),
      updatedAt: new Date(),
    })
    .where(eq(invoices.id, invoice.id))

  return { ok: true, message: `Invoice emailed to ${to.join(', ')}${cc.length ? ` (cc ${cc.join(', ')})` : ''}.`, result }
}

/** Send with the customer's saved defaults (used by auto-send and bulk send). */
export async function sendInvoiceWithDefaults(invoiceId: number, sentBy: string | null): Promise<SendInvoiceResult> {
  const [invoice] = await getInvoicesWithItems([invoiceId])
  if (!invoice) return { ok: false, message: 'Invoice not found.' }
  const state = await getDispatchState(invoice)
  if (state.missing.length) {
    return {
      ok: false,
      message: `Missing: ${state.missing.map((k) => DOCUMENT_KIND_INFO[k].short).join(', ')}`,
    }
  }
  if (state.to.length === 0) return { ok: false, message: 'No billing email set for this customer.' }
  return sendInvoiceToBuyer({
    invoiceId,
    to: state.to,
    cc: state.cc,
    subject: state.subject,
    body: state.body,
    attachments: state.defaultAttachments,
    sentBy,
  })
}

/**
 * After a document upload: if the customer is on auto-send, the invoice is complete and has
 * not been sent yet, send it in the background (after the response).
 */
export async function maybeAutoSend(invoiceId: number, sentBy: string): Promise<boolean> {
  const [invoice] = await getInvoicesWithItems([invoiceId])
  if (!invoice || invoice.sentToCustomerAt || invoice.status === 'cancelled') return false
  const state = await getDispatchState(invoice)
  if (!state.profile.autoSend || !state.ready) return false
  queueAutoSend(invoiceId, sentBy)
  return true
}

function queueAutoSend(invoiceId: number, sentBy: string) {
  const task = async () => {
    const res = await sendInvoiceWithDefaults(invoiceId, sentBy)
    if (!res.ok) console.error(`[invoice:auto-send] ${invoiceId}: ${res.message}`)
  }
  try {
    after(task)
  } catch {
    void task()
  }
}
