import { revalidatePath } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'
import { apiRequireRole } from '@/lib/api-auth'
import { isDocumentKind } from '@/lib/billing-types'
import { isCloudinaryConfigured } from '@/lib/cloudinary'
import { documentMaxBytes, documentMaxLabel, saveInvoiceDocument } from '@/lib/invoice-documents'
import { maybeAutoSend } from '@/lib/invoice-dispatch'
import { getInvoicesWithItems } from '@/lib/invoices'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * POST /api/invoices/:id/documents  (multipart)
 *   file, kind, reference?, etimsInvoiceNumber?, etimsCuSerial?
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const gate = await apiRequireRole(['super_admin', 'sales'])
  if (gate instanceof NextResponse) return gate

  if (!isCloudinaryConfigured()) {
    return NextResponse.json({ error: 'File storage (Cloudinary) is not configured on the server.' }, { status: 503 })
  }

  const id = Number((await params).id)
  if (!Number.isFinite(id) || id <= 0) return NextResponse.json({ error: 'Invalid invoice.' }, { status: 400 })
  const [invoice] = await getInvoicesWithItems([id])
  if (!invoice) return NextResponse.json({ error: 'Invoice not found.' }, { status: 404 })

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return NextResponse.json({ error: `Upload failed — files must be under ${documentMaxLabel()}.` }, { status: 400 })
  }
  const file = form.get('file')
  const kind = String(form.get('kind') ?? '')
  if (!(file instanceof File)) return NextResponse.json({ error: 'Choose a file to upload.' }, { status: 400 })
  if (!isDocumentKind(kind)) return NextResponse.json({ error: 'Choose what kind of document this is.' }, { status: 400 })
  if (file.size > documentMaxBytes()) {
    return NextResponse.json({ error: `Files must be under ${documentMaxLabel()}.` }, { status: 400 })
  }

  try {
    const doc = await saveInvoiceDocument({
      invoiceId: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      kind,
      file: Buffer.from(await file.arrayBuffer()),
      fileName: file.name,
      reference: String(form.get('reference') ?? ''),
      etimsInvoiceNumber: String(form.get('etimsInvoiceNumber') ?? ''),
      etimsCuSerial: String(form.get('etimsCuSerial') ?? ''),
      uploadedBy: gate.userId,
    })
    const autoSending = await maybeAutoSend(invoice.id, gate.userId).catch(() => false)
    revalidatePath(`/dashboard/invoices/${invoice.id}`)
    revalidatePath('/dashboard/invoices')
    revalidatePath('/dashboard/etims')
    return NextResponse.json({
      ok: true,
      autoSending,
      document: { id: doc.id, kind: doc.kind, fileName: doc.fileName, reference: doc.reference },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Upload failed'
    console.error('[invoice:documents]', message)
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
