import { NextRequest, NextResponse } from 'next/server'
import { and, eq, inArray } from 'drizzle-orm'
import { zipSync } from 'fflate'
import { apiRequireRole, fileResponse } from '@/lib/api-auth'
import { db } from '@/lib/db'
import { invoices } from '@/lib/db/schema'
import { getInvoicesWithItems } from '@/lib/invoices'
import { invoiceBuyerName } from '@/lib/invoice-types'
import { renderInvoicePdf } from '@/lib/pdf/render'
import { getSettings } from '@/lib/settings'
import { isTaxCode, TAX_CODE_INFO } from '@/lib/tax'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const MAX = 60

function csvCell(v: string | number | null | undefined): string {
  const s = v == null ? '' : String(v)
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

/**
 * GET /api/invoices/bundle?ids=1,2,3[&etims=1]
 * ZIP of invoice PDFs + an eTIMS keying sheet (one row per line item) to make data entry fast.
 */
export async function GET(request: NextRequest) {
  const gate = await apiRequireRole(['super_admin', 'sales'])
  if (gate instanceof NextResponse) return gate

  const ids = [
    ...new Set(
      (request.nextUrl.searchParams.get('ids') ?? '')
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isFinite(n) && n > 0),
    ),
  ]
  if (ids.length === 0) return NextResponse.json({ error: 'Choose at least one invoice.' }, { status: 400 })
  if (ids.length > MAX) return NextResponse.json({ error: `Download at most ${MAX} invoices at a time.` }, { status: 400 })

  const [rows, settings] = await Promise.all([getInvoicesWithItems(ids), getSettings()])
  if (rows.length === 0) return NextResponse.json({ error: 'No invoices found.' }, { status: 404 })

  try {
    const files: Record<string, Uint8Array> = {}
    const csv: string[] = [
      [
        'invoice_number',
        'invoice_date',
        'buyer_name',
        'buyer_kra_pin',
        'lpo',
        'line',
        'description',
        'quantity',
        'unit',
        'unit_price',
        'tax_type',
        'tax_rate_percent',
        'line_total_kes',
        'vat_kes',
        'invoice_total_kes',
      ].join(','),
    ]
    for (const inv of rows) {
      const pdf = await renderInvoicePdf(inv)
      files[pdf.filename] = new Uint8Array(pdf.buffer)
      ;(inv.items ?? []).forEach((item, idx) => {
        const code = isTaxCode(item.taxCode) ? item.taxCode : settings.tax.defaultTaxCode
        csv.push(
          [
            inv.invoiceNumber,
            new Date(inv.createdAt).toISOString().slice(0, 10),
            invoiceBuyerName(inv),
            inv.customerKraPin ?? '',
            inv.lpoReference ?? '',
            idx + 1,
            item.description,
            item.quantity,
            item.unit,
            item.unitPrice,
            code,
            TAX_CODE_INFO[code].rate,
            item.lineTotal,
            item.taxAmount,
            inv.total,
          ]
            .map(csvCell)
            .join(','),
        )
      })
    }
    files['eTIMS-keying-sheet.csv'] = new TextEncoder().encode('﻿' + csv.join('\r\n'))

    const zip = zipSync(files, { level: 6 })

    if (request.nextUrl.searchParams.get('etims') === '1') {
      await db
        .update(invoices)
        .set({ etimsStatus: 'downloaded', etimsDownloadedAt: new Date(), updatedAt: new Date() })
        .where(and(inArray(invoices.id, rows.map((r) => r.id)), eq(invoices.etimsStatus, 'pending')))
    }

    const stamp = new Date().toISOString().slice(0, 10)
    return fileResponse(Buffer.from(zip), `DOFVICTO-invoices-${stamp}-${rows.length}.zip`, 'application/zip')
  } catch (err) {
    console.error('[invoice:bundle]', err)
    return NextResponse.json({ error: 'Could not build the download. Please try again.' }, { status: 500 })
  }
}
