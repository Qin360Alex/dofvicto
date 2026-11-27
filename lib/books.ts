import { and, desc, eq, gte, lte, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { customers, expenses, invoices, payments, purchaseOrders, suppliers } from '@/lib/db/schema'
import { DOFVICTO_BRANCH } from '@/lib/company'
import type { BooksOverview, ExpenseCategory, ExpenseRow, PaymentMethod, PaymentRow } from '@/lib/books-types'
import { parseMoney } from '@/lib/format-money'

function monthBounds(date = new Date()) {
  const start = new Date(date.getFullYear(), date.getMonth(), 1)
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999)
  return { start, end }
}

export async function getBooksOverview(): Promise<BooksOverview> {
  const { start, end } = monthBounds()
  const periodLabel = new Intl.DateTimeFormat('en-KE', { month: 'long', year: 'numeric' }).format(start)

  const paymentRows = await db
    .select({
      direction: payments.direction,
      amount: payments.amount,
    })
    .from(payments)
    .where(and(gte(payments.paidAt, start), lte(payments.paidAt, end)))

  let cashIn = 0
  let cashOut = 0
  for (const p of paymentRows) {
    const amt = parseMoney(p.amount)
    if (p.direction === 'in') cashIn += amt
    else cashOut += amt
  }

  const [expRow] = await db
    .select({ total: sql<string>`coalesce(sum(${expenses.amount}), 0)` })
    .from(expenses)
    .where(and(gte(expenses.expenseDate, start), lte(expenses.expenseDate, end)))

  const expensesTotal = parseMoney(expRow?.total ?? '0')

  const openInvoices = await db
    .select({
      total: invoices.total,
      amountPaid: invoices.amountPaid,
      dueDate: invoices.dueDate,
      status: invoices.status,
    })
    .from(invoices)
    .where(sql`${invoices.status} NOT IN ('paid', 'cancelled')`)

  const now = new Date()
  let arOutstanding = 0
  let arOverdue = 0
  for (const inv of openInvoices) {
    const balance = parseMoney(inv.total) - parseMoney(inv.amountPaid)
    if (balance <= 0) continue
    arOutstanding += balance
    if (inv.dueDate && new Date(inv.dueDate) < now) arOverdue += balance
  }

  const receivedPOs = await db
    .select({
      total: purchaseOrders.total,
      amountPaid: purchaseOrders.amountPaid,
    })
    .from(purchaseOrders)
    .where(eq(purchaseOrders.status, 'received'))

  let apOutstanding = 0
  let purchasesReceived = 0
  for (const po of receivedPOs) {
    purchasesReceived += parseMoney(po.total)
    const balance = parseMoney(po.total) - parseMoney(po.amountPaid ?? '0')
    if (balance > 0) apOutstanding += balance
  }

  const salesRevenue = cashIn
  const grossMarginEstimate = salesRevenue - purchasesReceived - expensesTotal

  return {
    branch: DOFVICTO_BRANCH.label,
    periodLabel,
    cashIn,
    cashOut,
    expensesTotal,
    netMovement: cashIn - cashOut,
    arOutstanding,
    arOverdue,
    apOutstanding,
    salesRevenue,
    purchasesReceived,
    grossMarginEstimate,
  }
}

export async function getExpenses(limit = 100): Promise<ExpenseRow[]> {
  const rows = await db.select().from(expenses).orderBy(desc(expenses.expenseDate)).limit(limit)
  return rows.map((r) => ({
    ...r,
    category: r.category as ExpenseCategory,
  }))
}

export async function getPayments(limit = 100): Promise<PaymentRow[]> {
  const rows = await db.select().from(payments).orderBy(desc(payments.paidAt)).limit(limit)

  return await Promise.all(
    rows.map(async (row) => {
      let referenceLabel = row.payee ?? '—'
      if (row.invoiceId) {
        const [inv] = await db
          .select({ invoiceNumber: invoices.invoiceNumber })
          .from(invoices)
          .where(eq(invoices.id, row.invoiceId))
          .limit(1)
        referenceLabel = inv ? `Invoice ${inv.invoiceNumber}` : `Invoice #${row.invoiceId}`
      } else if (row.purchaseOrderId) {
        const [po] = await db
          .select({ poNumber: purchaseOrders.poNumber })
          .from(purchaseOrders)
          .where(eq(purchaseOrders.id, row.purchaseOrderId))
          .limit(1)
        referenceLabel = po ? `PO ${po.poNumber}` : `PO #${row.purchaseOrderId}`
      } else if (row.expenseId) {
        referenceLabel = `Expense #${row.expenseId}`
      }

      return {
        ...row,
        method: row.method as PaymentMethod,
        direction: row.direction as 'in' | 'out',
        referenceLabel,
      }
    }),
  )
}

export type ArRow = {
  id: number
  invoiceNumber: string
  customerName: string
  total: string
  amountPaid: string
  balance: number
  dueDate: Date | null
  status: string
  overdue: boolean
}

export async function getAccountsReceivable(): Promise<ArRow[]> {
  const rows = await db
    .select({
      id: invoices.id,
      invoiceNumber: invoices.invoiceNumber,
      customerName: customers.name,
      total: invoices.total,
      amountPaid: invoices.amountPaid,
      dueDate: invoices.dueDate,
      status: invoices.status,
    })
    .from(invoices)
    .innerJoin(customers, eq(invoices.customerId, customers.id))
    .where(sql`${invoices.status} NOT IN ('paid', 'cancelled')`)
    .orderBy(desc(invoices.createdAt))

  const now = new Date()
  return rows
    .map((r) => {
      const balance = parseMoney(r.total) - parseMoney(r.amountPaid)
      return {
        ...r,
        balance,
        overdue: Boolean(r.dueDate && new Date(r.dueDate) < now && balance > 0),
      }
    })
    .filter((r) => r.balance > 0.009)
}

export type ApRow = {
  id: number
  poNumber: string
  supplierName: string
  total: string
  amountPaid: string
  balance: number
  receivedAt: Date | null
}

export async function getAccountsPayable(): Promise<ApRow[]> {
  const rows = await db
    .select({
      id: purchaseOrders.id,
      poNumber: purchaseOrders.poNumber,
      supplierName: suppliers.name,
      total: purchaseOrders.total,
      amountPaid: purchaseOrders.amountPaid,
      receivedAt: purchaseOrders.receivedAt,
    })
    .from(purchaseOrders)
    .innerJoin(suppliers, eq(purchaseOrders.supplierId, suppliers.id))
    .where(eq(purchaseOrders.status, 'received'))
    .orderBy(desc(purchaseOrders.receivedAt))

  return rows
    .map((r) => ({
      ...r,
      balance: parseMoney(r.total) - parseMoney(r.amountPaid ?? '0'),
    }))
    .filter((r) => r.balance > 0.009)
}

export async function getBooksExportRows(type: 'expenses' | 'payments' | 'ar' | 'ap', from?: Date, to?: Date) {
  if (type === 'expenses') {
    const conditions = []
    if (from) conditions.push(gte(expenses.expenseDate, from))
    if (to) conditions.push(lte(expenses.expenseDate, to))
    return db
      .select()
      .from(expenses)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(desc(expenses.expenseDate))
  }
  if (type === 'payments') {
    const conditions = []
    if (from) conditions.push(gte(payments.paidAt, from))
    if (to) conditions.push(lte(payments.paidAt, to))
    return db
      .select()
      .from(payments)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(desc(payments.paidAt))
  }
  if (type === 'ar') return getAccountsReceivable()
  return getAccountsPayable()
}