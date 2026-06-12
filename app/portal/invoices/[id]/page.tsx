import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Mail } from 'lucide-react'
import { getPortalContext } from '@/lib/portal'
import { getInvoiceById } from '@/lib/invoices'
import { INVOICE_STATUS_LABELS, INVOICE_STATUS_COLORS } from '@/lib/invoice-types'
import { DocumentLineItems } from '@/components/dashboard/document-line-items'
import { site } from '@/lib/site'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

type Props = { params: Promise<{ id: string }> }

function formatKes(v: string) {
  return `KES ${parseFloat(v).toLocaleString('en-KE', { minimumFractionDigits: 2 })}`
}

function formatDate(d: Date | null) {
  if (!d) return '—'
  return new Intl.DateTimeFormat('en-KE', { dateStyle: 'long' }).format(d)
}

export default async function PortalInvoiceDetailPage({ params }: Props) {
  const { customer } = await getPortalContext()
  if (!customer) notFound()

  const { id } = await params
  const invoiceId = Number(id)
  if (!Number.isFinite(invoiceId)) notFound()

  const invoice = await getInvoiceById(invoiceId)
  if (!invoice || invoice.customerId !== customer.id) notFound()

  const balance = parseFloat(invoice.total) - parseFloat(invoice.amountPaid)

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button
        nativeButton={false}
        render={<Link href="/portal/invoices" />}
        variant="ghost"
        size="sm"
        className="-ml-2 w-fit"
      >
        <ArrowLeft className="h-4 w-4" />
        All invoices
      </Button>

      <div>
        <Badge variant="outline" className={cn('mb-2 font-normal', INVOICE_STATUS_COLORS[invoice.status])}>
          {INVOICE_STATUS_LABELS[invoice.status]}
        </Badge>
        <h1 className="font-heading text-2xl font-semibold">{invoice.invoiceNumber}</h1>
        <p className="mt-1 text-sm text-muted-foreground">Order {invoice.orderNumber}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Total</CardTitle>
          </CardHeader>
          <CardContent className="font-heading text-xl font-semibold tabular-nums">{formatKes(invoice.total)}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Paid</CardTitle>
          </CardHeader>
          <CardContent className="font-heading text-xl font-semibold tabular-nums text-primary">
            {formatKes(invoice.amountPaid)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Balance</CardTitle>
          </CardHeader>
          <CardContent className="font-heading text-xl font-semibold tabular-nums">{formatKes(String(balance))}</CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Line items</CardTitle>
        </CardHeader>
        <CardContent>
          <DocumentLineItems items={invoice.items ?? []} total={invoice.total} />
        </CardContent>
      </Card>

      <div className="rounded-2xl border border-border bg-secondary/20 p-5 text-sm">
        <p>
          <span className="text-muted-foreground">Due date:</span>{' '}
          <span className="font-medium text-foreground">{formatDate(invoice.dueDate)}</span>
        </p>
        {invoice.notes && (
          <p className="mt-2 text-muted-foreground">
            <span className="font-medium text-foreground">Note:</span> {invoice.notes}
          </p>
        )}
      </div>

      <Button
        nativeButton={false}
        render={
          <a href={`mailto:${site.contact.email}?subject=${encodeURIComponent(`Invoice ${invoice.invoiceNumber}`)}`} />
        }
        variant="outline"
      >
        <Mail className="h-4 w-4" aria-hidden="true" />
        Email sales about this invoice
      </Button>
    </div>
  )
}
