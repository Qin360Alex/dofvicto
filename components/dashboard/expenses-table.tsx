import type { ExpenseRow } from '@/lib/books-types'
import { EXPENSE_CATEGORY_LABELS } from '@/lib/books-types'
import { formatKes } from '@/lib/format-money'
import { TableScroll } from '@/components/dashboard/table-scroll'

export function ExpensesTable({ expenses }: { expenses: ExpenseRow[] }) {
  if (expenses.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-12 text-center text-sm text-muted-foreground">
        No expenses recorded yet.
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <TableScroll>
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">Payee</th>
              <th className="px-4 py-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {expenses.map((e) => (
              <tr key={e.id} className="hover:bg-muted/20">
                <td className="px-4 py-3 text-muted-foreground">
                  {new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium' }).format(new Date(e.expenseDate))}
                </td>
                <td className="px-4 py-3">{EXPENSE_CATEGORY_LABELS[e.category]}</td>
                <td className="px-4 py-3">{e.description}</td>
                <td className="px-4 py-3 text-muted-foreground">{e.payee ?? '—'}</td>
                <td className="px-4 py-3 text-right tabular-nums font-medium">{formatKes(e.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableScroll>
    </div>
  )
}