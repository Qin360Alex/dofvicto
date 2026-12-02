import Link from 'next/link'
import { notFound } from 'next/navigation'
import { AlertTriangle, Wallet } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getInvoicesWithItems } from '@/lib/invoices'
import { getTraceForInvoice } from '@/lib/ops-trace'
import { getEmailsFor } from '@/lib/email-log'
import { buildDispatchView } from '@/lib/invoice-view'
import { getSettings } from '@/lib/settings'
import { OpsTracePanel } from '@/components/dashboard/ops-trace-panel'
import { INVOICE_STATUS_LABELS, INVOICE_STATUS_TONE, ETIMS_STATUS_SHORT, ETIMS_STATUS_TONE, invoiceBuyerName } from '@/lib/invoice-types'
import { DocumentLineItems } from '@/components/dashboard/document-line-items'
import { InvoiceHeaderActions } from '@/components/dashboard/invoice-header-actions'
import { EtimsWorkflow } from '@/components/dashboard/etims-workflow'
import { InvoiceDocumentsPanel } from '@/components/dashboard/invoice-documents-panel'
import { EmailHistory } from '@/components/dashboard/email-history'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DetailHeader } from '@/components/dashboard/detail-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatKes } from '@/lib/format-money'

type Props = { params: Promise<{ id: string }> }

const longDate = new Intl.DateTimeFormat('en-KE', { dateStyle: 'long', timeZone: 'Africa/Nairobi' })

export default async function InvoiceDetailPage({ params }: Props) {
  const session = await requireRole(['super_admin', 'sales'])

  const { id } = await params
  const invoiceId = Number(id)
  if (!Number.isFinite(invoiceId)) notFound()

  const [[invoice], trace, emails, settings] = await Promise.all([
    getInvoicesWithItems([invoiceId]),
    getTraceForInvoice(invoiceId),
    getEmailsFor('invoice', invoiceId),
    getSettings(),
  ])
  if (!invoice || !trace) notFound()
  const view = await buildDispatchView(invoice)

  const total = parseFloat(invoice.total)
  const paid = parseFloat(invoice.amountPaid)
  const balance = Math.max(0, total - paid)
  const open = invoice.status !== 'paid' && invoice.status !== 'cancelled'
  const missingPins = [!settings.business.kraPin && 'your company KRA PIN', !invoice.customerKraPin && `${invoiceBuyerName(invoice)}'s KRA PIN`].filter(
    Boolean,
  ) as string[]

  return (
    <div className="mx-auto max-w-6xl space-y-5 sm:space-y-6">
      <DetailHeader
        backHref="/dashboard/invoices"
        backLabel="Back to invoices"
        badge={
          <>
            <StatusBadge tone={INVOICE_STATUS_TONE[invoice.status]}>{INVOICE_STATUS_LABELS[invoice.status]}</StatusBadge>
            {invoice.status !== 'cancelled' && (
              <StatusBadge tone={ETIMS_STATUS_TONE[invoice.etimsStatus]}>eTIMS · {ETIMS_STATUS_SHORT[invoice.etimsStatus]}</StatusBadge>
            )}
          </>
        }
        title={invoice.invoiceNumber}
        actions={<InvoiceHeaderActions view={view} />}
      >
        <p>
          <Link href={`/dashboard/customers/${invoice.customerId}`} className="font-medium text-leaf underline-offset-2 hover:underline">
            {invoiceBuyerName(invoice)}
          </Link>
          {invoice.isConsolidated ? ` · Orders ${invoice.orderNumber}` : ` · Order ${invoice.orderNumber}`}
        </p>
        <p className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs">
          <span>Issued {longDate.format(new Date(invoice.createdAt))}</span>
          {invoice.dueDate && <span>Due {longDate.format(new Date(invoice.dueDate))}</span>}
          {invoice.lpoReference && <span>LPO {invoice.lpoReference}</span>}
          {invoice.grnReference && <span>GRN {invoice.grnReference}</span>}
          {invoice.etimsInvoiceNumber && <span>eTIMS {invoice.etimsInvoiceNumber}</span>}
        </p>
        {invoice.notes && <p className="text-xs">{invoice.notes}</p>}
      </DetailHeader>

      {missingPins.length > 0 && invoice.status !== 'cancelled' && (
        <div className="flex flex-col gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 sm:flex-row sm:items-center">
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="flex-1">
            eTIMS needs {missingPins.join(' and ')}. Add {missingPins.length === 1 ? 'it' : 'them'} so the PDF matches what you key in.
          </p>
          <div className="flex shrink-0 gap-2">
            {!settings.business.kraPin && session.role === 'super_admin' && (
              <Button nativeButton={false} render={<Link href="/dashboard/settings" />} variant="outline" size="sm" className="h-9 bg-card sm:h-7">
                Company PIN
              </Button>
            )}
            {!invoice.customerKraPin && (
              <Button
                nativeButton={false}
                render={<Link href={`/dashboard/customers/${invoice.customerId}/edit`} />}
                variant="outline"
                size="sm"
                className="h-9 bg-card sm:h-7"
              >
                Buyer PIN
              </Button>
            )}
          </div>
        </div>
      )}

      <section className="grid grid-cols-3 divide-x divide-border overflow-hidden rounded-2xl border border-border bg-card text-center shadow-sm" aria-label="Payment summary">
        <div className="px-2 py-3 sm:py-4">
          <p className="text-[11px] font-medium text-muted-foreground sm:text-xs">Total</p>
          <p className="mt-0.5 text-sm font-semibold tabular-nums sm:text-lg">{formatKes(total)}</p>
          {parseFloat(invoice.taxTotal) > 0 && (
            <p className="text-[10px] text-muted-foreground sm:text-xs">incl. VAT {formatKes(invoice.taxTotal)}</p>
          )}
        </div>
        <div className="px-2 py-3 sm:py-4">
          <p className="text-[11px] font-medium text-muted-foreground sm:text-xs">Paid</p>
          <p className="mt-0.5 text-sm font-semibold text-emerald-700 tabular-nums sm:text-lg">{formatKes(paid)}</p>
        </div>
        <div className="px-2 py-3 sm:py-4">
          <p className="text-[11px] font-medium text-muted-foreground sm:text-xs">Balance</p>
          <p className={`mt-0.5 text-sm font-semibold tabular-nums sm:text-lg ${balance > 0 && open ? 'text-foreground' : 'text-muted-foreground'}`}>
            {formatKes(balance)}
          </p>
        </div>
      </section>

      <div className="grid gap-5 sm:gap-6 lg:grid-cols-5">
        <div className="space-y-5 sm:space-y-6 lg:col-span-3">
          <EtimsWorkflow view={view} />

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Invoice items</CardTitle>
            </CardHeader>
            <CardContent>
              <DocumentLineItems items={invoice.items ?? []} total={invoice.total} taxTotal={invoice.taxTotal} />
            </CardContent>
          </Card>

          {open && balance > 0 && (
            <Button
              nativeButton={false}
              render={<Link href={`/dashboard/books/payments/new?type=invoice&id=${invoice.id}`} />}
              variant="outline"
              className="h-10 w-full sm:w-auto"
            >
              <Wallet aria-hidden="true" />
              Record a part or full payment in Books
            </Button>
          )}
        </div>

        <div className="space-y-5 sm:space-y-6 lg:col-span-2">
          <InvoiceDocumentsPanel view={view} />
          <EmailHistory emails={emails} />
        </div>
      </div>

      <OpsTracePanel trace={trace} role={session.role} />
    </div>
  )
}
