import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CalendarClock, FileText, MapPin, Navigation, Phone, Printer, User } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getDeliveryById, getDeliveryDrivers } from '@/lib/deliveries'
import { DeliveryDetailActions } from '@/components/dashboard/delivery-detail-actions'
import { DELIVERY_STATUS_LABELS, DELIVERY_STATUS_TONE } from '@/lib/delivery-types'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DetailHeader, mapsHref, telHref } from '@/components/dashboard/detail-header'
import { Button } from '@/components/ui/button'
import { getTraceForDelivery } from '@/lib/ops-trace'
import { OpsTracePanel } from '@/components/dashboard/ops-trace-panel'

type Props = { params: Promise<{ id: string }> }

export default async function DeliveryDetailPage({ params }: Props) {
  const session = await requireRole(['super_admin', 'sales', 'delivery'])
  const role = session.role

  const { id } = await params
  const deliveryId = Number(id)
  if (!Number.isFinite(deliveryId)) notFound()

  const [delivery, trace] = await Promise.all([getDeliveryById(deliveryId), getTraceForDelivery(deliveryId)])
  if (!delivery || !trace) notFound()

  if (role === 'delivery' && delivery.assignedTo !== session.user.id) notFound()

  const drivers = role === 'super_admin' ? await getDeliveryDrivers() : []

  return (
    <div className="mx-auto max-w-3xl space-y-5 sm:space-y-6">
      <DetailHeader
        backHref="/dashboard/deliveries"
        backLabel="Back to deliveries"
        badge={<StatusBadge tone={DELIVERY_STATUS_TONE[delivery.status]}>{DELIVERY_STATUS_LABELS[delivery.status]}</StatusBadge>}
        title={delivery.customerName}
        actions={
          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto" data-guide="delivery-note">
            <Button
              nativeButton={false}
              render={<a href={`/api/deliveries/${delivery.id}/note`} />}
              variant="outline"
              className="h-10 sm:h-8"
            >
              <FileText aria-hidden="true" />
              Delivery note
            </Button>
            <Button
              nativeButton={false}
              render={<a href={`/api/deliveries/${delivery.id}/note?inline=1`} target="_blank" rel="noreferrer" />}
              variant="outline"
              className="h-10 sm:h-8"
            >
              <Printer aria-hidden="true" />
              Print
            </Button>
          </div>
        }
      >
        <p>
          {delivery.deliveryNumber} · Order{' '}
          <Link href={`/dashboard/orders/${delivery.orderId}`} className="font-medium text-leaf underline-offset-2 hover:underline">
            {delivery.orderNumber}
          </Link>
        </p>
        <p className="text-xs">Print the delivery note and get it signed &amp; stamped at drop-off — the buyer needs it to pay.</p>
        {role !== 'delivery' && (
          <p className="inline-flex items-center gap-1.5">
            <User className="h-3.5 w-3.5" aria-hidden="true" />
            {delivery.assignedToName ?? 'No driver assigned'}
          </p>
        )}
      </DetailHeader>

      <section className="space-y-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5" aria-labelledby="dropoff-heading">
        <h3 id="dropoff-heading" className="text-sm font-semibold">
          Drop-off
        </h3>
        <dl className="space-y-3 text-sm">
          <div className="flex gap-3">
            <dt className="sr-only">Address</dt>
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <dd className="text-foreground">{delivery.deliveryAddress || <span className="text-muted-foreground">No address on file</span>}</dd>
          </div>
          {delivery.recipientPhone && (
            <div className="flex gap-3">
              <dt className="sr-only">Recipient phone</dt>
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <dd>
                <a href={telHref(delivery.recipientPhone)} className="font-medium text-foreground underline-offset-2 hover:underline">
                  {delivery.recipientPhone}
                </a>
              </dd>
            </div>
          )}
          {delivery.scheduledDate && (
            <div className="flex gap-3">
              <dt className="sr-only">Scheduled</dt>
              <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <dd className="text-foreground">
                {new Date(delivery.scheduledDate).toLocaleString('en-KE', { dateStyle: 'full', timeStyle: 'short' })}
              </dd>
            </div>
          )}
        </dl>
        {(delivery.deliveryAddress || delivery.recipientPhone) && (
          <div className="grid grid-cols-2 gap-2 sm:flex">
            {delivery.deliveryAddress && (
              <Button
                nativeButton={false}
                render={<a href={mapsHref(delivery.deliveryAddress)} target="_blank" rel="noreferrer" />}
                variant="outline"
              >
                <Navigation aria-hidden="true" />
                Directions
              </Button>
            )}
            {delivery.recipientPhone && (
              <Button nativeButton={false} render={<a href={telHref(delivery.recipientPhone)} />} variant="outline">
                <Phone aria-hidden="true" />
                Call
              </Button>
            )}
          </div>
        )}
      </section>

      <DeliveryDetailActions delivery={delivery} drivers={drivers} role={role} />

      <OpsTracePanel trace={trace} role={role} />
    </div>
  )
}
