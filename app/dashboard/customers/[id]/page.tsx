import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CheckCircle2, FileText, Repeat2, Mail, MapPin, Pencil, Phone, Plus, Receipt, Send, Settings2, ShoppingCart, Zap, type LucideIcon } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getCustomerById } from '@/lib/customers'
import { getInvoicesForCustomer } from '@/lib/invoices'
import { getOrdersForCustomer } from '@/lib/orders'
import { getQuotationsForCustomer } from '@/lib/quotations'
import { getTraceForCustomer } from '@/lib/ops-trace'
import { getBillingProfile } from '@/lib/billing-profiles'
import { DOCUMENT_KIND_INFO } from '@/lib/billing-types'
import { CUSTOMER_SEGMENT_LABELS } from '@/lib/customer-types'
import { ORDER_STATUS_LABELS, ORDER_STATUS_TONE } from '@/lib/order-types'
import { INVOICE_STATUS_LABELS, INVOICE_STATUS_TONE } from '@/lib/invoice-types'
import { QUOTATION_STATUS_LABELS, QUOTATION_STATUS_TONE } from '@/lib/quotation-types'
import type { StatusTone } from '@/lib/status-tone'
import { OpsTracePanel } from '@/components/dashboard/ops-trace-panel'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DetailHeader, mapsHref, telHref } from '@/components/dashboard/detail-header'
import { DownloadMenu } from '@/components/dashboard/download-menu'
import { Button } from '@/components/ui/button'
import { formatKes } from '@/lib/format-money'

type Props = { params: Promise<{ id: string }> }

type RecordItem = { id: number; href: string; label: string; status: string; tone: StatusTone; amount?: string }

function RecordList({
  title,
  icon: Icon,
  items,
  emptyText,
  section,
}: {
  title: string
  icon: LucideIcon
  items: RecordItem[]
  emptyText: string
  section: string
}) {
  return (
    <section data-section={section} className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm" aria-label={title}>
      <h3 className="flex items-center gap-2 border-b border-border px-4 py-3 text-sm font-semibold">
        <span className="sec-tile flex h-7 w-7 items-center justify-center rounded-lg">
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        {title}
        <span className="ml-auto rounded-full bg-muted px-2 text-xs tabular-nums text-muted-foreground">{items.length}</span>
      </h3>
      {items.length === 0 ? (
        <p className="px-4 py-5 text-sm text-muted-foreground">{emptyText}</p>
      ) : (
        <ul className="divide-y divide-border">
          {items.slice(0, 6).map((r) => (
            <li key={r.id}>
              <Link
                href={r.href}
                className="flex min-h-12 items-center justify-between gap-3 px-4 py-2.5 text-sm outline-none hover:bg-muted/30 focus-visible:bg-muted/40"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{r.label}</span>
                  {r.amount && <span className="block text-xs text-muted-foreground tabular-nums">{r.amount}</span>}
                </span>
                <StatusBadge tone={r.tone}>{r.status}</StatusBadge>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {items.length > 6 && <p className="border-t border-border px-4 py-2 text-xs text-muted-foreground">+ {items.length - 6} more</p>}
    </section>
  )
}

export default async function CustomerHubPage({ params }: Props) {
  const session = await requireRole(['super_admin', 'sales'])

  const { id } = await params
  const customerId = Number(id)
  if (!Number.isFinite(customerId)) notFound()

  const [customer, trace, orders, invoices, quotes, billing] = await Promise.all([
    getCustomerById(customerId),
    getTraceForCustomer(customerId),
    getOrdersForCustomer(customerId),
    getInvoicesForCustomer(customerId),
    getQuotationsForCustomer(customerId),
    getBillingProfile(customerId),
  ])
  if (!customer || !trace) notFound()

  const outstanding = invoices
    .filter((i) => i.status !== 'paid' && i.status !== 'cancelled')
    .reduce((s, i) => s + Math.max(0, parseFloat(i.total) - parseFloat(i.amountPaid ?? '0')), 0)

  return (
    <div className="mx-auto max-w-4xl space-y-5 sm:space-y-6">
      <DetailHeader
        backHref="/dashboard/customers"
        backLabel="Back to customers"
        badge={
          <span className="inline-flex h-6 items-center rounded-full border border-border bg-muted/60 px-2.5 text-xs font-medium text-muted-foreground">
            {CUSTOMER_SEGMENT_LABELS[customer.segment]}
          </span>
        }
        title={customer.name}
        actions={
          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:justify-end">
            <Button nativeButton={false} render={<Link href={`/dashboard/orders/new?customer=${customerId}`} />} className="h-10 sm:h-8">
              <Plus aria-hidden="true" />
              New order
            </Button>
            {orders[0] && (
              <Button nativeButton={false} render={<Link href={`/dashboard/orders/new?repeat=${orders[0].id}`} />} variant="outline" className="h-10 sm:h-8">
                <Repeat2 aria-hidden="true" />
                Repeat last
              </Button>
            )}
            <Button nativeButton={false} render={<Link href={`/dashboard/quotations/new?customer=${customerId}`} />} variant="outline" className="h-10 sm:h-8">
              <FileText aria-hidden="true" />
              New quote
            </Button>
            <DownloadMenu kind="statement" id={customerId} label="Statement" guideId="customer-statement" />
            <Button nativeButton={false} render={<Link href={`/dashboard/customers/${customerId}/edit`} />} variant="ghost" className="h-10 sm:h-8">
              <Pencil aria-hidden="true" />
              Edit
            </Button>
          </div>
        }
      >
        {customer.businessName && <p className="font-medium text-foreground">{customer.businessName}</p>}
        <p className="flex flex-wrap gap-x-4 gap-y-1">
          <a href={telHref(customer.phone)} className="inline-flex items-center gap-1.5 hover:text-foreground hover:underline">
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            {customer.phone}
          </a>
          {customer.email && (
            <a href={`mailto:${customer.email}`} className="inline-flex min-w-0 items-center gap-1.5 hover:text-foreground hover:underline">
              <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{customer.email}</span>
            </a>
          )}
          {customer.location && (
            <a href={mapsHref(customer.location)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-foreground hover:underline">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {customer.location}
            </a>
          )}
        </p>
        {customer.kraPin && <p className="text-xs">KRA PIN {customer.kraPin}</p>}
        {outstanding > 0 && (
          <p className="font-medium text-foreground">
            Balance owed: <span className="tabular-nums">{formatKes(outstanding)}</span>
          </p>
        )}
      </DetailHeader>

      <section
        data-section="money"
        className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
        aria-labelledby="billing-summary-title"
        data-guide="customer-billing-card"
      >
        <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex min-w-0 items-start gap-3">
            <span className="sec-tile flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
              <Send className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 space-y-1">
              <h3 id="billing-summary-title" className="font-semibold leading-tight">
                Invoice delivery {billing.configured ? '' : '· not set up'}
              </h3>
              {billing.configured ? (
                <>
                  <p className="truncate text-sm text-muted-foreground">
                    To {billing.toEmails || '— no email yet'}
                    {billing.ccEmails ? ` · cc ${billing.ccEmails}` : ''}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {billing.requiredDocs.map((k) => (
                      <span
                        key={k}
                        className="inline-flex h-6 items-center gap-1 rounded-full border border-border bg-muted/50 px-2 text-[11px] font-medium text-muted-foreground"
                      >
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        {DOCUMENT_KIND_INFO[k].short}
                      </span>
                    ))}
                    <span className="inline-flex h-6 items-center rounded-full border border-border bg-muted/50 px-2 text-[11px] font-medium text-muted-foreground">
                      {billing.paymentTermsDays ? `${billing.paymentTermsDays}-day terms` : 'Pay on delivery'}
                    </span>
                    {billing.autoSend && (
                      <span className="inline-flex h-6 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 text-[11px] font-medium text-emerald-800">
                        <Zap className="h-3 w-3" aria-hidden="true" />
                        Auto-send
                      </span>
                    )}
                  </div>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Tell the system who receives invoices and which documents (eTIMS, LPO, signed delivery note, GRN) they need.
                </p>
              )}
            </div>
          </div>
          <Button
            nativeButton={false}
            render={<Link href={`/dashboard/customers/${customerId}/billing`} />}
            variant={billing.configured ? 'outline' : 'default'}
            className="h-10 shrink-0 sm:h-8"
          >
            <Settings2 aria-hidden="true" />
            {billing.configured ? 'Edit setup' : 'Set up'}
          </Button>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        <RecordList
          title="Orders"
          icon={ShoppingCart}
          section="fulfil"
          emptyText="No orders yet."
          items={orders.map((o) => ({
            id: o.id,
            href: `/dashboard/orders/${o.id}`,
            label: o.orderNumber,
            status: ORDER_STATUS_LABELS[o.status],
            tone: ORDER_STATUS_TONE[o.status],
            amount: formatKes(o.total),
          }))}
        />
        <RecordList
          title="Quotations"
          icon={FileText}
          section="sell"
          emptyText="No quotes yet."
          items={quotes.map((q) => ({
            id: q.id,
            href: `/dashboard/quotations/${q.id}`,
            label: q.quoteNumber,
            status: QUOTATION_STATUS_LABELS[q.status],
            tone: QUOTATION_STATUS_TONE[q.status],
            amount: formatKes(q.total),
          }))}
        />
        <RecordList
          title="Invoices"
          icon={Receipt}
          section="money"
          emptyText="No invoices yet."
          items={invoices.map((inv) => ({
            id: inv.id,
            href: `/dashboard/invoices/${inv.id}`,
            label: inv.invoiceNumber,
            status: INVOICE_STATUS_LABELS[inv.status],
            tone: INVOICE_STATUS_TONE[inv.status],
            amount: formatKes(inv.total),
          }))}
        />
      </div>

      <OpsTracePanel trace={trace} role={session.role} />
    </div>
  )
}
