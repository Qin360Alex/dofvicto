import Link from 'next/link'
import type { ApRow } from '@/lib/books'
import { formatKes } from '@/lib/format-money'
import { Button } from '@/components/ui/button'
import { TableScroll } from '@/components/dashboard/table-scroll'

export function ApTable({ rows }: { rows: ApRow[] }) {
  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-12 text-center text-sm text-muted-foreground">
        No supplier balances — all received POs are paid.
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <TableScroll>
      <table className="w-full min-w-[720px] text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/40 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <th className="px-4 py-3">PO</th>
            <th className="px-4 py-3">Supplier</th>
            <th className="px-4 py-3">Received</th>
            <th className="px-4 py-3 text-right">Balance</th>
            <th className="px-4 py-3 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((r) => (
            <tr key={r.id} className="hover:bg-muted/20">
              <td className="px-4 py-3 font-medium">{r.poNumber}</td>
              <td className="px-4 py-3">{r.supplierName}</td>
              <td className="px-4 py-3 text-muted-foreground">
                {r.receivedAt
                  ? new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium' }).format(new Date(r.receivedAt))
                  : '—'}
              </td>
              <td className="px-4 py-3 text-right tabular-nums font-medium">{formatKes(r.balance)}</td>
              <td className="px-4 py-3 text-right">
                <Button
                  nativeButton={false}
                  render={<Link href={`/dashboard/books/payments/new?type=po&id=${r.id}`} />}
                  size="sm"
                  variant="outline"
                >
                  Pay supplier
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