import { NextRequest, NextResponse } from 'next/server'
import { apiRequireRole, fileResponse } from '@/lib/api-auth'
import { getDeliveryById } from '@/lib/deliveries'
import { renderDeliveryNotePdf } from '@/lib/pdf/render'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** GET /api/deliveries/:id/note[?inline=1] — printable delivery note for the buyer to sign & stamp. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const gate = await apiRequireRole(['super_admin', 'sales', 'delivery'])
  if (gate instanceof NextResponse) return gate

  const id = Number((await params).id)
  if (!Number.isFinite(id) || id <= 0) return NextResponse.json({ error: 'Invalid delivery.' }, { status: 400 })
  const delivery = await getDeliveryById(id)
  if (!delivery) return NextResponse.json({ error: 'Delivery not found.' }, { status: 404 })
  if (gate.role === 'delivery' && delivery.assignedTo !== gate.userId) {
    return NextResponse.json({ error: 'This delivery is not assigned to you.' }, { status: 403 })
  }

  try {
    const pdf = await renderDeliveryNotePdf(id)
    if (!pdf) return NextResponse.json({ error: 'Delivery not found.' }, { status: 404 })
    return fileResponse(pdf.buffer, pdf.filename, 'application/pdf', request.nextUrl.searchParams.get('inline') === '1')
  } catch (err) {
    console.error('[delivery:note]', err)
    return NextResponse.json({ error: 'Could not generate the delivery note.' }, { status: 500 })
  }
}
