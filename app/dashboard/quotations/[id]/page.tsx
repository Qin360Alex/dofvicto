import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getQuotationById } from '@/lib/quotations'
import { QUOTATION_STATUS_LABELS, QUOTATION_STATUS_COLORS } from '@/lib/quotation-types'
import { DocumentLineItems } from '@/components/dashboard/document-line-items'
import { QuotationActions } from '@/components/dashboard/quotation-actions'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { getTraceForQuotation } from '@/lib/ops-trace'
import { OpsTracePanel } from '@/components/dashboard/ops-trace-panel'

type Props = { params: Promise<{ id: string }> }

export default async function QuotationDetailPage({ params }: Props) {
  await requireRole(['super_admin', 'sales'])

  const { id } = await params
  const quoteId = Number(id)
  if (!Number.isFinite(quoteId)) notFound()

  const [quote, trace] = await Promise.all([getQuotationById(quoteId), getTraceForQuotation(quoteId)])
  if (!quote || !trace) notFound()

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Button nativeButton={false} render={<Link href="/dashboard/quotations" />} variant="ghost" size="sm" className="-ml-2 w-fit">
        <ArrowLeft className="h-4 w-4" />
        Back to quotations
      </Button>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Badge variant="outline" className={cn('mb-2 font-normal', QUOTATION_STATUS_COLORS[quote.status])}>
            {QUOTATION_STATUS_LABELS[quote.status]}
          </Badge>
          <h2 className="font-heading text-2xl font-semibold sm:text-3xl">{quote.quoteNumber}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            <Link href={`/dashboard/customers/${quote.customerId}`} className="text-accent underline-offset-2 hover:underline">
              {quote.customerName}
            </Link>
          </p>
        </div>
        <QuotationActions quotationId={quote.id} status={quote.status} />
      </div>

      <OpsTracePanel trace={trace} />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Line items</CardTitle>
        </CardHeader>
        <CardContent>
          <DocumentLineItems items={quote.items ?? []} total={quote.total} linkProducts />
          {quote.notes && (
            <p className="mt-4 text-sm text-muted-foreground">
              <strong>Notes:</strong> {quote.notes}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
