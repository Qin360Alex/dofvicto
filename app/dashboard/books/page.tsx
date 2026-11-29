import Link from 'next/link'
import {
  ArrowDownLeft,
  ArrowUpRight,
  HandCoins,
  Receipt,
  ShoppingCart,
  TrendingUp,
  Truck,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import type { Role } from '@/lib/roles'
import { getBooksOverview, getPayments } from '@/lib/books'
import { StatCard, StatGrid } from '@/components/dashboard/stat-card'
import { formatKes, formatKesCompact } from '@/lib/format-money'
import { PaymentsTable } from '@/components/dashboard/payments-table'

type Action = { href: string; label: string; hint: string; icon: LucideIcon; roles: Role[] }

const ACTIONS: Action[] = [
  { href: '/dashboard/books/payments/new?type=invoice', label: 'Customer paid', hint: 'Record cash or M-Pesa in', icon: HandCoins, roles: ['super_admin', 'sales'] },
  { href: '/dashboard/books/payments/new?type=po', label: 'Pay supplier', hint: 'Settle a received PO', icon: Truck, roles: ['super_admin', 'procurement'] },
  { href: '/dashboard/books/expenses/new', label: 'Log expense', hint: 'Transport, labour, packaging…', icon: Wallet, roles: ['super_admin', 'procurement', 'inventory'] },
  { href: '/dashboard/books/ar', label: 'Collect AR', hint: 'Who still owes us', icon: Receipt, roles: ['super_admin', 'sales'] },
]

export default async function BooksOverviewPage() {
  const session = await requireRole(['super_admin', 'sales', 'procurement', 'inventory'])
  const role = session.role
  const canSeePayments = role === 'super_admin' || role === 'sales' || role === 'procurement'

  const [overview, recentPayments] = await Promise.all([
    getBooksOverview(),
    canSeePayments ? getPayments(8) : Promise.resolve([]),
  ])
  const actions = ACTIONS.filter((a) => a.roles.includes(role))

  return (
    <div className="space-y-6 sm:space-y-8">
      <p className="text-sm text-muted-foreground">
        <span className="font-medium text-foreground">{overview.periodLabel}</span> · {overview.branch} branch
      </p>

      {actions.length > 0 && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {actions.map((a) => (
            <Link
              key={a.href}
              href={a.href}
              className="group flex min-h-16 items-center gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm outline-none transition-shadow hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50 sm:p-4"
            >
              <span className="sec-tile flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                <a.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-foreground">{a.label}</span>
                <span className="block truncate text-xs text-muted-foreground">{a.hint}</span>
              </span>
            </Link>
          ))}
        </div>
      )}

      <section aria-labelledby="month-heading" className="space-y-3">
        <h3 id="month-heading" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          This month
        </h3>
        <StatGrid cols={3}>
          <StatCard label="Cash in" value={formatKesCompact(overview.cashIn)} hint={formatKes(overview.cashIn)} icon={ArrowDownLeft} />
          <StatCard label="Cash out" value={formatKesCompact(overview.cashOut)} hint="Suppliers + expenses" icon={ArrowUpRight} />
          <StatCard
            label="Net movement"
            value={formatKesCompact(overview.netMovement)}
            icon={Wallet}
            trend={{
              value: overview.netMovement >= 0 ? 'Positive month' : 'Review expenses & collections',
              positive: overview.netMovement >= 0,
            }}
          />
          <StatCard
            label="Owed to us (AR)"
            value={formatKesCompact(overview.arOutstanding)}
            hint={overview.arOverdue > 0 ? `${formatKes(overview.arOverdue)} overdue` : 'Nothing overdue'}
            icon={Receipt}
            emphasis={overview.arOverdue > 0 ? 'attention' : undefined}
            href={role === 'super_admin' || role === 'sales' ? '/dashboard/books/ar' : undefined}
          />
          <StatCard
            label="We owe (AP)"
            value={formatKesCompact(overview.apOutstanding)}
            hint="Received POs not fully paid"
            icon={ShoppingCart}
            href={role === 'super_admin' || role === 'procurement' ? '/dashboard/books/ap' : undefined}
          />
          <StatCard
            label="Est. gross margin"
            value={formatKesCompact(overview.grossMarginEstimate)}
            hint="Revenue − purchases − expenses"
            icon={TrendingUp}
          />
        </StatGrid>
      </section>

      {canSeePayments && (
        <section className="space-y-3" aria-labelledby="recent-payments">
          <div className="flex items-center justify-between gap-2">
            <h3 id="recent-payments" className="font-heading text-lg font-semibold">
              Recent payments
            </h3>
            <Link href="/dashboard/books/payments" className="text-sm font-medium text-leaf hover:underline">
              View all
            </Link>
          </div>
          <PaymentsTable payments={recentPayments} compact />
        </section>
      )}
    </div>
  )
}
