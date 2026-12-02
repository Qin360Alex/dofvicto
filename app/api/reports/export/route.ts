import { NextRequest, NextResponse } from 'next/server'
import { apiRequireRole } from '@/lib/api-auth'
import { MONEY_FMT, tableResponse, type ExportTable } from '@/lib/docs/table-export'
import type { Role } from '@/lib/roles'
import { getInventoryExportRows, getMarketingExportRows, getProcurementExportRows, getSalesExportRows } from '@/lib/ops-reports'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const ACCESS: Record<string, Role[]> = {
  sales: ['super_admin', 'sales'],
  inventory: ['super_admin', 'inventory'],
  procurement: ['super_admin', 'procurement'],
  leads: ['super_admin', 'sales'],
}

/** GET /api/reports/export?type=sales|inventory|procurement|leads[&format=csv] — Excel by default. */
export async function GET(request: NextRequest) {
  const type = request.nextUrl.searchParams.get('type') ?? ''
  if (!ACCESS[type]) return NextResponse.json({ error: 'Invalid export type' }, { status: 400 })
  const gate = await apiRequireRole(ACCESS[type])
  if (gate instanceof NextResponse) return gate

  let table: ExportTable
  if (type === 'sales') {
    const rows = await getSalesExportRows()
    table = {
      title: 'Sales orders',
      filenameBase: 'DOFVICTO-sales-orders',
      columns: [
        { key: 'orderNumber', label: 'Order', width: 16 },
        { key: 'createdAt', label: 'Date', width: 14 },
        { key: 'status', label: 'Status', width: 14 },
        { key: 'deliveryAddress', label: 'Delivery address', width: 36 },
        { key: 'total', label: 'Total (KES)', width: 16, numFmt: MONEY_FMT },
      ],
      rows: rows.map((r) => ({ orderNumber: r.orderNumber, createdAt: new Date(r.createdAt), status: r.statusLabel, deliveryAddress: r.deliveryAddress ?? '', total: parseFloat(r.total) || 0 })),
      sumKeys: ['total'],
    }
  } else if (type === 'inventory') {
    const rows = await getInventoryExportRows()
    table = {
      title: 'Stock on hand',
      filenameBase: 'DOFVICTO-inventory',
      columns: [
        { key: 'name', label: 'Product', width: 30 },
        { key: 'unit', label: 'Unit', width: 10 },
        { key: 'stock', label: 'In stock', width: 12, numFmt: '#,##0.##' },
        { key: 'reorder', label: 'Reorder level', width: 14, numFmt: '#,##0.##' },
        { key: 'price', label: 'Retail price (KES)', width: 18, numFmt: MONEY_FMT },
        { key: 'value', label: 'Stock value (KES)', width: 18, numFmt: MONEY_FMT },
        { key: 'active', label: 'Active', width: 10 },
      ],
      rows: rows.map((r) => {
        const stock = parseFloat(r.stockQty) || 0
        const price = parseFloat(r.unitPrice) || 0
        return { name: r.name, unit: r.unit, stock, reorder: parseFloat(r.reorderLevel) || 0, price, value: Math.round(stock * price * 100) / 100, active: r.isActive ? 'Yes' : 'No' }
      }),
      sumKeys: ['value'],
    }
  } else if (type === 'procurement') {
    const rows = await getProcurementExportRows()
    table = {
      title: 'Purchase orders',
      filenameBase: 'DOFVICTO-purchase-orders',
      columns: [
        { key: 'poNumber', label: 'PO', width: 16 },
        { key: 'createdAt', label: 'Date', width: 14 },
        { key: 'status', label: 'Status', width: 12 },
        { key: 'expected', label: 'Expected', width: 14 },
        { key: 'total', label: 'Total (KES)', width: 16, numFmt: MONEY_FMT },
        { key: 'paid', label: 'Paid (KES)', width: 16, numFmt: MONEY_FMT },
        { key: 'balance', label: 'Balance (KES)', width: 16, numFmt: MONEY_FMT },
      ],
      rows: rows.map((r) => {
        const total = parseFloat(r.total) || 0
        const paid = parseFloat(r.amountPaid) || 0
        return { poNumber: r.poNumber, createdAt: new Date(r.createdAt), status: r.status, expected: r.expectedDate ? new Date(r.expectedDate) : null, total, paid, balance: Math.max(0, total - paid) }
      }),
      sumKeys: ['total', 'paid', 'balance'],
    }
  } else {
    const rows = await getMarketingExportRows()
    table = {
      title: 'Leads',
      filenameBase: 'DOFVICTO-leads',
      columns: [
        { key: 'name', label: 'Name', width: 24 },
        { key: 'phone', label: 'Phone', width: 16 },
        { key: 'status', label: 'Status', width: 14 },
        { key: 'source', label: 'Source', width: 12 },
        { key: 'interest', label: 'Interested in', width: 32 },
        { key: 'createdAt', label: 'Date', width: 14 },
      ],
      rows: rows.map((r) => ({ name: r.name, phone: r.phone, status: r.status, source: r.source, interest: r.productInterest ?? '', createdAt: new Date(r.createdAt) })),
    }
  }

  try {
    return await tableResponse(table, request.nextUrl.searchParams.get('format'))
  } catch (err) {
    console.error('[reports:export]', err)
    return NextResponse.json({ error: 'Could not build the export.' }, { status: 500 })
  }
}
