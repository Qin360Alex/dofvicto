import Link from 'next/link'
import { Plus, ShoppingCart } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getAllOrders, getOrderStats } from '@/lib/orders'
import { OrdersTable } from '@/components/dashboard/orders-table'
import { StatCard } from '@/components/dashboard/stat-card'
import { Button } from '@/components/ui/button'

export default async function OrdersPage() {
  await requireRole(['super_admin', 'sales', 'delivery'])
  const [orders, stats] = await Promise.all([getAllOrders(), getOrderStats()])

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-accent">
            <ShoppingCart className="h-5 w-5" aria-hidden="true" />
            <span className="text-sm font-semibold uppercase tracking-wider">Fulfillment</span>
          </div>
          <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">Orders</h2>
          <p className="mt-1 text-sm text-muted-foreground">Draft → confirmed → delivered → completed</p>
        </div>
        <Button nativeButton={false} render={<Link href="/dashboard/orders/new" />}>
          <Plus className="h-4 w-4" />
          New order
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total orders" value={String(stats.total)} icon={ShoppingCart} />
        <StatCard label="Active" value={String(stats.active)} icon={ShoppingCart} />
        <StatCard label="Completed" value={String(stats.completed)} icon={ShoppingCart} />
      </div>

      <OrdersTable orders={orders} />
    </div>
  )
}
