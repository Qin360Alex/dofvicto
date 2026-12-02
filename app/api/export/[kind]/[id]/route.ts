import { NextRequest, NextResponse } from 'next/server'
import { apiRequireRole, fileResponse } from '@/lib/api-auth'
import { buildDoc } from '@/lib/docs/builders'
import { renderBizDocDocx } from '@/lib/docs/docx'
import { DOC_FORMAT_INFO, type DocFormat, type DocKind } from '@/lib/docs/model'
import { renderBizDocPdf } from '@/lib/docs/pdf'
import { renderBizDocXlsx } from '@/lib/docs/xlsx'
import { getDeliveryById } from '@/lib/deliveries'
import { renderDeliveryNotePdf, renderInvoicePdfById } from '@/lib/pdf/render'
import type { Role } from '@/lib/roles'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const ROLES: Record<DocKind, Role[]> = {
  invoice: ['super_admin', 'sales'],
  quotation: ['super_admin', 'sales'],
  statement: ['super_admin', 'sales'],
  purchase_order: ['super_admin', 'procurement'],
  delivery_note: ['super_admin', 'sales', 'delivery'],
}

function parseDate(v: string | null): Date | undefined {
  if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return undefined
  const d = new Date(`${v}T00:00:00+03:00`)
  return Number.isNaN(d.getTime()) ? undefined : d
}

/**
 * GET /api/export/:kind/:id?format=pdf|docx|xlsx[&inline=1][&from=YYYY-MM-DD&to=YYYY-MM-DD]
 * kind: invoice | quotation | purchase_order | delivery_note | statement (id = customer id)
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ kind: string; id: string }> }) {
  const { kind: rawKind, id: rawId } = await params
  const kind = rawKind as DocKind
  if (!(kind in ROLES)) return NextResponse.json({ error: 'Unknown document type.' }, { status: 404 })
  const gate = await apiRequireRole(ROLES[kind])
  if (gate instanceof NextResponse) return gate

  const id = Number(rawId)
  if (!Number.isFinite(id) || id <= 0) return NextResponse.json({ error: 'Invalid id.' }, { status: 400 })
  const format = (request.nextUrl.searchParams.get('format') ?? 'pdf') as DocFormat
  if (!(format in DOC_FORMAT_INFO)) return NextResponse.json({ error: 'Choose pdf, docx or xlsx.' }, { status: 400 })

  if (kind === 'delivery_note' && gate.role === 'delivery') {
    const d = await getDeliveryById(id)
    if (!d || d.assignedTo !== gate.userId) return NextResponse.json({ error: 'This delivery is not assigned to you.' }, { status: 403 })
  }

  try {
    const inline = request.nextUrl.searchParams.get('inline') === '1'
    // Bespoke PDF layouts for the invoice (VAT summary) and delivery note (stamp box).
    if (format === 'pdf' && kind === 'invoice') {
      const pdf = await renderInvoicePdfById(id)
      if (!pdf) return NextResponse.json({ error: 'Not found.' }, { status: 404 })
      return fileResponse(pdf.buffer, pdf.filename, 'application/pdf', inline)
    }
    if (format === 'pdf' && kind === 'delivery_note') {
      const pdf = await renderDeliveryNotePdf(id)
      if (!pdf) return NextResponse.json({ error: 'Not found.' }, { status: 404 })
      return fileResponse(pdf.buffer, pdf.filename, 'application/pdf', inline)
    }

    const doc = await buildDoc(kind, id, {
      from: parseDate(request.nextUrl.searchParams.get('from')),
      to: parseDate(request.nextUrl.searchParams.get('to')),
    })
    if (!doc) return NextResponse.json({ error: 'Not found.' }, { status: 404 })
    const buffer = format === 'pdf' ? await renderBizDocPdf(doc) : format === 'docx' ? await renderBizDocDocx(doc) : await renderBizDocXlsx(doc)
    const info = DOC_FORMAT_INFO[format]
    return fileResponse(buffer, `${doc.filenameBase}.${info.ext}`, info.mime, inline && format === 'pdf')
  } catch (err) {
    console.error(`[export:${kind}:${format}]`, err)
    return NextResponse.json({ error: 'Could not generate the document. Please try again.' }, { status: 500 })
  }
}
