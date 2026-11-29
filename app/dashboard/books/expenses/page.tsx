import { Plus } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getExpenses } from '@/lib/books'
import { ExpensesTable } from '@/components/dashboard/expenses-table'
import { PageIntro } from '@/components/dashboard/page-intro'
import { formatKes } from '@/lib/format-money'

export default async function BooksExpensesPage() {
  await requireRole(['super_admin', 'procurement', 'inventory'])
  const expenses = await getExpenses()
  const total = expenses.reduce((s, e) => s + parseFloat(e.amount), 0)

  return (
    <div className="space-y-5">
      <PageIntro
        description={
          <>
            {expenses.length} expense{expenses.length === 1 ? '' : 's'} ·{' '}
            <span className="font-semibold text-foreground tabular-nums">{formatKes(total)}</span> total
          </>
        }
        primaryAction={{ href: '/dashboard/books/expenses/new', label: 'Log expense', icon: Plus }}
      />
      <ExpensesTable expenses={expenses} />
    </div>
  )
}
