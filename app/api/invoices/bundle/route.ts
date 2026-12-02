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
import { companyFromSettings } from '@/lib/docs/model'
import { renderTableXlsx } from '@/lib/docs/xlsx'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const MAX = 25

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
    const keyRows: Record<string, string | number | Date | null>[] = []
    for (const inv of rows) {
      const pdf = await renderInvoicePdf(inv)
      files[pdf.filename] = new Uint8Array(pdf.buffer)
      ;(inv.items ?? []).forEach((item, idx) => {
        const code = isTaxCode(item.taxCode) ? item.taxCode : settings.tax.defaultTaxCode
        keyRows.push({
          invoice: inv.invoiceNumber,
          date: new Date(inv.createdAt),
          buyer: invoiceBuyerName(inv),
          pin: inv.customerKraPin ?? '',
          lpo: inv.lpoReference ?? '',
          line: idx + 1,
          description: item.description,
          qty: parseFloat(item.quantity) || 0,
          unit: item.unit,
          price: parseFloat(item.unitPrice) || 0,
          tax: code,
          rate: TAX_CODE_INFO[code].rate,
          amount: parseFloat(item.lineTotal) || 0,
          vat: parseFloat(item.taxAmount) || 0,
        })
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
    files['eTIMS-keying-sheet.csv'] = new TextEncoder().encode('\uFEFF' + csv.join('\r\n'))
    files['eTIMS-keying-sheet.xlsx'] = new Uint8Array(
      await renderTableXlsx({
        company: companyFromSettings(settings),
        title: 'eTIMS keying sheet',
        subtitle: `${rows.length} invoice${rows.length === 1 ? '' : 's'}`,
        columns: [
          { key: 'invoice', label: 'Invoice', width: 16 },
          { key: 'date', label: 'Date', width: 13 },
          { key: 'buyer', label: 'Buyer', width: 24 },
          { key: 'pin', label: 'Buyer KRA PIN', width: 15 },
          { key: 'lpo', label: 'LPO', width: 12 },
          { key: 'line', label: '#', width: 5 },
          { key: 'description', label: 'Item', width: 26 },
          { key: 'qty', label: 'Qty', width: 9, numFmt: '#,##0.00' },
          { key: 'unit', label: 'Unit', width: 8 },
          { key: 'price', label: 'Unit price', width: 13, numFmt: '#,##0.00' },
          { key: 'tax', label: 'Tax type', width: 9 },
          { key: 'rate', label: 'Rate %', width: 8 },
          { key: 'amount', label: 'Amount (KES)', width: 15, numFmt: '#,##0.00' },
          { key: 'vat', label: 'VAT (KES)', width: 12, numFmt: '#,##0.00' },
        ],
        rows: keyRows,
        sumKeys: ['amount', 'vat'],
      }),
    )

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
