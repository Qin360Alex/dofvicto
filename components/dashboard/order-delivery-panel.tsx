'use client'

import Link from 'next/link'
import { useTransition } from 'react'
import { Loader2, Truck } from 'lucide-react'
import { toast } from 'sonner'
import { createDeliveryForOrder } from '@/app/actions/deliveries'
import type { DeliveryRow } from '@/lib/delivery-types'
import { DELIVERY_STATUS_LABELS, DELIVERY_STATUS_TONE } from '@/lib/delivery-types'
import type { DriverOption } from '@/lib/deliveries'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SELECT_CLASS } from '@/components/dashboard/form-styles'

export function OrderDeliveryPanel({
  orderId,
  orderStatus,
  delivery,
  drivers,
  canSchedule,
  canOpenDelivery = true,
}: {
  orderId: number
  orderStatus: string
  delivery: DeliveryRow | null
  drivers: DriverOption[]
  canSchedule: boolean
  canOpenDelivery?: boolean
}) {
  const [pending, startTransition] = useTransition()

  function schedule(formData: FormData) {
    startTransition(async () => {
      const scheduledDate = String(formData.get('scheduledDate') ?? '').trim() || null
      const assignedTo = String(formData.get('assignedTo') ?? '').trim() || null
      const result = await createDeliveryForOrder(orderId, scheduledDate, assignedTo)
      if (result.success) toast.success(result.message)
      else toast.error(result.message)
    })
  }

  const blocked = orderStatus === 'draft' || orderStatus === 'cancelled'

  return (
    <div data-guide="order-delivery" className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
        <Truck className="h-4 w-4 text-leaf" aria-hidden="true" />
        Delivery
      </div>

      {delivery ? (
        <div className="space-y-2 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium">{delivery.deliveryNumber}</span>
            <StatusBadge tone={DELIVERY_STATUS_TONE[delivery.status]}>
              {DELIVERY_STATUS_LABELS[delivery.status]}
            </StatusBadge>
          </div>
          {delivery.assignedToName && (
            <p className="text-muted-foreground">Driver: {delivery.assignedToName}</p>
          )}
          {delivery.scheduledDate && (
            <p className="text-muted-foreground">
              Scheduled:{' '}
              {new Date(delivery.scheduledDate).toLocaleString('en-KE', {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {canOpenDelivery && (
              <Button
                nativeButton={false}
                render={<Link href={`/dashboard/deliveries/${delivery.id}`} />}
                size="sm"
                variant="outline"
              >
                Open delivery run
              </Button>
            )}
            <Button nativeButton={false} render={<a href={`/api/deliveries/${delivery.id}/note`} />} size="sm" variant="outline">
              Delivery note PDF
            </Button>
          </div>
        </div>
      ) : canSchedule ? (
        <form action={schedule} className="space-y-3">
          {blocked ? (
            <p className="text-sm text-muted-foreground">Confirm the order before scheduling delivery.</p>
          ) : (
            <>
              <div className="space-y-1">
                <Label htmlFor="scheduledDate">When</Label>
                <Input id="scheduledDate" name="scheduledDate" type="datetime-local" />
              </div>
              <div className="space-y-1">
                <Label htmlFor="assignedTo">Driver (optional)</Label>
                <select
                  id="assignedTo"
                  name="assignedTo"
                  className={SELECT_CLASS}
                  defaultValue=""
                >
                  <option value="">Assign later</option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <Button type="submit" size="sm" disabled={pending || blocked}>
                {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Truck className="h-4 w-4" />}
                Schedule delivery
              </Button>
            </>
          )}
        </form>
      ) : (
        <p className="text-sm text-muted-foreground">No delivery scheduled for this order yet.</p>
      )}
    </div>
  )
}