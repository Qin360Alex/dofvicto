import { Copy } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireRole } from '@/lib/rbac'
import { getQuotationById } from '@/lib/quotations'
import { QUOTATION_STATUS_LABELS, QUOTATION_STATUS_TONE } from '@/lib/quotation-types'
import { DocumentLineItems } from '@/components/dashboard/document-line-items'
import { QuotationActions } from '@/components/dashboard/quotation-actions'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DetailHeader } from '@/components/dashboard/detail-header'
import { Button } from '@/components/ui/button'
import { DownloadMenu } from '@/components/dashboard/download-menu'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getTraceForQuotation } from '@/lib/ops-trace'
import { OpsTracePanel } from '@/components/dashboard/ops-trace-panel'

type Props = { params: Promise<{ id: string }> }

export default async function QuotationDetailPage({ params }: Props) {
  const session = await requireRole(['super_admin', 'sales'])

  const { id } = await params
  const quoteId = Number(id)
  if (!Number.isFinite(quoteId)) notFound()

  const [quote, trace] = await Promise.all([getQuotationById(quoteId), getTraceForQuotation(quoteId)])
  if (!quote || !trace) notFound()

  return (
    <div className="mx-auto max-w-4xl space-y-5 sm:space-y-6">
      <DetailHeader
        backHref="/dashboard/quotations"
        backLabel="Back to quotations"
        badge={<StatusBadge tone={QUOTATION_STATUS_TONE[quote.status]}>{QUOTATION_STATUS_LABELS[quote.status]}</StatusBadge>}
        title={quote.quoteNumber}
        actions={
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-end">
            <QuotationActions quotationId={quote.id} status={quote.status} />
            <div className="grid grid-cols-2 gap-2 sm:flex">
              <DownloadMenu kind="quotation" id={quote.id} guideId="quote-download" />
              <Button nativeButton={false} render={<Link href={`/dashboard/quotations/new?from=${quote.id}`} />} variant="outline" className="h-10 sm:h-8">
                <Copy aria-hidden="true" />
                Duplicate
              </Button>
            </div>
          </div>
        }
      >
        <p>
          <Link href={`/dashboard/customers/${quote.customerId}`} className="font-medium text-leaf underline-offset-2 hover:underline">
            {quote.customerName}
          </Link>
        </p>
        {quote.validUntil && (
          <p className="text-xs">Valid until {new Intl.DateTimeFormat('en-KE', { dateStyle: 'long' }).format(new Date(quote.validUntil))}</p>
        )}
      </DetailHeader>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Line items</CardTitle>
        </CardHeader>
        <CardContent>
          <DocumentLineItems items={quote.items ?? []} total={quote.total} />
          {quote.notes && (
            <p className="mt-4 text-sm text-muted-foreground">
              <strong className="text-foreground">Notes:</strong> {quote.notes}
            </p>
          )}
        </CardContent>
      </Card>

      <OpsTracePanel trace={trace} role={session.role} />
    </div>
  )
}
