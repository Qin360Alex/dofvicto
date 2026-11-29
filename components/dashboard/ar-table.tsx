import Link from 'next/link'
import { CheckCircle2 } from 'lucide-react'
import type { ArRow } from '@/lib/books'
import { formatKes } from '@/lib/format-money'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/dashboard/status-badge'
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
const payHref = (id: number) => `/dashboard/books/payments/new?type=invoice&id=${id}`

export function ArTable({ rows }: { rows: ArRow[] }) {
  if (rows.length === 0) {
    return <EmptyState icon={CheckCircle2} title="No outstanding receivables" description="Every invoice is paid — great work." />
  }

  return (
    <>
      <MobileList label="Receivables">
        {rows.map((r) => (
          <MobileListItem
            key={r.id}
            href={`/dashboard/invoices/${r.id}`}
            title={r.customerName}
            subtitle={r.invoiceNumber}
            value={formatKes(r.balance)}
            badge={r.overdue ? <StatusBadge tone="danger">Overdue</StatusBadge> : undefined}
            meta={<span>{r.dueDate ? `Due ${fmtDate(r.dueDate)}` : 'No due date'}</span>}
            extra={
              <Button nativeButton={false} render={<Link href={payHref(r.id)} />} size="sm" variant="outline" className="w-full">
                Record payment
              </Button>
            }
          />
        ))}
      </MobileList>

      <DesktopTable>
        <table className="w-full min-w-160 text-sm">
          <thead>
            <tr className={THEAD_ROW}>
              <th className={TH}>Invoice</th>
              <th className={TH}>Customer</th>
              <th className={TH}>Due</th>
              <th className={cn(TH, 'text-right')}>Balance</th>
              <th className={cn(TH, 'text-right')}>
                <span className="sr-only">Action</span>
              </th>
            </tr>
          </thead>
          <tbody className={TBODY}>
            {rows.map((r) => (
              <tr key={r.id} className={TR}>
                <td className={cn(TD, 'font-medium')}>
                  <span className="flex flex-wrap items-center gap-2">
                    <Link href={`/dashboard/invoices/${r.id}`} className="hover:text-primary hover:underline">
                      {r.invoiceNumber}
                    </Link>
                    {r.overdue && <StatusBadge tone="danger">Overdue</StatusBadge>}
                  </span>
                </td>
                <td className={TD}>{r.customerName}</td>
                <td className={cn(TD, 'text-muted-foreground')}>{r.dueDate ? fmtDate(r.dueDate) : '—'}</td>
                <td className={cn(TD, 'text-right font-medium tabular-nums')}>{formatKes(r.balance)}</td>
                <td className={cn(TD, 'text-right')}>
                  <Button nativeButton={false} render={<Link href={payHref(r.id)} />} size="sm" variant="outline">
                    Record payment
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </DesktopTable>
    </>
  )
}
