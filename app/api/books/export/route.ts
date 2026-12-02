import { NextRequest, NextResponse } from 'next/server'
import { apiRequireRole } from '@/lib/api-auth'
import { getBooksExportRows, type ApRow, type ArRow } from '@/lib/books'
import { EXPENSE_CATEGORY_LABELS, type ExpenseCategory } from '@/lib/books-types'
import { docDate } from '@/lib/docs/model'
import { MONEY_FMT, tableResponse, type ExportTable } from '@/lib/docs/table-export'
import type { Role } from '@/lib/roles'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// Same access as the Books pages each export mirrors.
const EXPORT_ROLES: Record<string, Role[]> = {
  expenses: ['super_admin', 'procurement', 'inventory'],
  payments: ['super_admin', 'sales', 'procurement'],
  ar: ['super_admin', 'sales'],
  ap: ['super_admin', 'procurement'],
}

function parseDay(v: string | null, endOfDay = false): Date | undefined {
  if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return undefined
  const d = new Date(`${v}T${endOfDay ? '23:59:59' : '00:00:00'}+03:00`)
  return Number.isNaN(d.getTime()) ? undefined : d
}

const METHOD: Record<string, string> = { cash: 'Cash', mpesa: 'M-Pesa', bank: 'Bank', other: 'Other' }

/** GET /api/books/export?type=expenses|payments|ar|ap[&from&to][&format=csv] — Excel by default. */
export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams
  const type = sp.get('type') ?? ''
  if (!EXPORT_ROLES[type]) return NextResponse.json({ error: 'Invalid export type' }, { status: 400 })
  const gate = await apiRequireRole(EXPORT_ROLES[type])
  if (gate instanceof NextResponse) return gate

  const from = parseDay(sp.get('from'))
  const to = parseDay(sp.get('to'), true)
  const period = from || to ? `${from ? docDate(from) : 'Start'} – ${to ? docDate(to) : 'today'}` : 'All dates'
  const data = await getBooksExportRows(type as 'expenses' | 'payments' | 'ar' | 'ap', from, to)

  let table: ExportTable
  if (type === 'expenses') {
    const rows = data as { expenseDate: Date; category: string; description: string; payee: string | null; amount: string; branch: string }[]
    table = {
      title: 'Expenses',
      subtitle: period,
      filenameBase: 'DOFVICTO-expenses',
      columns: [
        { key: 'date', label: 'Date', width: 14 },
        { key: 'category', label: 'Category', width: 16 },
        { key: 'description', label: 'Description', width: 36 },
        { key: 'payee', label: 'Paid to', width: 22 },
        { key: 'amount', label: 'Amount (KES)', width: 16, numFmt: MONEY_FMT },
        { key: 'branch', label: 'Branch', width: 12 },
      ],
      rows: rows.map((e) => ({
        date: new Date(e.expenseDate),
        category: EXPENSE_CATEGORY_LABELS[e.category as ExpenseCategory] ?? e.category,
        description: e.description,
        payee: e.payee ?? '',
        amount: parseFloat(e.amount) || 0,
        branch: e.branch,
      })),
      sumKeys: ['amount'],
    }
  } else if (type === 'payments') {
    const rows = data as { paidAt: Date; direction: string; amount: string; method: string; referenceType: string; branch: string; payee?: string | null; notes?: string | null }[]
    table = {
      title: 'Payments',
      subtitle: period,
      filenameBase: 'DOFVICTO-payments',
      columns: [
        { key: 'date', label: 'Date', width: 14 },
        { key: 'direction', label: 'In / out', width: 10 },
        { key: 'method', label: 'Method', width: 12 },
        { key: 'reference', label: 'For', width: 16 },
        { key: 'moneyIn', label: 'Money in (KES)', width: 16, numFmt: MONEY_FMT },
        { key: 'moneyOut', label: 'Money out (KES)', width: 16, numFmt: MONEY_FMT },
        { key: 'branch', label: 'Branch', width: 12 },
      ],
      rows: rows.map((p) => {
        const amt = parseFloat(p.amount) || 0
        return {
          date: new Date(p.paidAt),
          direction: p.direction === 'in' ? 'In' : 'Out',
          method: METHOD[p.method] ?? p.method,
          reference: p.referenceType.replace('_', ' '),
          moneyIn: p.direction === 'in' ? amt : null,
          moneyOut: p.direction === 'out' ? amt : null,
          branch: p.branch,
        }
      }),
      sumKeys: ['moneyIn', 'moneyOut'],
    }
  } else if (type === 'ar') {
    table = {
      title: 'Receivables (owed to us)',
      subtitle: period,
      filenameBase: 'DOFVICTO-receivables',
      columns: [
        { key: 'invoice', label: 'Invoice', width: 16 },
        { key: 'customer', label: 'Customer', width: 28 },
        { key: 'due', label: 'Due', width: 14 },
        { key: 'total', label: 'Total (KES)', width: 16, numFmt: MONEY_FMT },
        { key: 'paid', label: 'Paid (KES)', width: 16, numFmt: MONEY_FMT },
        { key: 'balance', label: 'Balance (KES)', width: 16, numFmt: MONEY_FMT },
        { key: 'overdue', label: 'Overdue', width: 10 },
      ],
      rows: (data as ArRow[]).map((r) => ({
        invoice: r.invoiceNumber,
        customer: r.customerName,
        due: r.dueDate ? new Date(r.dueDate) : null,
        total: parseFloat(r.total) || 0,
        paid: parseFloat(r.amountPaid) || 0,
        balance: Math.round(r.balance * 100) / 100,
        overdue: r.overdue ? 'Yes' : 'No',
      })),
      sumKeys: ['total', 'paid', 'balance'],
    }
  } else {
    table = {
      title: 'Payables (owed to suppliers)',
      subtitle: period,
      filenameBase: 'DOFVICTO-payables',
      columns: [
        { key: 'po', label: 'PO', width: 16 },
        { key: 'supplier', label: 'Supplier', width: 28 },
        { key: 'received', label: 'Received', width: 14 },
        { key: 'total', label: 'Total (KES)', width: 16, numFmt: MONEY_FMT },
        { key: 'paid', label: 'Paid (KES)', width: 16, numFmt: MONEY_FMT },
        { key: 'balance', label: 'Balance (KES)', width: 16, numFmt: MONEY_FMT },
      ],
      rows: (data as ApRow[]).map((r) => ({
        po: r.poNumber,
        supplier: r.supplierName,
        received: r.receivedAt ? new Date(r.receivedAt) : null,
        total: parseFloat(r.total) || 0,
        paid: parseFloat(r.amountPaid) || 0,
        balance: Math.round(r.balance * 100) / 100,
      })),
      sumKeys: ['total', 'paid', 'balance'],
    }
  }

  try {
    return await tableResponse(table, sp.get('format'))
  } catch (err) {
    console.error('[books:export]', err)
    return NextResponse.json({ error: 'Could not build the export.' }, { status: 500 })
  }
}
