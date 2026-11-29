'use client'

import Link from 'next/link'
import { useTransition } from 'react'
import { ShoppingCart } from 'lucide-react'
import { toast } from 'sonner'
import { updateOrderStatus } from '@/app/actions/orders'
import type { OrderRow, OrderStatus } from '@/lib/order-types'
import { ORDER_STATUSES, ORDER_STATUS_LABELS, ORDER_STATUS_TONE } from '@/lib/order-types'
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

function formatKes(v: string) {
  return `KES ${parseFloat(v).toLocaleString('en-KE', { minimumFractionDigits: 2 })}`
}

function formatDate(d: Date) {
  return new Intl.DateTimeFormat('en-KE', { day: 'numeric', month: 'short' }).format(new Date(d))
}

export function OrdersTable({
  orders,
  canUpdateStatus = true,
  canCreate = canUpdateStatus,
  variant = 'dashboard',
  emptyTitle,
  emptyDescription,
}: {
  orders: OrderRow[]
  canUpdateStatus?: boolean
  canCreate?: boolean
  variant?: 'dashboard' | 'portal'
  emptyTitle?: string
  emptyDescription?: string
}) {
  const [pending, startTransition] = useTransition()
  const detailHref = (id: number) => (variant === 'portal' ? `/portal/orders/${id}` : `/dashboard/orders/${id}`)

  function handleStatus(orderId: number, status: OrderStatus) {
    startTransition(async () => {
      const result = await updateOrderStatus(orderId, status)
      if (result.success) toast.success(result.message)
      else toast.error(result.message)
    })
  }

  if (orders.length === 0) {
    const createHref = variant === 'portal' ? '/portal/orders/new' : '/dashboard/orders/new'
    return (
      <EmptyState
        icon={ShoppingCart}
        title={emptyTitle ?? 'No orders yet'}
        description={emptyDescription}
        action={
          canCreate || variant === 'portal' ? (
            <Button nativeButton={false} render={<Link href={createHref} />}>
              {variant === 'portal' ? 'Place order' : 'Create order'}
            </Button>
          ) : undefined
        }
      />
    )
  }

  function renderStatusSelect(order: OrderRow, className?: string) {
    return (
      <select
        value={order.status}
        onChange={(e) => handleStatus(order.id, e.target.value as OrderStatus)}
        disabled={pending}
        aria-label={`Change status of ${order.orderNumber}`}
        className={cn('h-8 rounded-lg border border-input bg-background px-2 text-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50', className)}
      >
        {ORDER_STATUSES.map((s) => (
          <option key={s} value={s}>
            {ORDER_STATUS_LABELS[s]}
          </option>
        ))}
      </select>
    )
  }

  return (
    <>
      <MobileList label="Orders" className={cn(pending && 'opacity-70')}>
        {orders.map((order) => (
          <MobileListItem
            key={order.id}
            href={detailHref(order.id)}
            title={order.orderNumber}
            subtitle={variant === 'dashboard' ? order.customerName : formatDate(order.createdAt)}
            value={formatKes(order.total)}
            badge={<StatusBadge tone={ORDER_STATUS_TONE[order.status]}>{ORDER_STATUS_LABELS[order.status]}</StatusBadge>}
            meta={variant === 'dashboard' ? <span>{formatDate(order.createdAt)}</span> : undefined}
            extra={canUpdateStatus ? renderStatusSelect(order, 'w-full text-sm') : undefined}
          />
        ))}
      </MobileList>

      <DesktopTable pending={pending}>
        <table className="w-full min-w-160 text-sm">
          <thead>
            <tr className={THEAD_ROW}>
              <th className={TH}>Order #</th>
              {variant === 'dashboard' && <th className={TH}>Customer</th>}
              <th className={TH}>Date</th>
              <th className={cn(TH, 'text-right')}>Total</th>
              <th className={TH}>Status</th>
              {canUpdateStatus && <th className={TH}>Update</th>}
              <th className={cn(TH, 'text-right')}>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className={TBODY}>
            {orders.map((order) => (
              <tr key={order.id} className={TR}>
                <td className={cn(TD, 'font-medium')}>
                  <Link href={detailHref(order.id)} className="hover:text-primary hover:underline">
                    {order.orderNumber}
                  </Link>
                </td>
                {variant === 'dashboard' && <td className={TD}>{order.customerName}</td>}
                <td className={cn(TD, 'text-muted-foreground')}>{formatDate(order.createdAt)}</td>
                <td className={cn(TD, 'text-right tabular-nums')}>{formatKes(order.total)}</td>
                <td className={TD}>
                  <StatusBadge tone={ORDER_STATUS_TONE[order.status]}>{ORDER_STATUS_LABELS[order.status]}</StatusBadge>
                </td>
                {canUpdateStatus && (
                  <td className={TD}>
                    {renderStatusSelect(order)}
                  </td>
                )}
                <td className={cn(TD, 'text-right')}>
                  <Button nativeButton={false} render={<Link href={detailHref(order.id)} />} variant="ghost" size="sm">
                    Open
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
