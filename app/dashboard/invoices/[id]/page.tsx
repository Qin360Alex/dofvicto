import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getInvoiceById } from '@/lib/invoices'
import { getTraceForInvoice } from '@/lib/ops-trace'
import { OpsTracePanel } from '@/components/dashboard/ops-trace-panel'
import { INVOICE_STATUS_LABELS, INVOICE_STATUS_COLORS } from '@/lib/invoice-types'
import { DocumentLineItems } from '@/components/dashboard/document-line-items'
import { InvoiceActions } from '@/components/dashboard/invoice-actions'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { formatKes } from '@/lib/format-money'
import { CASH_ONLY_POLICY } from '@/lib/company'

type Props = { params: Promise<{ id: string }> }

export default async function InvoiceDetailPage({ params }: Props) {
  await requireRole(['super_admin', 'sales'])

  const { id } = await params
  const invoiceId = Number(id)
  if (!Number.isFinite(invoiceId)) notFound()

  const [invoice, trace] = await Promise.all([getInvoiceById(invoiceId), getTraceForInvoice(invoiceId)])
  if (!invoice || !trace) notFound()

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Button nativeButton={false} render={<Link href="/dashboard/invoices" />} variant="ghost" size="sm" className="-ml-2 w-fit">
        <ArrowLeft className="h-4 w-4" />
        Back to invoices
      </Button>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Badge variant="outline" className={cn('mb-2 font-normal', INVOICE_STATUS_COLORS[invoice.status])}>
            {INVOICE_STATUS_LABELS[invoice.status]}
          </Badge>
          <h2 className="font-heading text-2xl font-semibold sm:text-3xl">{invoice.invoiceNumber}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            <Link href={`/dashboard/customers/${invoice.customerId}`} className="text-accent underline-offset-2 hover:underline">
              {invoice.customerName}
            </Link>
            {invoice.isConsolidated ? ` · Orders ${invoice.orderNumber}` : ` · Order ${invoice.orderNumber}`}
          </p>
          {invoice.lpoReference && (
            <p className="mt-1 text-xs text-muted-foreground">LPO / ref: {invoice.lpoReference}</p>
          )}
          <p className="mt-1 text-xs text-muted-foreground">{CASH_ONLY_POLICY}</p>
          {invoice.dueDate && (
            <p className="mt-1 text-xs text-muted-foreground">
              Due: {new Intl.DateTimeFormat('en-KE', { dateStyle: 'long' }).format(new Date(invoice.dueDate))}
            </p>
          )}
        </div>
        <InvoiceActions invoiceId={invoice.id} status={invoice.status} />
      </div>

      <OpsTracePanel trace={trace} />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Invoice items</CardTitle>
        </CardHeader>
        <CardContent>
          <DocumentLineItems items={invoice.items ?? []} total={invoice.total} />
          <p className="mt-4 text-sm text-muted-foreground">
            Paid: {formatKes(invoice.amountPaid)} · Balance:{' '}
            {formatKes(parseFloat(invoice.total) - parseFloat(invoice.amountPaid))}
          </p>
          {invoice.status !== 'paid' && invoice.status !== 'cancelled' && (
            <Button
              nativeButton={false}
              render={<Link href={`/dashboard/books/payments/new?type=invoice&id=${invoice.id}`} />}
              className="mt-4"
              size="sm"
              variant="outline"
            >
              Record payment in Books
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
