import Link from 'next/link'
import type { ArRow } from '@/lib/books'
import { formatKes } from '@/lib/format-money'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { TableScroll } from '@/components/dashboard/table-scroll'

export function ArTable({ rows }: { rows: ArRow[] }) {
  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-12 text-center text-sm text-muted-foreground">
        No outstanding receivables — great work.
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <TableScroll>
      <table className="w-full min-w-[720px] text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/40 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <th className="px-4 py-3">Invoice</th>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Due</th>
            <th className="px-4 py-3 text-right">Balance</th>
            <th className="px-4 py-3 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((r) => (
            <tr key={r.id} className="hover:bg-muted/20">
              <td className="px-4 py-3 font-medium">
                {r.invoiceNumber}
                {r.overdue && (
                  <Badge variant="outline" className="ml-2 border-destructive/30 text-destructive">
                    Overdue
                  </Badge>
                )}
              </td>
              <td className="px-4 py-3">{r.customerName}</td>
              <td className="px-4 py-3 text-muted-foreground">
                {r.dueDate
                  ? new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium' }).format(new Date(r.dueDate))
                  : '—'}
              </td>
              <td className="px-4 py-3 text-right tabular-nums font-medium">{formatKes(r.balance)}</td>
              <td className="px-4 py-3 text-right">
                <Button
                  nativeButton={false}
                  render={<Link href={`/dashboard/books/payments/new?type=invoice&id=${r.id}`} />}
                  size="sm"
                  variant="outline"
                >
                  Record payment
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </TableScroll>
    </div>
  )
}