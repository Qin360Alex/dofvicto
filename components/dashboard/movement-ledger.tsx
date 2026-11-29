import Link from 'next/link'
import { MOVEMENT_LABELS, type MovementType } from '@/lib/inventory-types'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { TableScroll } from '@/components/dashboard/table-scroll'

type MovementRow = {
  id: number
  productName: string
  type: string
  quantity: string
  note: string | null
  orderId: number | null
  orderNumber: string | null
  recorderName: string | null
  recordedBy: string
  expiryDate: Date | null
  createdAt: Date
}

export function MovementLedger({ movements }: { movements: MovementRow[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Movement ledger</CardTitle>
        <CardDescription>Immutable audit trail of all stock changes</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        {movements.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-muted-foreground">
            No movements recorded yet. Receive your first batch above.
          </p>
        ) : (
          <TableScroll>
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-y border-border bg-muted/30 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-2.5">When</th>
                  <th className="px-4 py-2.5">Product</th>
                  <th className="px-4 py-2.5">Type</th>
                  <th className="px-4 py-2.5">Qty</th>
                  <th className="px-4 py-2.5">By</th>
                  <th className="px-4 py-2.5">Order</th>
                  <th className="px-4 py-2.5">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {movements.map((m) => {
                  const qty = Number(m.quantity)
                  const label = MOVEMENT_LABELS[m.type as MovementType] ?? m.type
                  return (
                    <tr key={m.id} className="hover:bg-muted/15">
                      <td className="whitespace-nowrap px-4 py-2.5 text-xs text-muted-foreground">
                        {m.createdAt.toLocaleString('en-KE', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="px-4 py-2.5 font-medium">{m.productName}</td>
                      <td className="px-4 py-2.5">
                        <Badge variant="outline" className="text-[10px] font-normal">
                          {label}
                        </Badge>
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={cn(
                            'font-semibold tabular-nums',
                            qty > 0 ? 'text-accent' : 'text-destructive',
                          )}
                        >
                          {qty > 0 ? '+' : ''}
                          {qty.toLocaleString()}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground">
                        {m.recorderName ?? 'Staff'}
                      </td>
                      <td className="px-4 py-2.5 text-xs">
                        {m.orderId ? (
                          <Link
                            href={`/dashboard/orders/${m.orderId}`}
                            className="text-accent underline-offset-2 hover:underline"
                          >
                            {m.orderNumber ?? `Order #${m.orderId}`}
                          </Link>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="max-w-[180px] truncate px-4 py-2.5 text-xs text-muted-foreground">
                        {m.note ?? '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
      </TableScroll>
        )}
      </CardContent>
    </Card>
  )
}
