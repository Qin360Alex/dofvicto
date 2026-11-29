import Link from 'next/link'
import {
  Package,
  Warehouse,
  Users,
  TrendingUp,
  ArrowRight,
  Sprout,
  AlertTriangle,
  Megaphone,
  ShoppingCart,
  FileText,
  PackageCheck,
} from 'lucide-react'
import { StatCard } from '@/components/dashboard/stat-card'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { requireStaffSession, getRoleGreeting } from '@/lib/rbac'
import { ROLE_LABELS } from '@/lib/roles'
import { db } from '@/lib/db'
import { products, user as userTable } from '@/lib/db/schema'
import { sql, inArray } from 'drizzle-orm'
import { getLowStockProducts } from '@/lib/products'
import { getLeadStats } from '@/lib/leads'
import { getCustomerCount } from '@/lib/customers'
import { getOrderStats, getOrdersAwaitingStockConfirm } from '@/lib/orders'
import { LowStockPanel } from '@/components/dashboard/low-stock-panel'

export default async function DashboardPage() {
  const session = await requireStaffSession()
  const { role } = session

  const showCrm = role === 'super_admin' || role === 'sales'
  const showStockQueue =
    role === 'super_admin' || role === 'inventory' || role === 'sales'

  const [productStats, teamCount, lowStock, leadStats, customerCount, orderStats, stockQueue] =
    await Promise.all([
    db
      .select({
        total: sql<number>`count(*)::int`,
        active: sql<number>`count(*) filter (where ${products.isActive} = true)::int`,
        lowStock: sql<number>`count(*) filter (where ${products.stockQty}::numeric <= ${products.reorderLevel}::numeric)::int`,
      })
      .from(products),
    role === 'super_admin'
      ? db
          .select({ count: sql<number>`count(*)::int` })
          .from(userTable)
          .where(
            inArray(userTable.role, [
              'super_admin',
              'inventory',
              'procurement',
              'sales',
              'delivery',
            ]),
          )
      : Promise.resolve([{ count: 0 }]),
    role === 'super_admin' || role === 'inventory'
      ? getLowStockProducts()
      : Promise.resolve([]),
    showCrm ? getLeadStats() : Promise.resolve({ total: 0, newCount: 0, active: 0, won: 0 }),
    showCrm ? getCustomerCount() : Promise.resolve(0),
    showCrm ? getOrderStats() : Promise.resolve({ total: 0, active: 0, completed: 0, awaitingStockConfirm: 0 }),
    showStockQueue ? getOrdersAwaitingStockConfirm() : Promise.resolve([]),
  ])

  const stats = productStats[0] ?? { total: 0, active: 0, lowStock: 0 }
  const staffCount = teamCount[0]?.count ?? 0

  const quickActions = [
    {
      label: 'Manage team',
      href: '/dashboard/users',
      icon: Users,
      roles: ['super_admin'] as const,
      description: 'Invite staff and assign roles',
    },
    {
      label: 'Manage products',
      href: '/dashboard/products',
      icon: Package,
      roles: ['super_admin', 'inventory', 'sales'] as const,
      description: 'Catalog synced with the public website',
    },
    {
      label: 'Record stock',
      href: '/dashboard/inventory',
      icon: Warehouse,
      roles: ['super_admin', 'inventory'] as const,
      description: 'Movements, ledger & low-stock alerts',
    },
    {
      label: 'Lead pipeline',
      href: '/dashboard/leads',
      icon: Megaphone,
      roles: ['super_admin', 'sales'] as const,
      description: 'Website quotes & sales follow-ups',
    },
    {
      label: 'Customers',
      href: '/dashboard/customers',
      icon: Users,
      roles: ['super_admin', 'sales'] as const,
      description: 'Segments, contacts & won conversions',
    },
    {
      label: 'Quotations',
      href: '/dashboard/quotations',
      icon: FileText,
      roles: ['super_admin', 'sales'] as const,
      description: 'Email branded quotes to buyers',
    },
    {
      label: 'Orders',
      href: '/dashboard/orders',
      icon: ShoppingCart,
      roles: ['super_admin', 'sales'] as const,
      description: 'Confirm → pack → deliver workflow',
    },
  ].filter((a) => a.roles.some((r) => r === role))

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-2xl bg-primary px-6 py-8 text-primary-foreground sm:px-8">
        <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-accent/20 blur-2xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Badge className="mb-3 border-0 bg-primary-foreground/15 text-primary-foreground hover:bg-primary-foreground/15">
              {ROLE_LABELS[role]}
            </Badge>
            <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              Good day, {session.user.name.split(' ')[0]}
            </h2>
            <p className="mt-1 max-w-lg text-sm text-primary-foreground/75">
              {getRoleGreeting(role)}
            </p>
          </div>
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary-foreground/10">
            <Sprout className="h-7 w-7 text-accent" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Products in catalog"
          value={String(stats.total)}
          hint={`${stats.active} active listings`}
          icon={Package}
        />
        <StatCard
          label="Low stock items"
          value={String(stats.lowStock)}
          hint="Below reorder level"
          icon={AlertTriangle}
          className={stats.lowStock > 0 ? 'border-amber-200/80' : undefined}
        />
        {showCrm ? (
          <StatCard
            label="Active leads"
            value={String(leadStats.active)}
            hint={`${leadStats.newCount} new · ${leadStats.won} won`}
            icon={TrendingUp}
          />
        ) : (
          <StatCard label="Pipeline" value="—" hint="Sales CRM" icon={TrendingUp} />
        )}
        {role === 'super_admin' && (
          <StatCard
            label="Team members"
            value={String(staffCount)}
            hint="Staff with portal access"
            icon={Users}
          />
        )}
      </div>

      {/* Quick actions */}
      <div>
        <h3 className="mb-4 font-heading text-lg font-semibold text-foreground">Quick actions</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quickActions.map((action) => {
            const Icon = action.icon
            return (
              <Card key={action.label} className="transition-shadow hover:shadow-md">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/8 text-primary">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                  </div>
                  <CardTitle className="text-base">{action.label}</CardTitle>
                  <CardDescription>{action.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    nativeButton={false}
                    render={<Link href={action.href} />}
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    Open
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>

      {(role === 'super_admin' || role === 'inventory') && lowStock.length > 0 && (
        <LowStockPanel items={lowStock} />
      )}

      {showStockQueue && stockQueue.length > 0 && (
        <Card className="border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <PackageCheck className="h-4 w-4 text-amber-700 dark:text-amber-300" aria-hidden="true" />
              Confirm stock after delivery
            </CardTitle>
            <CardDescription>
              {stockQueue.length} order{stockQueue.length === 1 ? '' : 's'} delivered — deduct inventory to close them out.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <ul className="divide-y divide-border rounded-xl border border-border bg-card/80 text-sm">
              {stockQueue.slice(0, 5).map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3 px-3 py-2">
                  <span className="font-medium">{o.orderNumber}</span>
                  <span className="text-muted-foreground">{o.customerName}</span>
                  <Button
                    nativeButton={false}
                    render={<Link href={`/dashboard/orders/${o.id}`} />}
                    variant="outline"
                    size="sm"
                  >
                    Review
                  </Button>
                </li>
              ))}
            </ul>
            {stockQueue.length > 5 && (
              <p className="text-xs text-muted-foreground">+ {stockQueue.length - 5} more in the orders list</p>
            )}
          </CardContent>
        </Card>
      )}

      {showCrm && (
        <Card className="border-accent/20 bg-accent/[0.03]">
          <CardHeader>
            <CardTitle className="text-base">Sales snapshot</CardTitle>
            <CardDescription>
              {leadStats.total} leads · {customerCount} customers · {orderStats.active} active orders
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button
              nativeButton={false}
              render={<Link href="/dashboard/leads" />}
              variant="outline"
              size="sm"
            >
              Open pipeline
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              nativeButton={false}
              render={<Link href="/dashboard/customers" />}
              variant="outline"
              size="sm"
            >
              View customers
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
