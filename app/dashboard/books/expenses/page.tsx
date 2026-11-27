import Link from 'next/link'
import { requireRole } from '@/lib/rbac'
import { getExpenses } from '@/lib/books'
import { ExpensesTable } from '@/components/dashboard/expenses-table'
import { Button } from '@/components/ui/button'

export default async function BooksExpensesPage() {
  await requireRole(['super_admin', 'procurement', 'inventory'])
  const expenses = await getExpenses()

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button nativeButton={false} render={<Link href="/dashboard/books/expenses/new" />}>
          Record expense
        </Button>
      </div>
      <ExpensesTable expenses={expenses} />
    </div>
  )
}