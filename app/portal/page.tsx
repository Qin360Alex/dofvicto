import Link from 'next/link'
import { Plus, Package, ShoppingBag, Receipt, ArrowRight } from 'lucide-react'
import { getPortalContext } from '@/lib/portal'
import { getOrdersForCustomer } from '@/lib/orders'
import { getInvoicesForCustomer } from '@/lib/invoices'
import { PortalUnlinked } from '@/components/portal/portal-unlinked'
import { OrdersTable } from '@/components/dashboard/orders-table'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ORDER_STATUS_LABELS } from '@/lib/order-types'

function formatKes(v: string) {
  return `KES ${parseFloat(v).toLocaleString('en-KE', { minimumFractionDigits: 2 })}`
}

export default async function PortalDashboardPage() {
  const { session, customer } = await getPortalContext()

  if (!customer) return <PortalUnlinked />

  const [orders, invoices] = await Promise.all([
    getOrdersForCustomer(customer.id),
    getInvoicesForCustomer(customer.id),
  ])

  const activeOrders = orders.filter((o) => !['completed', 'cancelled'].includes(o.status))
  const recentOrders = orders.slice(0, 5)
  const openInvoices = invoices.filter((i) => i.status === 'sent' || i.status === 'overdue')

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-accent">Customer portal</p>
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground">
            Welcome back, {session.user.name?.split(' ')[0] ?? 'there'}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {customer.businessName ?? customer.name} · Place orders and track supply
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/portal/orders/new" />}>
          <Plus className="h-4 w-4" />
          New order
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border/80 shadow-sm">
          <CardContent className="flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-2xl font-semibold tabular-nums text-foreground">{activeOrders.length}</p>
              <p className="text-xs text-muted-foreground">Active orders</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/80 shadow-sm">
          <CardContent className="flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent/15 text-primary">
              <Receipt className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-2xl font-semibold tabular-nums text-foreground">{openInvoices.length}</p>
              <p className="text-xs text-muted-foreground">Open invoices</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/80 shadow-sm">
          <CardContent className="flex items-center gap-4 p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-primary">
              <Package className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-2xl font-semibold tabular-nums text-foreground">{orders.length}</p>
              <p className="text-xs text-muted-foreground">Total orders</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { href: '/portal/catalog', label: 'Browse catalog', icon: Package },
          { href: '/portal/orders', label: 'All orders', icon: ShoppingBag },
          { href: '/portal/invoices', label: 'Invoices', icon: Receipt },
        ].map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="group flex items-center justify-between rounded-2xl border border-border bg-card px-5 py-4 transition-all hover:border-accent/30 hover:shadow-md"
          >
            <span className="flex items-center gap-3 text-sm font-medium text-foreground">
              <action.icon className="h-4 w-4 text-primary" aria-hidden="true" />
              {action.label}
            </span>
            <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
          </Link>
        ))}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-xl font-semibold text-foreground">Recent orders</h2>
          <Link href="/portal/orders" className="text-sm font-medium text-primary hover:underline">
            View all
          </Link>
        </div>
        {recentOrders.length === 0 ? (
          <OrdersTable orders={[]} canUpdateStatus={false} variant="portal" />
        ) : (
          <OrdersTable orders={recentOrders} canUpdateStatus={false} variant="portal" />
        )}
      </div>

      {recentOrders[0] && (
        <p className="text-xs text-muted-foreground">
          Latest: {recentOrders[0].orderNumber} — {ORDER_STATUS_LABELS[recentOrders[0].status]} ·{' '}
          {formatKes(recentOrders[0].total)}
        </p>
      )}
    </div>
  )
}
