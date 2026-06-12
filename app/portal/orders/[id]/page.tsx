import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { getPortalContext } from '@/lib/portal'
import { getOrderById } from '@/lib/orders'
import { getInvoiceByOrderId } from '@/lib/invoices'
import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '@/lib/order-types'
import { OrderTimeline } from '@/components/portal/order-timeline'
import { DocumentLineItems } from '@/components/dashboard/document-line-items'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

type Props = { params: Promise<{ id: string }> }

export default async function PortalOrderDetailPage({ params }: Props) {
  const { customer } = await getPortalContext()
  if (!customer) notFound()

  const { id } = await params
  const orderId = Number(id)
  if (!Number.isFinite(orderId)) notFound()

  const order = await getOrderById(orderId)
  if (!order || order.customerId !== customer.id) notFound()

  const invoice = await getInvoiceByOrderId(order.id)

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button nativeButton={false} render={<Link href="/portal/orders" />} variant="ghost" size="sm" className="-ml-2 w-fit">
        <ArrowLeft className="h-4 w-4" />
        My orders
      </Button>

      <div>
        <Badge variant="outline" className={cn('mb-2 font-normal', ORDER_STATUS_COLORS[order.status])}>
          {ORDER_STATUS_LABELS[order.status]}
        </Badge>
        <h1 className="font-heading text-2xl font-semibold">{order.orderNumber}</h1>
        {order.deliveryAddress && (
          <p className="mt-1 text-sm text-muted-foreground">Deliver to: {order.deliveryAddress}</p>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Order progress</CardTitle>
        </CardHeader>
        <CardContent>
          <OrderTimeline status={order.status} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Items</CardTitle>
        </CardHeader>
        <CardContent>
          <DocumentLineItems items={order.items ?? []} total={order.total} />
        </CardContent>
      </Card>

      {order.notes && (
        <div className="rounded-2xl border border-border bg-muted/20 px-4 py-3 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">Notes:</span> {order.notes}
        </div>
      )}

      {invoice && (
        <Button nativeButton={false} render={<Link href={`/portal/invoices/${invoice.id}`} />} variant="outline">
          View invoice {invoice.invoiceNumber}
        </Button>
      )}
    </div>
  )
}
