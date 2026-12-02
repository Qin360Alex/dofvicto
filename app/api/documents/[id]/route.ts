import { NextRequest, NextResponse } from 'next/server'
import { apiRequireRole, fileResponse } from '@/lib/api-auth'
import { getInvoiceDocument, readDocumentBytes } from '@/lib/invoice-documents'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** GET /api/documents/:id[?download=1] — streams a private invoice document after a role check. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const gate = await apiRequireRole(['super_admin', 'sales'])
  if (gate instanceof NextResponse) return gate

  const id = Number((await params).id)
  if (!Number.isFinite(id) || id <= 0) return NextResponse.json({ error: 'Invalid document.' }, { status: 400 })
  const doc = await getInvoiceDocument(id)
  if (!doc) return NextResponse.json({ error: 'Document not found.' }, { status: 404 })

  try {
    const bytes = await readDocumentBytes(doc)
    return fileResponse(bytes, doc.fileName, doc.mimeType, request.nextUrl.searchParams.get('download') !== '1')
  } catch (err) {
    console.error('[documents:get]', err)
    return NextResponse.json({ error: 'Could not open this document right now.' }, { status: 502 })
  }
}
