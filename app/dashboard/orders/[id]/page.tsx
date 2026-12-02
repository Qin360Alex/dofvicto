import Link from 'next/link'
import { notFound } from 'next/navigation'
import { MapPin } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getOrderById, isOrderAssignedToDriver } from '@/lib/orders'
import { getDeliveryByOrderId, getDeliveryDrivers } from '@/lib/deliveries'
import { getInvoiceByOrderId } from '@/lib/invoices'
import { ORDER_DETAIL_ROLES, canOpenTrail } from '@/lib/dashboard-access'
import { OrderDeliveryPanel } from '@/components/dashboard/order-delivery-panel'
import { OrderFulfillmentPanel } from '@/components/dashboard/order-fulfillment-panel'
import { ORDER_STATUS_LABELS, ORDER_STATUS_TONE } from '@/lib/order-types'
import { DocumentLineItems } from '@/components/dashboard/document-line-items'
import { OrderActions } from '@/components/dashboard/order-actions'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DetailHeader, mapsHref } from '@/components/dashboard/detail-header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getTraceForOrder } from '@/lib/ops-trace'
import { OpsTracePanel } from '@/components/dashboard/ops-trace-panel'
import { OrderTimeline } from '@/components/portal/order-timeline'
import type { OrderStatus } from '@/lib/order-types'

type Props = { params: Promise<{ id: string }> }

export default async function OrderDetailPage({ params }: Props) {
  const session = await requireRole(ORDER_DETAIL_ROLES)
  const role = session.role

  const { id } = await params
  const orderId = Number(id)
  if (!Number.isFinite(orderId)) notFound()

  const order = await getOrderById(orderId)
  if (!order) notFound()

  // Drivers only see orders on their own runs.
  if (role === 'delivery' && !(await isOrderAssignedToDriver(orderId, session.user.id))) notFound()

  const isSales = role === 'super_admin' || role === 'sales'
  const [invoice, delivery, drivers, trace] = await Promise.all([
    isSales ? getInvoiceByOrderId(orderId) : Promise.resolve(null),
    getDeliveryByOrderId(orderId),
    isSales ? getDeliveryDrivers() : Promise.resolve([]),
    getTraceForOrder(orderId),
  ])
  const canConfirmStock = role === 'super_admin' || role === 'inventory' || role === 'sales'

  const back =
    role === 'inventory'
      ? { href: '/dashboard/inventory', label: 'Back to inventory' }
      : { href: '/dashboard/orders', label: 'Back to orders' }

  return (
    <div className="mx-auto max-w-4xl space-y-5 sm:space-y-6">
      <DetailHeader
        backHref={back.href}
        backLabel={back.label}
        badge={<StatusBadge tone={ORDER_STATUS_TONE[order.status]}>{ORDER_STATUS_LABELS[order.status]}</StatusBadge>}
        title={order.orderNumber}
        actions={isSales ? <OrderActions orderId={order.id} invoiceId={invoice?.id ?? null} /> : undefined}
      >
        {order.lpoReference && <p className="text-xs">LPO {order.lpoReference}</p>}
        <p>
          {canOpenTrail('customer', role) ? (
            <Link
              href={`/dashboard/customers/${order.customerId}`}
              className="font-medium text-leaf underline-offset-2 hover:underline"
            >
              {order.customerName}
            </Link>
          ) : (
            <span className="font-medium text-foreground">{order.customerName}</span>
          )}
        </p>
        {order.deliveryAddress && (
          <p>
            <a
              href={mapsHref(order.deliveryAddress)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-start gap-1.5 underline-offset-2 hover:text-foreground hover:underline"
            >
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {order.deliveryAddress}
            </a>
          </p>
        )}
      </DetailHeader>

      <OrderFulfillmentPanel
        orderId={order.id}
        orderStatus={order.status}
        awaitingStockConfirm={order.awaitingStockConfirm}
        stockDeductedAt={order.stockDeductedAt}
        canConfirmStock={canConfirmStock}
      />

      {trace && <OpsTracePanel trace={trace} role={role} />}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <OrderTimeline status={order.status as OrderStatus} />
        </CardContent>
      </Card>

      {role !== 'inventory' && (
        <OrderDeliveryPanel
          orderId={order.id}
          orderStatus={order.status}
          delivery={delivery}
          drivers={drivers}
          canSchedule={isSales}
          canOpenDelivery={canOpenTrail('delivery', role)}
        />
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Order items</CardTitle>
        </CardHeader>
        <CardContent>
          <DocumentLineItems items={order.items ?? []} total={order.total} linkProducts={canOpenTrail('product', role)} />
        </CardContent>
      </Card>
    </div>
  )
}
