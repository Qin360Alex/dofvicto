import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Pencil } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getCustomerById } from '@/lib/customers'
import { getInvoicesForCustomer } from '@/lib/invoices'
import { getOrdersForCustomer } from '@/lib/orders'
import { getQuotationsForCustomer } from '@/lib/quotations'
import { getTraceForCustomer } from '@/lib/ops-trace'
import { CUSTOMER_SEGMENT_LABELS } from '@/lib/customer-types'
import { OpsTracePanel } from '@/components/dashboard/ops-trace-panel'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

type Props = { params: Promise<{ id: string }> }

export default async function CustomerHubPage({ params }: Props) {
  await requireRole(['super_admin', 'sales'])

  const { id } = await params
  const customerId = Number(id)
  if (!Number.isFinite(customerId)) notFound()

  const [customer, trace, orders, invoices, quotes] = await Promise.all([
    getCustomerById(customerId),
    getTraceForCustomer(customerId),
    getOrdersForCustomer(customerId),
    getInvoicesForCustomer(customerId),
    getQuotationsForCustomer(customerId),
  ])
  if (!customer || !trace) notFound()

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Button
        nativeButton={false}
        render={<Link href="/dashboard/customers" />}
        variant="ghost"
        size="sm"
        className="-ml-2 w-fit"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to customers
      </Button>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Badge variant="secondary" className="mb-2 font-normal">
            {CUSTOMER_SEGMENT_LABELS[customer.segment]}
          </Badge>
          <h2 className="font-heading text-2xl font-semibold sm:text-3xl">{customer.name}</h2>
          {customer.businessName && (
            <p className="mt-1 text-sm text-muted-foreground">{customer.businessName}</p>
          )}
          <p className="mt-2 text-sm text-muted-foreground">
            {customer.phone}
            {customer.email ? ` · ${customer.email}` : ''}
          </p>
        </div>
        <Button
          nativeButton={false}
          render={<Link href={`/dashboard/customers/${customerId}/edit`} />}
          variant="outline"
          size="sm"
        >
          <Pencil className="h-4 w-4" />
          Edit details
        </Button>
      </div>

      <OpsTracePanel trace={trace} />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Orders</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {orders.slice(0, 5).map((o) => (
              <Link
                key={o.id}
                href={`/dashboard/orders/${o.id}`}
                className="block rounded-lg border border-transparent px-2 py-1 hover:border-border hover:bg-muted/30"
              >
                <span className="font-medium">{o.orderNumber}</span>
                <span className="text-muted-foreground"> · {o.status}</span>
              </Link>
            ))}
            {orders.length === 0 && <p className="text-muted-foreground">No orders yet.</p>}
            {orders.length > 5 && (
              <p className="text-xs text-muted-foreground">+ {orders.length - 5} more</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Quotations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {quotes.slice(0, 5).map((q) => (
              <Link
                key={q.id}
                href={`/dashboard/quotations/${q.id}`}
                className="block rounded-lg border border-transparent px-2 py-1 hover:border-border hover:bg-muted/30"
              >
                <span className="font-medium">{q.quoteNumber}</span>
              </Link>
            ))}
            {quotes.length === 0 && <p className="text-muted-foreground">No quotes yet.</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Invoices</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {invoices.slice(0, 5).map((inv) => (
              <Link
                key={inv.id}
                href={`/dashboard/invoices/${inv.id}`}
                className="block rounded-lg border border-transparent px-2 py-1 hover:border-border hover:bg-muted/30"
              >
                <span className="font-medium">{inv.invoiceNumber}</span>
                <span className="text-muted-foreground"> · {inv.status}</span>
              </Link>
            ))}
            {invoices.length === 0 && <p className="text-muted-foreground">No invoices yet.</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}