import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { ExpenseForm } from '@/components/dashboard/expense-form'
import { Button } from '@/components/ui/button'

export default async function NewExpensePage() {
  await requireRole(['super_admin', 'procurement', 'inventory'])

  return (
    <div className="space-y-6">
      <Button
        nativeButton={false}
        render={<Link href="/dashboard/books/expenses" />}
        variant="ghost"
        size="sm"
        className="-ml-2 w-fit"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to expenses
      </Button>
      <ExpenseForm />
    </div>
  )
}