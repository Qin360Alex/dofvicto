'use client'

import Link from 'next/link'
import { useTransition } from 'react'
import { Truck } from 'lucide-react'
import { toast } from 'sonner'
import { updateDeliveryStatus } from '@/app/actions/deliveries'
import type { DeliveryRow, DeliveryStatus } from '@/lib/delivery-types'
import { DELIVERY_STATUSES, DELIVERY_STATUS_COLORS, DELIVERY_STATUS_LABELS } from '@/lib/delivery-types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { TableScroll } from '@/components/dashboard/table-scroll'

export function DeliveriesTable({
  deliveries,
  canUpdateStatus = true,
}: {
  deliveries: DeliveryRow[]
  canUpdateStatus?: boolean
}) {
  const [pending, startTransition] = useTransition()

  function handleStatus(deliveryId: number, status: DeliveryStatus) {
    startTransition(async () => {
      const result = await updateDeliveryStatus(deliveryId, status)
      if (result.success) toast.success(result.message)
      else toast.error(result.message)
    })
  }

  if (deliveries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-16 text-center">
        <Truck className="mb-3 h-10 w-10 text-muted-foreground/50" aria-hidden="true" />
        <p className="font-medium">No deliveries scheduled</p>
        <p className="mt-1 text-sm text-muted-foreground">Schedule a run from an order detail page.</p>
        <Button nativeButton={false} render={<Link href="/dashboard/orders" />} className="mt-4" variant="outline">
          View orders
        </Button>
      </div>
    )
  }

  return (
    <div className={cn('overflow-hidden rounded-2xl border border-border bg-card shadow-sm', pending && 'opacity-70')}>
      <TableScroll>
        <table className="w-full min-w-[880px] text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-3">Delivery #</th>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Driver</th>
              <th className="px-4 py-3">Status</th>
              {canUpdateStatus && <th className="px-4 py-3">Quick update</th>}
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {deliveries.map((d) => (
              <tr key={d.id} className="hover:bg-muted/20">
                <td className="px-4 py-3 font-medium">{d.deliveryNumber}</td>
                <td className="px-4 py-3">{d.orderNumber}</td>
                <td className="px-4 py-3">{d.customerName}</td>
                <td className="px-4 py-3 text-muted-foreground">{d.assignedToName ?? 'Unassigned'}</td>
                <td className="px-4 py-3">
                  <Badge variant="outline" className={cn('font-normal', DELIVERY_STATUS_COLORS[d.status])}>
                    {DELIVERY_STATUS_LABELS[d.status]}
                  </Badge>
                </td>
                {canUpdateStatus && (
                  <td className="px-4 py-3">
                    <select
                      className="h-9 rounded-lg border border-border bg-background px-2 text-xs"
                      defaultValue=""
                      onChange={(e) => {
                        const v = e.target.value as DeliveryStatus
                        if (v) handleStatus(d.id, v)
                        e.target.value = ''
                      }}
                      disabled={pending || d.status === 'delivered' || d.status === 'cancelled'}
                    >
                      <option value="">Set status…</option>
                      {DELIVERY_STATUSES.filter((s) => s !== d.status).map((s) => (
                        <option key={s} value={s}>
                          {DELIVERY_STATUS_LABELS[s]}
                        </option>
                      ))}
                    </select>
                  </td>
                )}
                <td className="px-4 py-3 text-right">
                  <Button nativeButton={false} render={<Link href={`/dashboard/deliveries/${d.id}`} />} size="sm" variant="ghost">
                    Open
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