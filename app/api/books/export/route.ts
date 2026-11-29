import { NextRequest, NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { isStaffRole, type Role } from '@/lib/roles'
import { getBooksExportRows } from '@/lib/books'
import { EXPENSE_CATEGORY_LABELS } from '@/lib/books-types'
import type { ExpenseCategory } from '@/lib/books-types'
import type { ArRow, ApRow } from '@/lib/books'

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

export async function GET(request: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() })
  const role = session?.user?.role as Role | undefined
  if (!role || !isStaffRole(role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const type = request.nextUrl.searchParams.get('type')
  if (!type || !['expenses', 'payments', 'ar', 'ap'].includes(type)) {
    return NextResponse.json({ error: 'Invalid export type' }, { status: 400 })
  }

  // Same access as the Books pages each export mirrors.
  const EXPORT_ROLES: Record<string, readonly Role[]> = {
    expenses: ['super_admin', 'procurement', 'inventory'],
    payments: ['super_admin', 'sales', 'procurement'],
    ar: ['super_admin', 'sales'],
    ap: ['super_admin', 'procurement'],
  }
  if (!EXPORT_ROLES[type].includes(role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const data = await getBooksExportRows(type as 'expenses' | 'payments' | 'ar' | 'ap')

  let csv = ''
  let filename = `dofvicto-${type}.csv`

  if (type === 'expenses') {
    const rows = (data as Awaited<ReturnType<typeof getBooksExportRows>> & object[]).map((e) => {
      const row = e as {
        expenseDate: Date
        category: string
        description: string
        payee: string | null
        amount: string
        branch: string
      }
      return [
        new Date(row.expenseDate).toISOString().slice(0, 10),
        EXPENSE_CATEGORY_LABELS[row.category as ExpenseCategory] ?? row.category,
        row.description,
        row.payee ?? '',
        row.amount,
        row.branch,
      ]
    })
    csv = rowsToCsv(['date', 'category', 'description', 'payee', 'amount_kes', 'branch'], rows)
  } else if (type === 'payments') {
    const rows = (data as { paidAt: Date; direction: string; amount: string; method: string; referenceType: string; branch: string }[]).map(
      (p) => [
        new Date(p.paidAt).toISOString().slice(0, 10),
        p.direction,
        p.amount,
        p.method,
        p.referenceType,
        p.branch,
      ],
    )
    csv = rowsToCsv(['date', 'direction', 'amount_kes', 'method', 'reference', 'branch'], rows)
  } else if (type === 'ar') {
    const rows = (data as ArRow[]).map((r) => [
      r.invoiceNumber,
      r.customerName,
      r.total,
      r.amountPaid,
      r.balance.toFixed(2),
      r.dueDate ? new Date(r.dueDate).toISOString().slice(0, 10) : '',
      r.overdue ? 'yes' : 'no',
    ])
    csv = rowsToCsv(
      ['invoice', 'customer', 'total_kes', 'paid_kes', 'balance_kes', 'due_date', 'overdue'],
      rows,
    )
  } else {
    const rows = (data as ApRow[]).map((r) => [
      r.poNumber,
      r.supplierName,
      r.total,
      r.amountPaid,
      r.balance.toFixed(2),
      r.receivedAt ? new Date(r.receivedAt).toISOString().slice(0, 10) : '',
    ])
    csv = rowsToCsv(['po', 'supplier', 'total_kes', 'paid_kes', 'balance_kes', 'received_date'], rows)
  }

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  })
}