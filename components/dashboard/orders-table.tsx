'use client'

import Link from 'next/link'
import { useTransition } from 'react'
import { ShoppingCart } from 'lucide-react'
import { toast } from 'sonner'
import { updateOrderStatus } from '@/app/actions/orders'
import type { OrderRow, OrderStatus } from '@/lib/order-types'
import { ORDER_STATUSES, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '@/lib/order-types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { TableScroll } from '@/components/dashboard/table-scroll'

function formatKes(v: string) {
  return `KES ${parseFloat(v).toLocaleString('en-KE', { minimumFractionDigits: 2 })}`
}

export function OrdersTable({
  orders,
  canUpdateStatus = true,
  variant = 'dashboard',
}: {
  orders: OrderRow[]
  canUpdateStatus?: boolean
  variant?: 'dashboard' | 'portal'
}) {
  const [pending, startTransition] = useTransition()

  function handleStatus(orderId: number, status: OrderStatus) {
    startTransition(async () => {
      const result = await updateOrderStatus(orderId, status)
      if (result.success) toast.success(result.message)
      else toast.error(result.message)
    })
  }

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-16 text-center">
        <ShoppingCart className="mb-3 h-10 w-10 text-muted-foreground/50" aria-hidden="true" />
        <p className="font-medium">No orders yet</p>
        {canUpdateStatus ? (
          <Button nativeButton={false} render={<Link href="/dashboard/orders/new" />} className="mt-4">
            Create order
          </Button>
        ) : (
          <Button nativeButton={false} render={<Link href="/portal/orders/new" />} className="mt-4">
            Place order
          </Button>
        )}
      </div>
    )
  }

  return (
    <div className={cn('overflow-hidden rounded-2xl border border-border bg-card shadow-sm', pending && 'opacity-70')}>
      <TableScroll>
        <table className="w-full min-w-[800px] text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-3">Order #</th>
              {variant === 'dashboard' && <th className="px-4 py-3">Customer</th>}
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              {canUpdateStatus && <th className="px-4 py-3">Update</th>}
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-muted/20">
                <td className="px-4 py-3 font-medium">{order.orderNumber}</td>
                {variant === 'dashboard' && <td className="px-4 py-3">{order.customerName}</td>}
                <td className="px-4 py-3 tabular-nums">{formatKes(order.total)}</td>
                <td className="px-4 py-3">
                  <Badge variant="outline" className={cn('font-normal', ORDER_STATUS_COLORS[order.status])}>
                    {ORDER_STATUS_LABELS[order.status]}
                  </Badge>
                </td>
                {canUpdateStatus && (
                  <td className="px-4 py-3">
                    <select
                      value={order.status}
                      onChange={(e) => handleStatus(order.id, e.target.value as OrderStatus)}
                      disabled={pending}
                      className="h-8 rounded-lg border border-input bg-background px-2 text-xs"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {ORDER_STATUS_LABELS[s]}
                        </option>
                      ))}
                    </select>
                  </td>
                )}
                <td className="px-4 py-3 text-right">
                  <Button
                    nativeButton={false}
                    render={<Link href={canUpdateStatus ? `/dashboard/orders/${order.id}` : `/portal/orders/${order.id}`} />}
                    variant="ghost"
                    size="sm"
                  >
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
