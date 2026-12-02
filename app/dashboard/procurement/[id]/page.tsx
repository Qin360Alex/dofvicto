import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Wallet } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getPurchaseOrderById } from '@/lib/purchase-orders'
import { PO_STATUS_LABELS, PO_STATUS_TONE } from '@/lib/purchase-order-types'
import { PODetailItems } from '@/components/dashboard/po-detail-items'
import { POActions } from '@/components/dashboard/po-actions'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DetailHeader } from '@/components/dashboard/detail-header'
import { DownloadMenu } from '@/components/dashboard/download-menu'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatKes } from '@/lib/format-money'

type Props = { params: Promise<{ id: string }> }

export default async function PODetailPage({ params }: Props) {
  await requireRole(['super_admin', 'procurement'])

  const { id } = await params
  const poId = Number(id)
  if (!Number.isFinite(poId)) notFound()

  const po = await getPurchaseOrderById(poId)
  if (!po) notFound()

  const total = parseFloat(po.total)
  const paid = parseFloat(po.amountPaid ?? '0')
  const balance = Math.max(0, total - paid)

  return (
    <div className="mx-auto max-w-4xl space-y-5 sm:space-y-6">
      <DetailHeader
        backHref="/dashboard/procurement"
        backLabel="Back to purchase orders"
        badge={<StatusBadge tone={PO_STATUS_TONE[po.status]}>{PO_STATUS_LABELS[po.status]}</StatusBadge>}
        title={po.poNumber}
        actions={
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-end">
            <POActions poId={po.id} status={po.status} />
            <DownloadMenu kind="purchase_order" id={po.id} guideId="po-download" />
          </div>
        }
      >
        <p className="font-medium text-foreground">{po.supplierName}</p>
        {po.expectedDate && (
          <p className="text-xs">Expected {new Intl.DateTimeFormat('en-KE', { dateStyle: 'long' }).format(new Date(po.expectedDate))}</p>
        )}
      </DetailHeader>

      <section className="grid grid-cols-3 divide-x divide-border overflow-hidden rounded-2xl border border-border bg-card text-center shadow-sm" aria-label="Payment summary">
        {[
          { label: 'Total', value: total },
          { label: 'Paid', value: paid },
          { label: 'Balance', value: balance },
        ].map((x) => (
          <div key={x.label} className="px-2 py-3 sm:py-4">
            <p className="text-[11px] font-medium text-muted-foreground sm:text-xs">{x.label}</p>
            <p className="mt-0.5 text-sm font-semibold tabular-nums sm:text-lg">{formatKes(x.value)}</p>
          </div>
        ))}
      </section>

      {po.status === 'received' && balance > 0.009 && (
        <Button
          nativeButton={false}
          render={<Link href={`/dashboard/books/payments/new?type=po&id=${po.id}`} />}
          variant="outline"
          className="w-full sm:w-auto"
        >
          <Wallet aria-hidden="true" />
          Record supplier payment
        </Button>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Line items</CardTitle>
        </CardHeader>
        <CardContent>
          <PODetailItems items={po.items ?? []} total={po.total} />
          {po.notes && (
            <p className="mt-4 text-sm text-muted-foreground">
              <strong className="text-foreground">Notes:</strong> {po.notes}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
