import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Wallet } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getInvoiceById } from '@/lib/invoices'
import { getTraceForInvoice } from '@/lib/ops-trace'
import { OpsTracePanel } from '@/components/dashboard/ops-trace-panel'
import { INVOICE_STATUS_LABELS, INVOICE_STATUS_TONE } from '@/lib/invoice-types'
import { DocumentLineItems } from '@/components/dashboard/document-line-items'
import { InvoiceActions } from '@/components/dashboard/invoice-actions'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DetailHeader } from '@/components/dashboard/detail-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatKes } from '@/lib/format-money'
import { CASH_ONLY_POLICY } from '@/lib/company'

type Props = { params: Promise<{ id: string }> }

export default async function InvoiceDetailPage({ params }: Props) {
  const session = await requireRole(['super_admin', 'sales'])

  const { id } = await params
  const invoiceId = Number(id)
  if (!Number.isFinite(invoiceId)) notFound()

  const [invoice, trace] = await Promise.all([getInvoiceById(invoiceId), getTraceForInvoice(invoiceId)])
  if (!invoice || !trace) notFound()

  const total = parseFloat(invoice.total)
  const paid = parseFloat(invoice.amountPaid)
  const balance = Math.max(0, total - paid)
  const open = invoice.status !== 'paid' && invoice.status !== 'cancelled'

  return (
    <div className="mx-auto max-w-4xl space-y-5 sm:space-y-6">
      <DetailHeader
        backHref="/dashboard/invoices"
        backLabel="Back to invoices"
        badge={<StatusBadge tone={INVOICE_STATUS_TONE[invoice.status]}>{INVOICE_STATUS_LABELS[invoice.status]}</StatusBadge>}
        title={invoice.invoiceNumber}
        actions={<InvoiceActions invoiceId={invoice.id} status={invoice.status} />}
      >
        <p>
          <Link href={`/dashboard/customers/${invoice.customerId}`} className="font-medium text-leaf underline-offset-2 hover:underline">
            {invoice.customerName}
          </Link>
          {invoice.isConsolidated ? ` · Orders ${invoice.orderNumber}` : ` · Order ${invoice.orderNumber}`}
        </p>
        {invoice.lpoReference && <p className="text-xs">LPO / ref: {invoice.lpoReference}</p>}
        {invoice.dueDate && (
          <p className="text-xs">Due {new Intl.DateTimeFormat('en-KE', { dateStyle: 'long' }).format(new Date(invoice.dueDate))}</p>
        )}
        <p className="text-xs">{CASH_ONLY_POLICY}</p>
      </DetailHeader>

      <section className="grid grid-cols-3 divide-x divide-border overflow-hidden rounded-2xl border border-border bg-card text-center shadow-sm" aria-label="Payment summary">
        <div className="px-2 py-3 sm:py-4">
          <p className="text-[11px] font-medium text-muted-foreground sm:text-xs">Total</p>
          <p className="mt-0.5 text-sm font-semibold tabular-nums sm:text-lg">{formatKes(total)}</p>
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

      {open && balance > 0 && (
        <Button
          nativeButton={false}
          render={<Link href={`/dashboard/books/payments/new?type=invoice&id=${invoice.id}`} />}
          variant="outline"
          className="w-full sm:w-auto"
        >
          <Wallet aria-hidden="true" />
          Record a part or full payment in Books
        </Button>
      )}

      <OpsTracePanel trace={trace} role={session.role} />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Invoice items</CardTitle>
        </CardHeader>
        <CardContent>
          <DocumentLineItems items={invoice.items ?? []} total={invoice.total} />
        </CardContent>
      </Card>
    </div>
  )
}
