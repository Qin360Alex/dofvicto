import { requireRole } from '@/lib/rbac'
import { ExpenseForm } from '@/components/dashboard/expense-form'
import { BackLink } from '@/components/dashboard/back-link'

export default async function NewExpensePage() {
  await requireRole(['super_admin', 'procurement', 'inventory'])

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <BackLink href="/dashboard/books/expenses" label="Back to expenses" />
      <ExpenseForm />
    </div>
  )
}
