import { and, asc, eq, inArray, isNotNull } from 'drizzle-orm'
import { db } from '@/lib/db'
import { deliveries, invoiceDocuments, invoices } from '@/lib/db/schema'
import { deletePrivateDocument, fetchPrivateDocument, getDocumentsFolder, uploadPrivateDocument } from '@/lib/cloudinary'
import { DOCUMENT_KIND_INFO, isDocumentKind, type DocumentKind } from '@/lib/billing-types'
import { getInvoiceOrderIds } from '@/lib/invoices'

export type InvoiceDocumentRow = typeof invoiceDocuments.$inferSelect & { kind: DocumentKind }

export const ALLOWED_DOCUMENT_TYPES: Record<string, string> = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

export function documentMaxBytes(): number {
  const mb = Number(process.env.DOCUMENT_UPLOAD_MAX_MB?.trim() || 4)
  return Math.floor((Number.isFinite(mb) && mb > 0 ? Math.min(mb, 4.4) : 4) * 1024 * 1024)
}

export function documentMaxLabel(): string {
  return `${Math.round(documentMaxBytes() / 1024 / 1024)} MB`
}

/** Sniff the real type from the first bytes — never trust the browser's MIME type alone. */
export function sniffMime(buf: Buffer): string | null {
  if (buf.length >= 5 && buf.subarray(0, 5).toString('latin1') === '%PDF-') return 'application/pdf'
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg'
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png'
  if (buf.length >= 12 && buf.subarray(0, 4).toString('latin1') === 'RIFF' && buf.subarray(8, 12).toString('latin1') === 'WEBP') {
    return 'image/webp'
  }
  return null
}

function toRow(r: typeof invoiceDocuments.$inferSelect): InvoiceDocumentRow {
  return { ...r, kind: isDocumentKind(r.kind) ? r.kind : 'other' }
}

export async function listInvoiceDocuments(invoiceId: number): Promise<InvoiceDocumentRow[]> {
  const rows = await db
    .select()
    .from(invoiceDocuments)
    .where(eq(invoiceDocuments.invoiceId, invoiceId))
    .orderBy(asc(invoiceDocuments.createdAt))
  return rows.map(toRow)
}

export async function listDocumentsForInvoices(invoiceIds: number[]): Promise<Map<number, InvoiceDocumentRow[]>> {
  const map = new Map<number, InvoiceDocumentRow[]>()
  if (invoiceIds.length === 0) return map
  const rows = await db.select().from(invoiceDocuments).where(inArray(invoiceDocuments.invoiceId, invoiceIds))
  for (const r of rows) {
    const list = map.get(r.invoiceId) ?? []
    list.push(toRow(r))
    map.set(r.invoiceId, list)
  }
  return map
}

export async function getInvoiceDocument(id: number): Promise<InvoiceDocumentRow | null> {
  const [row] = await db.select().from(invoiceDocuments).where(eq(invoiceDocuments.id, id)).limit(1)
  return row ? toRow(row) : null
}

export async function readDocumentBytes(doc: InvoiceDocumentRow): Promise<Buffer> {
  if (doc.storage === 'cloudinary' && doc.publicId) {
    return fetchPrivateDocument(doc.publicId, doc.resourceType ?? 'raw')
  }
  if (doc.url) {
    const res = await fetch(doc.url, { cache: 'no-store' })
    if (!res.ok) throw new Error(`Could not fetch ${doc.fileName} (HTTP ${res.status})`)
    return Buffer.from(await res.arrayBuffer())
  }
  throw new Error(`${doc.fileName} has no stored file`)
}

function cleanBaseName(name: string): string {
  return (
    name
      .replace(/\.[^.]+$/, '')
      .replace(/[^\w\- ]+/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 60) || 'document'
  )
}

export type SaveDocumentInput = {
  invoiceId: number
  invoiceNumber: string
  kind: DocumentKind
  file: Buffer
  fileName: string
  reference?: string | null
  etimsInvoiceNumber?: string | null
  etimsCuSerial?: string | null
  uploadedBy: string
}

/** Validate, store privately, record it, and apply its side effects on the invoice. */
export async function saveInvoiceDocument(input: SaveDocumentInput): Promise<InvoiceDocumentRow> {
  if (input.file.length === 0) throw new Error('The file is empty.')
  if (input.file.length > documentMaxBytes()) throw new Error(`Files must be under ${documentMaxLabel()}.`)
  const mime = sniffMime(input.file)
  if (!mime || !ALLOWED_DOCUMENT_TYPES[mime]) {
    throw new Error('Only PDF, JPG, PNG or WebP files can be attached.')
  }
  const ext = ALLOWED_DOCUMENT_TYPES[mime]!
  const base = cleanBaseName(input.fileName)
  const publicId = `${getDocumentsFolder()}/${input.invoiceNumber}/${input.kind}-${Date.now()}-${base}.${ext}`
  const stored = await uploadPrivateDocument(input.file, publicId)

  const reference = input.reference?.trim() || null
  const displayName = `${base}.${ext}`

  const [row] = await db
    .insert(invoiceDocuments)
    .values({
      invoiceId: input.invoiceId,
      kind: input.kind,
      fileName: displayName,
      mimeType: mime,
      sizeBytes: stored.bytes || input.file.length,
      storage: 'cloudinary',
      publicId: stored.publicId,
      resourceType: stored.resourceType,
      reference,
      uploadedBy: input.uploadedBy,
    })
    .returning()

  await applyDocumentSideEffects(input.invoiceId, input.kind, {
    reference,
    etimsInvoiceNumber: input.etimsInvoiceNumber?.trim() || null,
    etimsCuSerial: input.etimsCuSerial?.trim() || null,
  })

  return toRow(row!)
}

async function applyDocumentSideEffects(
  invoiceId: number,
  kind: DocumentKind,
  extra: { reference: string | null; etimsInvoiceNumber: string | null; etimsCuSerial: string | null },
) {
  const [inv] = await db.select().from(invoices).where(eq(invoices.id, invoiceId)).limit(1)
  if (!inv) return
  const patch: Partial<typeof invoices.$inferInsert> = {}
  if (kind === 'lpo' && extra.reference && !inv.lpoReference) patch.lpoReference = extra.reference
  if (kind === 'grn' && extra.reference && !inv.grnReference) patch.grnReference = extra.reference
  if (kind === 'etims_invoice') {
    if (inv.etimsStatus !== 'sent') patch.etimsStatus = 'signed'
    patch.etimsSignedAt = new Date()
    if (extra.etimsInvoiceNumber) patch.etimsInvoiceNumber = extra.etimsInvoiceNumber
    if (extra.etimsCuSerial) patch.etimsCuSerial = extra.etimsCuSerial
  }
  if (Object.keys(patch).length) {
    await db.update(invoices).set({ ...patch, updatedAt: new Date() }).where(eq(invoices.id, invoiceId))
  }
}

export async function deleteInvoiceDocument(doc: InvoiceDocumentRow): Promise<void> {
  if (doc.storage === 'cloudinary' && doc.publicId) {
    await deletePrivateDocument(doc.publicId, doc.resourceType ?? 'raw').catch((err) => {
      console.error('[documents] could not delete from storage:', err instanceof Error ? err.message : err)
    })
  }
  await db.delete(invoiceDocuments).where(eq(invoiceDocuments.id, doc.id))

  if (doc.kind === 'etims_invoice') {
    const remaining = await db
      .select({ id: invoiceDocuments.id })
      .from(invoiceDocuments)
      .where(and(eq(invoiceDocuments.invoiceId, doc.invoiceId), eq(invoiceDocuments.kind, 'etims_invoice')))
      .limit(1)
    if (remaining.length === 0) {
      const [inv] = await db.select({ status: invoices.etimsStatus }).from(invoices).where(eq(invoices.id, doc.invoiceId)).limit(1)
      if (inv?.status === 'signed') {
        await db
          .update(invoices)
          .set({ etimsStatus: 'downloaded', etimsSignedAt: null, updatedAt: new Date() })
          .where(eq(invoices.id, doc.invoiceId))
      }
    }
  }
}

/** Delivery proof photos for the invoice's orders that are not attached yet. */
export async function getAvailableDeliveryProofs(
  invoiceId: number,
): Promise<{ deliveryId: number; deliveryNumber: string; url: string }[]> {
  const orderIds = await getInvoiceOrderIds(invoiceId)
  if (orderIds.length === 0) return []
  const rows = await db
    .select({ id: deliveries.id, number: deliveries.deliveryNumber, url: deliveries.proofImageUrl })
    .from(deliveries)
    .where(and(inArray(deliveries.orderId, orderIds), isNotNull(deliveries.proofImageUrl)))
  const attached = await db
    .select({ url: invoiceDocuments.url })
    .from(invoiceDocuments)
    .where(and(eq(invoiceDocuments.invoiceId, invoiceId), eq(invoiceDocuments.storage, 'url')))
  const used = new Set(attached.map((a) => a.url))
  return rows
    .filter((r) => r.url && !used.has(r.url))
    .map((r) => ({ deliveryId: r.id, deliveryNumber: r.number, url: r.url! }))
}

/** Link a driver's proof photo to the invoice (as POD, or as the signed delivery note it shows). */
export async function attachDeliveryProof(input: {
  invoiceId: number
  deliveryId: number
  kind: 'proof_of_delivery' | 'delivery_note'
  uploadedBy: string
}): Promise<InvoiceDocumentRow> {
  const available = await getAvailableDeliveryProofs(input.invoiceId)
  const proof = available.find((p) => p.deliveryId === input.deliveryId)
  if (!proof) throw new Error('That delivery photo is not available for this invoice (or is already attached).')
  const ext = proof.url.match(/\.(jpe?g|png|webp|pdf)(?:\?|$)/i)?.[1]?.toLowerCase() ?? 'jpg'
  const mime = ext === 'pdf' ? 'application/pdf' : ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg'
  const [row] = await db
    .insert(invoiceDocuments)
    .values({
      invoiceId: input.invoiceId,
      kind: input.kind,
      fileName: `${proof.deliveryNumber}-${input.kind === 'delivery_note' ? 'signed-delivery-note' : 'proof-of-delivery'}.${ext === 'jpeg' ? 'jpg' : ext}`,
      mimeType: mime,
      sizeBytes: 0,
      storage: 'url',
      url: proof.url,
      reference: input.kind === 'delivery_note' ? proof.deliveryNumber : null,
      uploadedBy: input.uploadedBy,
    })
    .returning()
  return toRow(row!)
}

export function documentLabel(kind: DocumentKind): string {
  return DOCUMENT_KIND_INFO[kind].label
}
