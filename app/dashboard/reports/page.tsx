import Link from 'next/link'
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Download,
  Megaphone,
  Package,
  Route,
  ShoppingCart,
  type LucideIcon,
} from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import type { Role } from '@/lib/roles'
import type { NavGroup } from '@/lib/dashboard-nav'
import { getOpsOverview } from '@/lib/ops-reports'
import { StatCard, StatGrid } from '@/components/dashboard/stat-card'
import { PageIntro } from '@/components/dashboard/page-intro'
import { formatKesCompact } from '@/lib/format-money'

const EXPORTS: { type: string; label: string; hint: string; icon: LucideIcon; section: NavGroup; roles: Role[] }[] = [
  { type: 'sales', label: 'Sales orders', hint: 'Orders with totals & status', icon: ShoppingCart, section: 'fulfil', roles: ['super_admin', 'sales'] },
  { type: 'leads', label: 'Leads pipeline', hint: 'Every lead and its stage', icon: Megaphone, section: 'sell', roles: ['super_admin', 'sales'] },
  { type: 'inventory', label: 'Inventory snapshot', hint: 'Stock on hand by product', icon: Package, section: 'stock', roles: ['super_admin', 'inventory'] },
  { type: 'procurement', label: 'Purchase orders', hint: 'POs and receiving', icon: ClipboardList, section: 'stock', roles: ['super_admin', 'procurement'] },
]

export default async function ReportsPage() {
  const session = await requireRole(['super_admin', 'sales', 'inventory', 'procurement'])
  const role = session.role
  const overview = await getOpsOverview()

  const exports = EXPORTS.filter((e) => role === 'super_admin' || e.roles.includes(role))
  const isSales = role === 'super_admin' || role === 'sales'
  const isStock = role === 'super_admin' || role === 'inventory'
  const isProcurement = role === 'super_admin' || role === 'procurement'

  return (
    <div className="mx-auto max-w-6xl space-y-6 sm:space-y-8">
      <PageIntro
        description={
          <>
            Operations KPIs for {overview.periodLabel}. Money detail lives in{' '}
            <Link href="/dashboard/books" className="font-medium text-leaf underline-offset-2 hover:underline">
              Books
            </Link>
            .
          </>
        }
      />

      <StatGrid cols={3}>
        {isSales && (
          <>
            <div data-section="fulfil" className="contents">
              <StatCard
                label="Orders this month"
                value={String(overview.monthOrderCount)}
                hint={`${formatKesCompact(overview.monthOrderValue)} value`}
                icon={ShoppingCart}
              />
              <StatCard label="Active orders" value={String(overview.orders.active)} icon={CheckCircle2} />
              <StatCard label="Runs in transit" value={String(overview.deliveries.inTransit)} icon={Route} />
            </div>
            <div data-section="sell" className="contents">
              <StatCard label="Leads won" value={String(overview.leads.won)} hint={`of ${overview.leads.total} total`} icon={Megaphone} />
            </div>
          </>
        )}
        {isStock && (
          <div data-section="stock" className="contents">
            <StatCard label="Products (SKUs)" value={String(overview.productStats.total)} icon={Package} />
            <StatCard
              label="Low stock"
              value={String(overview.productStats.lowStock)}
              icon={AlertTriangle}
              emphasis={overview.productStats.lowStock > 0 ? 'attention' : undefined}
            />
          </div>
        )}
        {isProcurement && (
          <div data-section="stock" className="contents">
            <StatCard label="Open POs" value={String(overview.openPurchaseOrders)} icon={ClipboardList} />
          </div>
        )}
      </StatGrid>

      <section className="space-y-3" aria-labelledby="ops-exports">
        <div>
          <h3 id="ops-exports" className="font-heading text-lg font-semibold">
            CSV exports
          </h3>
          <p className="text-sm text-muted-foreground">Up to 500 recent rows per report.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {exports.map((e) => (
            <a
              key={e.type}
              href={`/api/reports/export?type=${e.type}`}
              download
              data-section={e.section}
              className="flex min-h-16 items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm outline-none transition-shadow hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="sec-tile flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                <e.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{e.label}</span>
                <span className="block text-xs text-muted-foreground">{e.hint} · CSV</span>
              </span>
              <Download className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}
