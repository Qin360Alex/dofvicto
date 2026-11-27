import { NextRequest, NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { isStaffRole, type Role } from '@/lib/roles'
import {
  getInventoryExportRows,
  getMarketingExportRows,
  getProcurementExportRows,
  getSalesExportRows,
} from '@/lib/ops-reports'

function csvEscape(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}

function rowsToCsv(headers: string[], rows: string[][]): string {
  const lines = [headers.join(','), ...rows.map((r) => r.map(csvEscape).join(','))]
  return lines.join('\n')
}

const ACCESS: Record<string, Role[]> = {
  sales: ['super_admin', 'sales'],
  inventory: ['super_admin', 'inventory'],
  procurement: ['super_admin', 'procurement'],
  leads: ['super_admin', 'sales'],
}

export async function GET(request: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() })
  const role = session?.user?.role as Role | undefined
  if (!role || !isStaffRole(role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const type = request.nextUrl.searchParams.get('type')
  if (!type || !ACCESS[type]) {
    return NextResponse.json({ error: 'Invalid export type' }, { status: 400 })
  }
  if (!ACCESS[type].includes(role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  let csv = ''
  let filename = `dofvicto-${type}.csv`

  if (type === 'sales') {
    const rows = await getSalesExportRows()
    csv = rowsToCsv(
      ['order_number', 'status', 'total_kes', 'delivery_address', 'created_at'],
      rows.map((r) => [
        r.orderNumber,
        r.statusLabel,
        r.total,
        r.deliveryAddress ?? '',
        new Date(r.createdAt).toISOString(),
      ]),
    )
  } else if (type === 'inventory') {
    const rows = await getInventoryExportRows()
    csv = rowsToCsv(
      ['name', 'slug', 'unit', 'stock', 'reorder_level', 'unit_price', 'active'],
      rows.map((r) => [
        r.name,
        r.slug,
        r.unit,
        r.stockQty,
        r.reorderLevel,
        r.unitPrice,
        r.isActive ? 'yes' : 'no',
      ]),
    )
  } else if (type === 'procurement') {
    const rows = await getProcurementExportRows()
    csv = rowsToCsv(
      ['po_number', 'status', 'total_kes', 'paid_kes', 'expected_date', 'created_at'],
      rows.map((r) => [
        r.poNumber,
        r.status,
        r.total,
        r.amountPaid,
        r.expectedDate ? new Date(r.expectedDate).toISOString().slice(0, 10) : '',
        new Date(r.createdAt).toISOString(),
      ]),
    )
  } else if (type === 'leads') {
    const rows = await getMarketingExportRows()
    csv = rowsToCsv(
      ['name', 'phone', 'status', 'source', 'interest', 'created_at'],
      rows.map((r) => [
        r.name,
        r.phone,
        r.status,
        r.source,
        r.productInterest ?? '',
        new Date(r.createdAt).toISOString(),
      ]),
    )
  }

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  })
}