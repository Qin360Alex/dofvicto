import { Wallet } from 'lucide-react'
import type { ExpenseRow } from '@/lib/books-types'
import { EXPENSE_CATEGORY_LABELS } from '@/lib/books-types'
import { formatKes } from '@/lib/format-money'
import {
  DesktopTable,
  EmptyState,
  MobileList,
  MobileListItem,
  TBODY,
  TD,
  TH,
  THEAD_ROW,
  TR,
} from '@/components/dashboard/data-list'
import { cn } from '@/lib/utils'

const fmtDate = (d: Date | string) => new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium' }).format(new Date(d))

function Category({ label }: { label: string }) {
  return (
    <span className="inline-flex h-6 items-center rounded-full border border-border bg-muted/60 px-2 text-xs font-medium text-muted-foreground">
      {label}
    </span>
  )
}

export function ExpensesTable({ expenses }: { expenses: ExpenseRow[] }) {
  if (expenses.length === 0) {
    return <EmptyState icon={Wallet} title="No expenses recorded yet" description="Log transport, labour, packaging and other running costs." />
  }

  return (
    <>
      <MobileList label="Expenses">
        {expenses.map((e) => (
          <MobileListItem
            key={e.id}
            title={e.description}
            subtitle={`${fmtDate(e.expenseDate)}${e.payee ? ` · ${e.payee}` : ''}`}
            value={formatKes(e.amount)}
            badge={<Category label={EXPENSE_CATEGORY_LABELS[e.category]} />}
          />
        ))}
      </MobileList>

      <DesktopTable>
        <table className="w-full min-w-160 text-sm">
          <thead>
            <tr className={THEAD_ROW}>
              <th className={TH}>Date</th>
              <th className={TH}>Category</th>
              <th className={TH}>Description</th>
              <th className={TH}>Payee</th>
              <th className={cn(TH, 'text-right')}>Amount</th>
            </tr>
          </thead>
          <tbody className={TBODY}>
            {expenses.map((e) => (
              <tr key={e.id} className={TR}>
                <td className={cn(TD, 'whitespace-nowrap text-muted-foreground')}>{fmtDate(e.expenseDate)}</td>
                <td className={TD}>
                  <Category label={EXPENSE_CATEGORY_LABELS[e.category]} />
                </td>
                <td className={TD}>{e.description}</td>
                <td className={cn(TD, 'text-muted-foreground')}>{e.payee ?? '—'}</td>
                <td className={cn(TD, 'text-right font-medium tabular-nums')}>{formatKes(e.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </DesktopTable>
    </>
  )
}
