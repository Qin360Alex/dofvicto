import Link from 'next/link'
import {
  ShieldCheck,
  Send,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  FileText,
  HandCoins,
  Megaphone,
  Package,
  PackageCheck,
  Plus,
  Receipt,
  ShoppingCart,
  Truck,
  Users,
  Wallet,
  Warehouse,
  type LucideIcon,
} from 'lucide-react'
import { StatCard, StatGrid } from '@/components/dashboard/stat-card'
import { DeliveriesTable } from '@/components/dashboard/deliveries-table'
import { requireStaffSession, getRoleGreeting } from '@/lib/rbac'
import { ROLE_LABELS, type Role } from '@/lib/roles'
import type { NavGroup } from '@/lib/dashboard-nav'
import { db } from '@/lib/db'
import { products, user as userTable } from '@/lib/db/schema'
import { sql, inArray } from 'drizzle-orm'
import { getLowStockProducts } from '@/lib/products'
import { getLeadStats } from '@/lib/leads'
import { getCustomerCount } from '@/lib/customers'
import { getOrderStats, getOrdersAwaitingStockConfirm, getOrdersReadyToInvoice } from '@/lib/orders'
import { getDeliveriesForStaff, getDeliveryStats } from '@/lib/deliveries'
import { getBooksOverview } from '@/lib/books'
import { getPOStats } from '@/lib/purchase-orders'
import { getEtimsQueue } from '@/lib/etims-queue'
import { formatKes, formatKesCompact } from '@/lib/format-money'
import { STAFF_ROLES } from '@/lib/roles'
import { cn } from '@/lib/utils'

type Attention = { label: string; detail: string; href: string; icon: LucideIcon; section: NavGroup; tone?: 'danger' }
type QuickAction = { label: string; href: string; icon: LucideIcon; section: NavGroup; roles: Role[] }

const QUICK_ACTIONS: QuickAction[] = [
  { label: 'New order', href: '/dashboard/orders/new', icon: ShoppingCart, section: 'fulfil', roles: ['super_admin', 'sales'] },
  { label: 'New quotation', href: '/dashboard/quotations/new', icon: FileText, section: 'sell', roles: ['super_admin', 'sales'] },
  { label: 'Add customer', href: '/dashboard/customers/new', icon: Users, section: 'sell', roles: ['super_admin', 'sales'] },
  { label: 'Customer paid', href: '/dashboard/books/payments/new?type=invoice', icon: HandCoins, section: 'money', roles: ['super_admin', 'sales'] },
  { label: 'Record stock', href: '/dashboard/inventory', icon: Warehouse, section: 'stock', roles: ['super_admin', 'inventory'] },
  { label: 'Add product', href: '/dashboard/products/new', icon: Package, section: 'stock', roles: ['super_admin', 'inventory'] },
  { label: 'New purchase order', href: '/dashboard/procurement/new', icon: ClipboardList, section: 'stock', roles: ['super_admin', 'procurement'] },
  { label: 'Pay supplier', href: '/dashboard/books/payments/new?type=po', icon: Truck, section: 'money', roles: ['super_admin', 'procurement'] },
  { label: 'Log expense', href: '/dashboard/books/expenses/new', icon: Wallet, section: 'money', roles: ['super_admin', 'procurement', 'inventory'] },
  { label: 'My deliveries', href: '/dashboard/deliveries', icon: Truck, section: 'fulfil', roles: ['delivery'] },
]

function greeting() {
  const hour = Number(
    new Intl.DateTimeFormat('en-KE', { hour: 'numeric', hour12: false, timeZone: 'Africa/Nairobi' }).format(new Date()),
  )
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export default async function DashboardPage() {
  const session = await requireStaffSession()
  const { role } = session

  const isAdmin = role === 'super_admin'
  const isSales = isAdmin || role === 'sales'
  const isStock = isAdmin || role === 'inventory'
  const isProcurement = isAdmin || role === 'procurement'
  const isDriver = role === 'delivery'
  const canConfirmStock = isSales || role === 'inventory'
  const seesBooks = !isDriver

  const [
    productStats,
    teamCount,
    lowStock,
    leadStats,
    customerCount,
    orderStats,
    stockQueue,
    readyToInvoice,
    books,
    poStats,
    myRuns,
    deliveryStats,
    etims,
  ] = await Promise.all([
    isStock
      ? db
          .select({
            total: sql<number>`count(*)::int`,
            active: sql<number>`count(*) filter (where ${products.isActive} = true)::int`,
          })
          .from(products)
      : Promise.resolve([{ total: 0, active: 0 }]),
    isAdmin
      ? db.select({ count: sql<number>`count(*)::int` }).from(userTable).where(inArray(userTable.role, [...STAFF_ROLES]))
      : Promise.resolve([{ count: 0 }]),
    isStock ? getLowStockProducts() : Promise.resolve([]),
    isSales ? getLeadStats() : Promise.resolve({ total: 0, newCount: 0, active: 0, won: 0 }),
    isSales ? getCustomerCount() : Promise.resolve(0),
    isSales ? getOrderStats() : Promise.resolve({ total: 0, active: 0, completed: 0, awaitingStockConfirm: 0 }),
    canConfirmStock ? getOrdersAwaitingStockConfirm() : Promise.resolve([]),
    isSales ? getOrdersReadyToInvoice(50) : Promise.resolve([]),
    seesBooks ? getBooksOverview() : Promise.resolve(null),
    isProcurement ? getPOStats() : Promise.resolve({ total: 0, open: 0, received: 0 }),
    isDriver ? getDeliveriesForStaff(role, session.user.id) : Promise.resolve([]),
    isAdmin ? getDeliveryStats() : Promise.resolve({ total: 0, active: 0, inTransit: 0, delivered: 0 }),
    isSales ? getEtimsQueue().then((q) => q.counts) : Promise.resolve(null),
  ])

  const stats = productStats[0] ?? { total: 0, active: 0 }
  const staffCount = teamCount[0]?.count ?? 0
  const activeRuns = myRuns.filter((d) => !['delivered', 'cancelled'].includes(d.status))

  // ── What needs a human today, by role ──
  const attention: Attention[] = []
  if (isDriver && activeRuns.length > 0) {
    attention.push({ label: 'Open delivery runs', detail: `${activeRuns.length} to complete`, href: '/dashboard/deliveries', icon: Truck, section: 'fulfil' })
  }
  if (isSales && leadStats.newCount > 0) {
    attention.push({ label: 'New leads to contact', detail: `${leadStats.newCount} waiting`, href: '/dashboard/leads', icon: Megaphone, section: 'sell' })
  }
  if (canConfirmStock && stockQueue.length > 0) {
    attention.push({ label: 'Confirm stock after delivery', detail: `${stockQueue.length} order${stockQueue.length === 1 ? '' : 's'}`, href: '#stock-queue', icon: PackageCheck, section: 'fulfil' })
  }
  if (isSales && readyToInvoice.length > 0) {
    attention.push({ label: 'Orders ready to invoice', detail: `${readyToInvoice.length} without an invoice`, href: '/dashboard/invoices', icon: Receipt, section: 'money' })
  }
  if (etims && etims.submit + etims.signed > 0) {
    attention.push({
      label: 'Invoices to put through eTIMS',
      detail: `${etims.submit} to key in · ${etims.signed} awaiting signed copy`.replace(/^0 to key in · /, '').replace(/ · 0 awaiting signed copy$/, ''),
      href: etims.submit > 0 ? '/dashboard/etims?tab=submit' : '/dashboard/etims?tab=signed',
      icon: ShieldCheck,
      section: 'money',
    })
  }
  if (etims && etims.ready + etims.docs > 0) {
    attention.push({
      label: 'Signed invoices to send',
      detail: etims.docs > 0 ? `${etims.ready} ready · ${etims.docs} missing documents` : `${etims.ready} ready for the buyer`,
      href: etims.ready > 0 ? '/dashboard/etims?tab=ready' : '/dashboard/etims?tab=docs',
      icon: Send,
      section: 'money',
    })
  }
  if (isSales && books && books.arOverdue > 0) {
    attention.push({ label: 'Overdue payments', detail: `${formatKes(books.arOverdue)} to collect`, href: '/dashboard/books/ar', icon: AlertTriangle, section: 'money', tone: 'danger' })
  }
  if (isStock && lowStock.length > 0) {
    attention.push({ label: 'Low stock', detail: `${lowStock.length} product${lowStock.length === 1 ? '' : 's'} at reorder level`, href: '/dashboard/inventory', icon: AlertTriangle, section: 'stock' })
  }
  if (isProcurement && poStats.open > 0) {
    attention.push({ label: 'Open purchase orders', detail: `${poStats.open} not yet received`, href: '/dashboard/procurement', icon: ClipboardList, section: 'stock' })
  }
  if (isProcurement && books && books.apOutstanding > 0) {
    attention.push({ label: 'Supplier balances', detail: `${formatKes(books.apOutstanding)} owed`, href: '/dashboard/books/ap', icon: Truck, section: 'money' })
  }

  const quickActions = QUICK_ACTIONS.filter((a) => a.roles.includes(role))
  const firstName = session.user.name.split(' ')[0] || session.user.name
  const today = new Intl.DateTimeFormat('en-KE', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Africa/Nairobi' }).format(new Date())

  return (
    <div className="mx-auto max-w-6xl space-y-6 sm:space-y-8">
      {/* Greeting */}
      <section className="relative overflow-hidden rounded-2xl bg-primary px-5 py-5 text-primary-foreground sm:px-8 sm:py-7">
        <div className="pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full bg-accent/20 blur-2xl" aria-hidden="true" />
        <div className="relative">
          <p className="text-xs font-medium text-primary-foreground/70">
            {today} · {ROLE_LABELS[role]}
          </p>
          <h2 className="mt-1 font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            {greeting()}, {firstName}
          </h2>
          <p className="mt-1 max-w-lg text-sm text-primary-foreground/75">{getRoleGreeting(role)}</p>
        </div>
      </section>

      {/* Needs attention */}
      <section aria-labelledby="attention-heading" className="space-y-3">
        <h3 id="attention-heading" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Needs attention
        </h3>
        {attention.length === 0 ? (
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/50 px-4 py-4 text-sm">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
            <p className="text-emerald-900">All clear — nothing is waiting on you right now.</p>
          </div>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            {attention.map((a) => (
              <li key={a.label} data-section={a.section}>
                <Link
                  href={a.href}
                  className="flex min-h-16 items-center gap-3 px-4 py-3 outline-none transition-colors hover:bg-muted/30 focus-visible:bg-muted/40 sm:px-5"
                >
                  <span
                    className={cn(
                      'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                      a.tone === 'danger' ? 'bg-red-50 text-red-700' : 'sec-tile',
                    )}
                  >
                    <a.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-foreground">{a.label}</span>
                    <span className="block truncate text-xs text-muted-foreground">{a.detail}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground/60" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Driver: today's runs */}
      {isDriver && (
        <section aria-labelledby="runs-heading" className="space-y-3" data-section="fulfil">
          <div className="flex items-center justify-between">
            <h3 id="runs-heading" className="font-heading text-lg font-semibold">
              My open runs
            </h3>
            <Link href="/dashboard/deliveries" className="text-sm font-medium text-leaf hover:underline">
              All runs
            </Link>
          </div>
          <DeliveriesTable deliveries={activeRuns.slice(0, 6)} role={role} />
        </section>
      )}

      {/* KPIs */}
      {!isDriver && (
        <section aria-labelledby="kpi-heading" className="space-y-3">
          <h3 id="kpi-heading" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            At a glance
          </h3>
          <StatGrid cols={4}>
            {isSales && (
              <div data-section="sell" className="contents">
                <StatCard label="Active leads" value={String(leadStats.active)} hint={`${leadStats.newCount} new · ${leadStats.won} won`} icon={Megaphone} href="/dashboard/leads" />
                <StatCard label="Customers" value={String(customerCount)} icon={Users} href="/dashboard/customers" />
              </div>
            )}
            {isSales && (
              <div data-section="fulfil" className="contents">
                <StatCard label="Active orders" value={String(orderStats.active)} hint={`${orderStats.completed} completed`} icon={ShoppingCart} href="/dashboard/orders" />
              </div>
            )}
            {books && (
              <div data-section="money" className="contents">
                <StatCard label="Cash in this month" value={formatKesCompact(books.cashIn)} hint={formatKes(books.cashIn)} icon={HandCoins} href="/dashboard/books" />
              </div>
            )}
            {isStock && (
              <div data-section="stock" className="contents">
                <StatCard label="Live products" value={String(stats.active)} hint={`${stats.total} in catalog`} icon={Package} href="/dashboard/products" />
                <StatCard
                  label="Low stock"
                  value={String(lowStock.length)}
                  hint="At or below reorder level"
                  icon={AlertTriangle}
                  emphasis={lowStock.length > 0 ? 'attention' : undefined}
                  href="/dashboard/inventory"
                />
              </div>
            )}
            {isProcurement && (
              <div data-section="stock" className="contents">
                <StatCard label="Open POs" value={String(poStats.open)} hint={`${poStats.received} received`} icon={ClipboardList} href="/dashboard/procurement" />
              </div>
            )}
            {isProcurement && books && (
              <div data-section="money" className="contents">
                <StatCard label="We owe suppliers" value={formatKesCompact(books.apOutstanding)} icon={Truck} href={role === 'procurement' || isAdmin ? '/dashboard/books/ap' : undefined} />
              </div>
            )}
            {isAdmin && (
              <>
                <div data-section="fulfil" className="contents">
                  <StatCard label="Runs in transit" value={String(deliveryStats.inTransit)} hint={`${deliveryStats.active} open runs`} icon={Truck} href="/dashboard/deliveries" />
                </div>
                <div data-section="manage" className="contents">
                  <StatCard label="Team members" value={String(staffCount)} icon={Users} href="/dashboard/users" />
                </div>
              </>
            )}
          </StatGrid>
        </section>
      )}

      {/* Stock confirmation queue */}
      {canConfirmStock && stockQueue.length > 0 && (
        <section id="stock-queue" aria-labelledby="stock-queue-heading" className="scroll-mt-24 space-y-3" data-section="fulfil">
          <div>
            <h3 id="stock-queue-heading" className="font-heading text-lg font-semibold">
              Confirm stock after delivery
            </h3>
            <p className="text-sm text-muted-foreground">Delivered orders — deduct inventory to close them out.</p>
          </div>
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-amber-300/60 bg-card shadow-sm">
            {stockQueue.slice(0, 6).map((o) => (
              <li key={o.id}>
                <Link
                  href={`/dashboard/orders/${o.id}`}
                  className="flex min-h-14 items-center gap-3 px-4 py-3 outline-none hover:bg-muted/30 focus-visible:bg-muted/40 sm:px-5"
                >
                  <PackageCheck className="h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{o.orderNumber}</span>
                    <span className="block truncate text-xs text-muted-foreground">{o.customerName}</span>
                  </span>
                  <span className="text-sm font-medium text-leaf">Review</span>
                </Link>
              </li>
            ))}
          </ul>
          {stockQueue.length > 6 && <p className="text-xs text-muted-foreground">+ {stockQueue.length - 6} more</p>}
        </section>
      )}

      {/* Quick actions */}
      {quickActions.length > 0 && !isDriver && (
        <section aria-labelledby="quick-heading" className="space-y-3">
          <h3 id="quick-heading" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Quick actions
          </h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {quickActions.map((a) => (
              <Link
                key={a.href}
                href={a.href}
                data-section={a.section}
                className="flex min-h-14 items-center gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm outline-none transition-shadow hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span className="sec-tile flex h-9 w-9 shrink-0 items-center justify-center rounded-xl">
                  <a.icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 text-sm font-medium leading-tight">{a.label}</span>
                <Plus className="ml-auto h-4 w-4 shrink-0 text-muted-foreground/50" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
