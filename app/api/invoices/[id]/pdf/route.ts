import { NextRequest, NextResponse } from 'next/server'
import { and, eq } from 'drizzle-orm'
import { apiRequireRole, fileResponse } from '@/lib/api-auth'
import { db } from '@/lib/db'
import { invoices } from '@/lib/db/schema'
import { getInvoicesWithItems } from '@/lib/invoices'
import { renderInvoicePdf } from '@/lib/pdf/render'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * GET /api/invoices/:id/pdf            — download
 * GET /api/invoices/:id/pdf?inline=1   — open in the browser
 * GET /api/invoices/:id/pdf?etims=1    — download for eTIMS keying (moves "To submit" → "Awaiting signed copy")
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const gate = await apiRequireRole(['super_admin', 'sales'])
  if (gate instanceof NextResponse) return gate

  const id = Number((await params).id)
  if (!Number.isFinite(id) || id <= 0) return NextResponse.json({ error: 'Invalid invoice.' }, { status: 400 })

  const [invoice] = await getInvoicesWithItems([id])
  if (!invoice) return NextResponse.json({ error: 'Invoice not found.' }, { status: 404 })

  try {
    const pdf = await renderInvoicePdf(invoice)
    if (request.nextUrl.searchParams.get('etims') === '1') {
      await db
        .update(invoices)
        .set({ etimsStatus: 'downloaded', etimsDownloadedAt: new Date(), updatedAt: new Date() })
        .where(and(eq(invoices.id, id), eq(invoices.etimsStatus, 'pending')))
    }
    return fileResponse(pdf.buffer, pdf.filename, 'application/pdf', request.nextUrl.searchParams.get('inline') === '1')
  } catch (err) {
    console.error('[invoice:pdf]', err)
    return NextResponse.json({ error: 'Could not generate the PDF. Please try again.' }, { status: 500 })
  }
}
