'use client'

import Link from 'next/link'
import { useTransition } from 'react'
import { CalendarClock, MapPin, Truck, User } from 'lucide-react'
import { toast } from 'sonner'
import { updateDeliveryStatus } from '@/app/actions/deliveries'
import type { DeliveryRow, DeliveryStatus } from '@/lib/delivery-types'
import {
  DELIVERY_ACTION_LABELS,
  DELIVERY_CONFIRM_STATUSES,
  DELIVERY_STATUS_LABELS,
  DELIVERY_STATUS_TONE,
  getAllowedDeliveryTransitions,
} from '@/lib/delivery-types'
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

function formatWhen(d: Date | string | null) {
  if (!d) return null
  return new Date(d).toLocaleString('en-KE', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

export function DeliveriesTable({
  deliveries,
  role,
  showOrderLinks = true,
}: {
  deliveries: DeliveryRow[]
  role: string
  showOrderLinks?: boolean
}) {
  const [pending, startTransition] = useTransition()
  const isDriver = role === 'delivery'

  function handleStatus(d: DeliveryRow, status: DeliveryStatus) {
    if (
      DELIVERY_CONFIRM_STATUSES.includes(status) &&
      !window.confirm(`${DELIVERY_ACTION_LABELS[status]} for ${d.deliveryNumber}?`)
    ) {
      return
    }
    startTransition(async () => {
      const result = await updateDeliveryStatus(d.id, status)
      if (result.success) toast.success(result.message)
      else toast.error(result.message)
    })
  }

  if (deliveries.length === 0) {
    return (
      <EmptyState
        icon={Truck}
        title={isDriver ? 'No runs assigned to you' : 'No deliveries scheduled'}
        description={
          isDriver ? 'New runs appear here as soon as dispatch assigns them to you.' : 'Schedule a run from an order detail page.'
        }
        action={
          !isDriver ? (
            <Button nativeButton={false} render={<Link href="/dashboard/orders" />} variant="outline">
              View orders
            </Button>
          ) : undefined
        }
      />
    )
  }

  function quickActions(d: DeliveryRow, compact = false) {
    const next = getAllowedDeliveryTransitions(d.status, role)
    if (next.length === 0) return null
    // Drivers get clear forward buttons; admins get a compact selector.
    if (isDriver) {
      return (
        <div className="flex flex-wrap gap-2">
          {next.map((s) =>
            s === 'delivered' && !d.proofImageUrl && !d.proofNotes ? (
              <Button
                key={s}
                size="sm"
                nativeButton={false}
                render={<Link href={`/dashboard/deliveries/${d.id}#proof`} />}
                className={cn(!compact && 'flex-1')}
              >
                Add proof & deliver
              </Button>
            ) : (
            <Button
              key={s}
              size="sm"
              variant={s === 'failed' ? 'outline' : 'default'}
              disabled={pending}
              onClick={() => handleStatus(d, s)}
              className={cn(!compact && 'flex-1')}
            >
              {DELIVERY_ACTION_LABELS[s]}
            </Button>
            ),
          )}
        </div>
      )
    }
    return (
      <select
        className={cn(
          'h-8 rounded-lg border border-input bg-background px-2 text-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
          !compact && 'w-full text-sm',
        )}
        defaultValue=""
        aria-label={`Set status for ${d.deliveryNumber}`}
        onChange={(e) => {
          const v = e.target.value as DeliveryStatus
          e.target.value = ''
          if (v) handleStatus(d, v)
        }}
        disabled={pending}
      >
        <option value="">Set status…</option>
        {next.map((s) => (
          <option key={s} value={s}>
            {DELIVERY_STATUS_LABELS[s]}
          </option>
        ))}
      </select>
    )
  }

  return (
    <>
      <MobileList label="Delivery runs" className={cn(pending && 'opacity-70')}>
        {deliveries.map((d) => (
          <MobileListItem
            key={d.id}
            href={`/dashboard/deliveries/${d.id}`}
            title={d.customerName}
            subtitle={`${d.deliveryNumber} · ${d.orderNumber}`}
            badge={<StatusBadge tone={DELIVERY_STATUS_TONE[d.status]}>{DELIVERY_STATUS_LABELS[d.status]}</StatusBadge>}
            meta={
              <>
                {d.scheduledDate && (
                  <span className="inline-flex items-center gap-1">
                    <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                    {formatWhen(d.scheduledDate)}
                  </span>
                )}
                {!isDriver && (
                  <span className="inline-flex items-center gap-1">
                    <User className="h-3.5 w-3.5" aria-hidden="true" />
                    {d.assignedToName ?? 'Unassigned'}
                  </span>
                )}
                {d.deliveryAddress && (
                  <span className="inline-flex min-w-0 items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{d.deliveryAddress}</span>
                  </span>
                )}
              </>
            }
            extra={quickActions(d) ?? undefined}
          />
        ))}
      </MobileList>

      <DesktopTable pending={pending}>
        <table className="w-full min-w-180 text-sm">
          <thead>
            <tr className={THEAD_ROW}>
              <th className={TH}>Run</th>
              <th className={TH}>Customer</th>
              <th className={TH}>Scheduled</th>
              {!isDriver && <th className={TH}>Driver</th>}
              <th className={TH}>Status</th>
              <th className={TH}>Next step</th>
              <th className={cn(TH, 'text-right')}>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className={TBODY}>
            {deliveries.map((d) => (
              <tr key={d.id} className={TR}>
                <td className={TD}>
                  <Link href={`/dashboard/deliveries/${d.id}`} className="font-medium hover:text-primary hover:underline">
                    {d.deliveryNumber}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    {showOrderLinks ? (
                      <Link href={`/dashboard/orders/${d.orderId}`} className="hover:underline">
                        {d.orderNumber}
                      </Link>
                    ) : (
                      d.orderNumber
                    )}
                  </p>
                </td>
                <td className={TD}>{d.customerName}</td>
                <td className={cn(TD, 'whitespace-nowrap text-muted-foreground')}>{formatWhen(d.scheduledDate) ?? '—'}</td>
                {!isDriver && <td className={cn(TD, 'text-muted-foreground')}>{d.assignedToName ?? 'Unassigned'}</td>}
                <td className={TD}>
                  <StatusBadge tone={DELIVERY_STATUS_TONE[d.status]}>{DELIVERY_STATUS_LABELS[d.status]}</StatusBadge>
                </td>
                <td className={TD}>{quickActions(d, true) ?? <span className="text-xs text-muted-foreground">—</span>}</td>
                <td className={cn(TD, 'text-right')}>
                  <Button nativeButton={false} render={<Link href={`/dashboard/deliveries/${d.id}`} />} size="sm" variant="ghost">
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
