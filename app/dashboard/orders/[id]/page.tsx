import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getOrderById } from '@/lib/orders'
import { getInvoiceByOrderId } from '@/lib/invoices'
import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '@/lib/order-types'
import { DocumentLineItems } from '@/components/dashboard/document-line-items'
import { OrderActions } from '@/components/dashboard/order-actions'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

type Props = { params: Promise<{ id: string }> }

export default async function OrderDetailPage({ params }: Props) {
  await requireRole(['super_admin', 'sales', 'delivery'])

  const { id } = await params
  const orderId = Number(id)
  if (!Number.isFinite(orderId)) notFound()

  const order = await getOrderById(orderId)
  if (!order) notFound()

  const invoice = await getInvoiceByOrderId(orderId)

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Button nativeButton={false} render={<Link href="/dashboard/orders" />} variant="ghost" size="sm" className="-ml-2 w-fit">
        <ArrowLeft className="h-4 w-4" />
        Back to orders
      </Button>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Badge variant="outline" className={cn('mb-2 font-normal', ORDER_STATUS_COLORS[order.status])}>
            {ORDER_STATUS_LABELS[order.status]}
          </Badge>
          <h2 className="font-heading text-2xl font-semibold sm:text-3xl">{order.orderNumber}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{order.customerName}</p>
          {order.deliveryAddress && (
            <p className="mt-1 text-xs text-muted-foreground">Deliver to: {order.deliveryAddress}</p>
          )}
        </div>
        <OrderActions orderId={order.id} invoiceId={invoice?.id ?? null} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Order items</CardTitle>
        </CardHeader>
        <CardContent>
          <DocumentLineItems items={order.items ?? []} total={order.total} />
        </CardContent>
      </Card>
    </div>
  )
}
