import { ArrowDownLeft, ArrowUpRight, Wallet } from 'lucide-react'
import type { PaymentRow } from '@/lib/books-types'
import { PAYMENT_METHOD_LABELS } from '@/lib/books-types'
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

function Direction({ dir }: { dir: PaymentRow['direction'] }) {
  const isIn = dir === 'in'
  const Icon = isIn ? ArrowDownLeft : ArrowUpRight
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center gap-1 rounded-full border px-2 text-xs font-medium',
        isIn ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-border bg-muted/70 text-muted-foreground',
      )}
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      {isIn ? 'In' : 'Out'}
    </span>
  )
}

export function PaymentsTable({ payments, compact }: { payments: PaymentRow[]; compact?: boolean }) {
  if (payments.length === 0) {
    return <EmptyState icon={Wallet} title="No payments recorded yet" description="Customer and supplier payments show up here." />
  }

  return (
    <>
      <MobileList label="Payments">
        {payments.map((p) => (
          <MobileListItem
            key={p.id}
            title={p.referenceLabel}
            subtitle={fmtDate(p.paidAt)}
            value={
              <span className={p.direction === 'in' ? 'text-emerald-700' : 'text-foreground'}>
                {p.direction === 'in' ? '+' : '−'}
                {formatKes(p.amount)}
              </span>
            }
            badge={<Direction dir={p.direction} />}
            meta={<span>{PAYMENT_METHOD_LABELS[p.method]}</span>}
          />
        ))}
      </MobileList>

      <DesktopTable>
        <table className="w-full min-w-150 text-sm">
          <thead>
            <tr className={THEAD_ROW}>
              <th className={TH}>Date</th>
              <th className={TH}>Direction</th>
              <th className={TH}>Reference</th>
              {!compact && <th className={TH}>Method</th>}
              <th className={cn(TH, 'text-right')}>Amount</th>
            </tr>
          </thead>
          <tbody className={TBODY}>
            {payments.map((p) => (
              <tr key={p.id} className={TR}>
                <td className={cn(TD, 'whitespace-nowrap text-muted-foreground')}>{fmtDate(p.paidAt)}</td>
                <td className={TD}>
                  <Direction dir={p.direction} />
                </td>
                <td className={TD}>{p.referenceLabel}</td>
                {!compact && <td className={cn(TD, 'text-muted-foreground')}>{PAYMENT_METHOD_LABELS[p.method]}</td>}
                <td className={cn(TD, 'text-right font-medium tabular-nums', p.direction === 'in' && 'text-emerald-700')}>
                  {p.direction === 'in' ? '+' : '−'}
                  {formatKes(p.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </DesktopTable>
    </>
  )
}
