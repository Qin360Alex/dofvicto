'use server'

import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { expenses, payments } from '@/lib/db/schema'
import { requireRole } from '@/lib/rbac'
import { DOFVICTO_BRANCH } from '@/lib/company'
import { EXPENSE_CATEGORIES, type ExpenseCategory } from '@/lib/books-types'
import { parseMoney } from '@/lib/format-money'

export type ExpenseActionState = { success: boolean; message: string }

export async function createExpense(
  _prev: ExpenseActionState,
  formData: FormData,
): Promise<ExpenseActionState> {
  const session = await requireRole(['super_admin', 'procurement', 'inventory'])

  const category = String(formData.get('category') ?? '').trim() as ExpenseCategory
  const amountRaw = String(formData.get('amount') ?? '').trim()
  const description = String(formData.get('description') ?? '').trim()
  const payee = String(formData.get('payee') ?? '').trim() || null
  const notes = String(formData.get('notes') ?? '').trim() || null
  const method = String(formData.get('method') ?? 'mpesa').trim()
  const expenseDateRaw = String(formData.get('expenseDate') ?? '').trim()

  if (!description || !amountRaw) {
    return { success: false, message: 'Description and amount are required.' }
  }
  if (!(EXPENSE_CATEGORIES as readonly string[]).includes(category)) {
    return { success: false, message: 'Invalid expense category.' }
  }

  const amount = parseMoney(amountRaw)
  if (amount <= 0) return { success: false, message: 'Amount must be greater than zero.' }

  const expenseDate = expenseDateRaw ? new Date(expenseDateRaw) : new Date()
  if (Number.isNaN(expenseDate.getTime())) {
    return { success: false, message: 'Invalid expense date.' }
  }

  const [expense] = await db
    .insert(expenses)
    .values({
      category,
      amount: amount.toFixed(2),
      description,
      payee,
      expenseDate,
      branch: DOFVICTO_BRANCH.code,
      notes,
      recordedBy: session.user.id,
    })
    .returning({ id: expenses.id })

  if (!expense) return { success: false, message: 'Could not save expense.' }

  await db.insert(payments).values({
    direction: 'out',
    amount: amount.toFixed(2),
    method,
    referenceType: 'expense',
    expenseId: expense.id,
    payee: payee ?? description,
    notes: notes ?? `Expense: ${description}`,
    paidAt: expenseDate,
    branch: DOFVICTO_BRANCH.code,
    recordedBy: session.user.id,
  })

  revalidatePath('/dashboard/books')
  revalidatePath('/dashboard/books/expenses')
  revalidatePath('/dashboard/books/payments')

  return { success: true, message: 'Expense recorded and logged as cash out.' }
}