import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getPurchaseOrderById } from '@/lib/purchase-orders'
import { PO_STATUS_LABELS, PO_STATUS_COLORS } from '@/lib/purchase-order-types'
import { PODetailItems } from '@/components/dashboard/po-detail-items'
import { POActions } from '@/components/dashboard/po-actions'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { formatKes } from '@/lib/format-money'

type Props = { params: Promise<{ id: string }> }

export default async function PODetailPage({ params }: Props) {
  await requireRole(['super_admin', 'procurement'])

  const { id } = await params
  const poId = Number(id)
  if (!Number.isFinite(poId)) notFound()

  const po = await getPurchaseOrderById(poId)
  if (!po) notFound()

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Button nativeButton={false} render={<Link href="/dashboard/procurement" />} variant="ghost" size="sm" className="-ml-2 w-fit">
        <ArrowLeft className="h-4 w-4" />
        Back to procurement
      </Button>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Badge variant="outline" className={cn('mb-2 font-normal', PO_STATUS_COLORS[po.status])}>
            {PO_STATUS_LABELS[po.status]}
          </Badge>
          <h2 className="font-heading text-2xl font-semibold sm:text-3xl">{po.poNumber}</h2>
          <p className="mt-1 text-sm text-muted-foreground">Supplier: {po.supplierName}</p>
          {po.expectedDate && (
            <p className="mt-1 text-xs text-muted-foreground">
              Expected: {new Intl.DateTimeFormat('en-KE', { dateStyle: 'long' }).format(new Date(po.expectedDate))}
            </p>
          )}
        </div>
        <POActions poId={po.id} status={po.status} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Line items</CardTitle>
        </CardHeader>
        <CardContent>
              <PODetailItems items={po.items ?? []} total={po.total} />
              <p className="mt-4 text-sm text-muted-foreground">
                Paid: {formatKes(po.amountPaid ?? '0')} · Balance:{' '}
                {formatKes(parseFloat(po.total) - parseFloat(po.amountPaid ?? '0'))}
              </p>
              {po.status === 'received' &&
                parseFloat(po.total) - parseFloat(po.amountPaid ?? '0') > 0.009 && (
                  <Button
                    nativeButton={false}
                    render={<Link href={`/dashboard/books/payments/new?type=po&id=${po.id}`} />}
                    className="mt-4"
                    size="sm"
                    variant="outline"
                  >
                    Record supplier payment
                  </Button>
                )}
          {po.notes && (
            <p className="mt-4 text-sm text-muted-foreground">
              <strong>Notes:</strong> {po.notes}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
