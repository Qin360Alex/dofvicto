import Link from 'next/link'
import {
  ArrowDownLeft,
  ArrowUpRight,
  Landmark,
  Receipt,
  ShoppingCart,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getBooksOverview, getPayments } from '@/lib/books'
import { StatCard } from '@/components/dashboard/stat-card'
import { formatKes } from '@/lib/format-money'
import { Button } from '@/components/ui/button'
import { PaymentsTable } from '@/components/dashboard/payments-table'

export default async function BooksOverviewPage() {
  await requireRole(['super_admin', 'sales', 'procurement', 'inventory'])

  const [overview, recentPayments] = await Promise.all([getBooksOverview(), getPayments(8)])

  return (
    <div className="space-y-8">
      <p className="text-sm text-muted-foreground">
        Period: <span className="font-medium text-foreground">{overview.periodLabel}</span> · Branch:{' '}
        {overview.branch}
      </p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Cash in (month)"
          value={formatKes(overview.cashIn)}
          hint="Customer payments recorded"
          icon={ArrowDownLeft}
        />
        <StatCard
          label="Cash out (month)"
          value={formatKes(overview.cashOut)}
          hint="Suppliers + logged expenses"
          icon={ArrowUpRight}
        />
        <StatCard
          label="Net movement"
          value={formatKes(overview.netMovement)}
          icon={Wallet}
          trend={{
            value: overview.netMovement >= 0 ? 'Positive month' : 'Review expenses & collections',
            positive: overview.netMovement >= 0,
          }}
        />
        <StatCard
          label="AR outstanding"
          value={formatKes(overview.arOutstanding)}
          hint={`Overdue ${formatKes(overview.arOverdue)}`}
          icon={Receipt}
        />
        <StatCard
          label="AP outstanding"
          value={formatKes(overview.apOutstanding)}
          hint="Received POs not fully paid"
          icon={ShoppingCart}
        />
        <StatCard
          label="Est. gross margin"
          value={formatKes(overview.grossMarginEstimate)}
          hint="Revenue − purchases − expenses (month)"
          icon={TrendingUp}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <Button nativeButton={false} render={<Link href="/dashboard/books/expenses/new" />}>
          Record expense
        </Button>
        <Button nativeButton={false} render={<Link href="/dashboard/books/payments/new" />} variant="outline">
          Record payment
        </Button>
        <Button nativeButton={false} render={<Link href="/dashboard/books/ar" />} variant="outline">
          Collect AR
        </Button>
        <Button nativeButton={false} render={<Link href="/dashboard/books/ap" />} variant="outline">
          Pay suppliers
        </Button>
      </div>

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Landmark className="h-5 w-5 text-accent" aria-hidden="true" />
          <h3 className="font-heading text-lg font-semibold">Recent payments</h3>
        </div>
        <PaymentsTable payments={recentPayments} compact />
      </section>
    </div>
  )
}