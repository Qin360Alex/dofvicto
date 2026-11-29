import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { requireStaffSession } from '@/lib/rbac'
import { getDeliveryById, getDeliveryDrivers } from '@/lib/deliveries'
import { DeliveryDetailActions } from '@/components/dashboard/delivery-detail-actions'
import { DELIVERY_STATUS_COLORS, DELIVERY_STATUS_LABELS } from '@/lib/delivery-types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { getTraceForDelivery } from '@/lib/ops-trace'
import { OpsTracePanel } from '@/components/dashboard/ops-trace-panel'
import type { Role } from '@/lib/roles'

type Props = { params: Promise<{ id: string }> }

export default async function DeliveryDetailPage({ params }: Props) {
  const session = await requireStaffSession()
  const role = session.user.role as Role
  if (role !== 'super_admin' && role !== 'delivery' && role !== 'sales') notFound()

  const { id } = await params
  const deliveryId = Number(id)
  if (!Number.isFinite(deliveryId)) notFound()

  const [delivery, trace] = await Promise.all([
    getDeliveryById(deliveryId),
    getTraceForDelivery(deliveryId),
  ])
  if (!delivery || !trace) notFound()

  if (role === 'delivery' && delivery.assignedTo !== session.user.id) {
    notFound()
  }

  const drivers = role === 'super_admin' ? await getDeliveryDrivers() : []

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button
        nativeButton={false}
        render={<Link href="/dashboard/deliveries" />}
        variant="ghost"
        size="sm"
        className="-ml-2 w-fit"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to deliveries
      </Button>

      <div>
        <Badge variant="outline" className={cn('mb-2 font-normal', DELIVERY_STATUS_COLORS[delivery.status])}>
          {DELIVERY_STATUS_LABELS[delivery.status]}
        </Badge>
        <h2 className="font-heading text-2xl font-semibold sm:text-3xl">{delivery.deliveryNumber}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Order{' '}
          <Link href={`/dashboard/orders/${delivery.orderId}`} className="text-accent underline-offset-2 hover:underline">
            {delivery.orderNumber}
          </Link>{' '}
          · {delivery.customerName}
        </p>
      </div>

      <OpsTracePanel trace={trace} />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Drop-off</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          {delivery.deliveryAddress && <p>{delivery.deliveryAddress}</p>}
          {delivery.recipientPhone && <p>Phone: {delivery.recipientPhone}</p>}
          {delivery.scheduledDate && (
            <p>
              Scheduled:{' '}
              {new Date(delivery.scheduledDate).toLocaleString('en-KE', {
                dateStyle: 'full',
                timeStyle: 'short',
              })}
            </p>
          )}
          {delivery.proofImageUrl && (
            <p>
              <a href={delivery.proofImageUrl} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                View POD photo
              </a>
            </p>
          )}
        </CardContent>
      </Card>

      <DeliveryDetailActions delivery={delivery} drivers={drivers} role={role} />
    </div>
  )
}