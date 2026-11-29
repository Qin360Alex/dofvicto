import { CheckCircle2, Clock, PackageCheck, Plus, ShoppingCart } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getAllOrders, getOrdersForDriver } from '@/lib/orders'
import { OrdersTable } from '@/components/dashboard/orders-table'
import { PageIntro } from '@/components/dashboard/page-intro'
import { StatCard, StatGrid } from '@/components/dashboard/stat-card'
import type { OrderRow } from '@/lib/order-types'

function summarize(orders: OrderRow[]) {
  return {
    total: orders.length,
    active: orders.filter((o) => !['completed', 'cancelled'].includes(o.status)).length,
    completed: orders.filter((o) => o.status === 'completed').length,
    awaitingStock: orders.filter((o) => o.awaitingStockConfirm && !o.stockDeductedAt).length,
  }
}

export default async function OrdersPage() {
  const session = await requireRole(['super_admin', 'sales', 'delivery'])
  const isDriver = session.role === 'delivery'

  const orders = isDriver ? await getOrdersForDriver(session.user.id) : await getAllOrders()
  const stats = summarize(orders)

  return (
    <div className="mx-auto max-w-6xl space-y-5 sm:space-y-6">
      <PageIntro
        description={
          isDriver
            ? 'Orders on your assigned delivery runs. Update progress from the delivery run.'
            : 'Draft → confirmed → packed → dispatched → delivered → completed.'
        }
        primaryAction={isDriver ? undefined : { href: '/dashboard/orders/new', label: 'New order', icon: Plus }}
      />

      <StatGrid cols={4}>
        <StatCard label={isDriver ? 'My orders' : 'Total orders'} value={String(stats.total)} icon={ShoppingCart} />
        <StatCard label="Active" value={String(stats.active)} hint="Not completed or cancelled" icon={Clock} />
        <StatCard label="Completed" value={String(stats.completed)} icon={CheckCircle2} />
        <StatCard
          label="Awaiting stock confirm"
          value={String(stats.awaitingStock)}
          hint="Delivered, inventory not yet deducted"
          icon={PackageCheck}
          emphasis={stats.awaitingStock > 0 ? 'attention' : undefined}
        />
      </StatGrid>

      <OrdersTable
        orders={orders}
        canUpdateStatus={!isDriver}
        canCreate={!isDriver}
        emptyTitle={isDriver ? 'No orders assigned to you' : undefined}
        emptyDescription={isDriver ? 'When a run is assigned to you, its order appears here.' : undefined}
      />
    </div>
  )
}
