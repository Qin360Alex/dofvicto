import Link from 'next/link'
import { CheckCircle2 } from 'lucide-react'
import type { ApRow } from '@/lib/books'
import { formatKes } from '@/lib/format-money'
import { Button } from '@/components/ui/button'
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
const payHref = (id: number) => `/dashboard/books/payments/new?type=po&id=${id}`

export function ApTable({ rows }: { rows: ApRow[] }) {
  if (rows.length === 0) {
    return <EmptyState icon={CheckCircle2} title="No supplier balances" description="All received purchase orders are paid." />
  }

  return (
    <>
      <MobileList label="Payables">
        {rows.map((r) => (
          <MobileListItem
            key={r.id}
            href={`/dashboard/procurement/${r.id}`}
            title={r.supplierName}
            subtitle={r.poNumber}
            value={formatKes(r.balance)}
            meta={<span>{r.receivedAt ? `Received ${fmtDate(r.receivedAt)}` : 'Not yet received'}</span>}
            extra={
              <Button nativeButton={false} render={<Link href={payHref(r.id)} />} size="sm" variant="outline" className="w-full">
                Pay supplier
              </Button>
            }
          />
        ))}
      </MobileList>

      <DesktopTable>
        <table className="w-full min-w-160 text-sm">
          <thead>
            <tr className={THEAD_ROW}>
              <th className={TH}>PO</th>
              <th className={TH}>Supplier</th>
              <th className={TH}>Received</th>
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
                  <Link href={`/dashboard/procurement/${r.id}`} className="hover:text-primary hover:underline">
                    {r.poNumber}
                  </Link>
                </td>
                <td className={TD}>{r.supplierName}</td>
                <td className={cn(TD, 'text-muted-foreground')}>{r.receivedAt ? fmtDate(r.receivedAt) : '—'}</td>
                <td className={cn(TD, 'text-right font-medium tabular-nums')}>{formatKes(r.balance)}</td>
                <td className={cn(TD, 'text-right')}>
                  <Button nativeButton={false} render={<Link href={payHref(r.id)} />} size="sm" variant="outline">
                    Pay supplier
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
