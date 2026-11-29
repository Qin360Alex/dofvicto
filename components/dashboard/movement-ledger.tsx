import Link from 'next/link'
import { MOVEMENT_LABELS, type MovementType } from '@/lib/inventory-types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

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

const fmtWhen = (d: Date) =>
  d.toLocaleString('en-KE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

function Qty({ qty }: { qty: number }) {
  return (
    <span className={cn('font-semibold tabular-nums', qty > 0 ? 'text-emerald-700' : 'text-red-700')}>
      {qty > 0 ? '+' : ''}
      {qty.toLocaleString()}
    </span>
  )
}

function TypeChip({ label }: { label: string }) {
  return (
    <span className="inline-flex h-5 items-center rounded-full border border-border bg-muted/60 px-2 text-[11px] font-medium text-muted-foreground">
      {label}
    </span>
  )
}

export function MovementLedger({ movements }: { movements: MovementRow[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Movement ledger</CardTitle>
        <CardDescription>Audit trail of every stock change · latest {movements.length}</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        {movements.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-muted-foreground">
            No movements recorded yet. Receive your first batch above.
          </p>
        ) : (
          <>
            <ul className="divide-y divide-border border-t border-border md:hidden">
              {movements.map((m) => {
                const qty = Number(m.quantity)
                const label = MOVEMENT_LABELS[m.type as MovementType] ?? m.type
                return (
                  <li key={m.id} className="flex items-start justify-between gap-3 px-4 py-3">
                    <div className="min-w-0 space-y-1">
                      <p className="truncate text-sm font-medium">{m.productName}</p>
                      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                        <TypeChip label={label} />
                        <span>{fmtWhen(m.createdAt)}</span>
                        <span>· {m.recorderName ?? 'Staff'}</span>
                        {m.orderId && (
                          <Link href={`/dashboard/orders/${m.orderId}`} className="font-medium text-leaf hover:underline">
                            {m.orderNumber ?? `Order #${m.orderId}`}
                          </Link>
                        )}
                      </p>
                      {m.note && <p className="line-clamp-2 text-xs text-muted-foreground">{m.note}</p>}
                    </div>
                    <Qty qty={qty} />
                  </li>
                )
              })}
            </ul>

            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-160 text-sm">
                <thead>
                  <tr className="border-y border-border bg-muted/30 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <th className="px-4 py-2.5">When</th>
                    <th className="px-4 py-2.5">Product</th>
                    <th className="px-4 py-2.5">Type</th>
                    <th className="px-4 py-2.5 text-right">Qty</th>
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
                        <td className="whitespace-nowrap px-4 py-2.5 text-xs text-muted-foreground">{fmtWhen(m.createdAt)}</td>
                        <td className="px-4 py-2.5 font-medium">{m.productName}</td>
                        <td className="px-4 py-2.5">
                          <TypeChip label={label} />
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <Qty qty={qty} />
                        </td>
                        <td className="px-4 py-2.5 text-muted-foreground">{m.recorderName ?? 'Staff'}</td>
                        <td className="px-4 py-2.5 text-xs">
                          {m.orderId ? (
                            <Link href={`/dashboard/orders/${m.orderId}`} className="font-medium text-leaf underline-offset-2 hover:underline">
                              {m.orderNumber ?? `Order #${m.orderId}`}
                            </Link>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="max-w-45 truncate px-4 py-2.5 text-xs text-muted-foreground" title={m.note ?? undefined}>
                          {m.note ?? '—'}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
