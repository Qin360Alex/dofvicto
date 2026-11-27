import Link from 'next/link'
import { BarChart3, Download, Package, ShoppingCart, ClipboardList, Megaphone } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import type { Role } from '@/lib/roles'
import { getOpsOverview } from '@/lib/ops-reports'
import { StatCard } from '@/components/dashboard/stat-card'
import { formatKes } from '@/lib/format-money'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const EXPORTS = [
  { type: 'sales', label: 'Sales orders', icon: ShoppingCart, roles: ['super_admin', 'sales'] },
  { type: 'inventory', label: 'Inventory snapshot', icon: Package, roles: ['super_admin', 'inventory'] },
  { type: 'procurement', label: 'Purchase orders', icon: ClipboardList, roles: ['super_admin', 'procurement'] },
  { type: 'leads', label: 'Leads pipeline', icon: Megaphone, roles: ['super_admin', 'sales'] },
] as const

export default async function ReportsPage() {
  const session = await requireRole(['super_admin', 'sales', 'inventory', 'procurement'])
  const role = session.role as Role
  const overview = await getOpsOverview()

  const exports = EXPORTS.filter(
    (e) => role === 'super_admin' || (e.roles as readonly Role[]).includes(role),
  )

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <div className="mb-2 flex items-center gap-2 text-accent">
          <BarChart3 className="h-5 w-5" aria-hidden="true" />
          <span className="text-sm font-semibold uppercase tracking-wider">Operations</span>
        </div>
        <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">Reports</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          KPIs for {overview.periodLabel}. Finance detail lives in{' '}
          <Link href="/dashboard/books" className="text-accent underline-offset-2 hover:underline">
            Books
          </Link>
          .
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(role === 'super_admin' || role === 'sales') && (
          <>
            <StatCard
              label="Orders this month"
              value={String(overview.monthOrderCount)}
              hint={formatKes(overview.monthOrderValue)}
              icon={ShoppingCart}
            />
            <StatCard label="Active orders" value={String(overview.orders.active)} icon={ShoppingCart} />
            <StatCard label="Deliveries in transit" value={String(overview.deliveries.inTransit)} icon={ShoppingCart} />
            <StatCard label="Leads (won)" value={String(overview.leads.won)} hint={`${overview.leads.total} total`} icon={Megaphone} />
          </>
        )}
        {(role === 'super_admin' || role === 'inventory') && (
          <>
            <StatCard label="SKUs" value={String(overview.productStats.total)} icon={Package} />
            <StatCard label="Low stock" value={String(overview.productStats.lowStock)} icon={Package} />
          </>
        )}
        {(role === 'super_admin' || role === 'procurement') && (
          <StatCard label="Open POs" value={String(overview.openPurchaseOrders)} icon={ClipboardList} />
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">CSV exports</CardTitle>
          <CardDescription>Download up to 500 recent rows per report type.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          {exports.map((e) => (
            <Button key={e.type} nativeButton={false} render={<a href={`/api/reports/export?type=${e.type}`} />} variant="outline" size="sm">
              <e.icon className="h-4 w-4" />
              <Download className="h-3.5 w-3.5 opacity-60" />
              {e.label}
            </Button>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}