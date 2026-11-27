import type { PaymentRow } from '@/lib/books-types'
import { PAYMENT_METHOD_LABELS } from '@/lib/books-types'
import { formatKes } from '@/lib/format-money'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { TableScroll } from '@/components/dashboard/table-scroll'

export function PaymentsTable({ payments, compact }: { payments: PaymentRow[]; compact?: boolean }) {
  if (payments.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-12 text-center text-sm text-muted-foreground">
        No payments recorded yet.
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <TableScroll>
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Direction</th>
              <th className="px-4 py-3">Reference</th>
              {!compact && <th className="px-4 py-3">Method</th>}
              <th className="px-4 py-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {payments.map((p) => (
              <tr key={p.id} className="hover:bg-muted/20">
                <td className="px-4 py-3 text-muted-foreground">
                  {new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium' }).format(new Date(p.paidAt))}
                </td>
                <td className="px-4 py-3">
                  <Badge
                    variant="outline"
                    className={cn(
                      'font-normal',
                      p.direction === 'in'
                        ? 'border-accent/40 bg-accent/10 text-foreground'
                        : 'border-destructive/20 bg-destructive/5 text-destructive',
                    )}
                  >
                    {p.direction === 'in' ? 'In' : 'Out'}
                  </Badge>
                </td>
                <td className="px-4 py-3">{p.referenceLabel}</td>
                {!compact && <td className="px-4 py-3 text-muted-foreground">{PAYMENT_METHOD_LABELS[p.method]}</td>}
                <td className="px-4 py-3 text-right tabular-nums font-medium">{formatKes(p.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableScroll>
    </div>
  )
}