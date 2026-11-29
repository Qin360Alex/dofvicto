import { Download, FileSpreadsheet } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import type { Role } from '@/lib/roles'
import { getBooksOverview } from '@/lib/books'
import { formatKes } from '@/lib/format-money'
import { PageIntro } from '@/components/dashboard/page-intro'

const EXPORTS: { type: string; label: string; hint: string; roles: Role[] }[] = [
  { type: 'payments', label: 'Payments ledger', hint: 'All money in and out', roles: ['super_admin', 'sales', 'procurement'] },
  { type: 'ar', label: 'Accounts receivable', hint: 'Open customer balances', roles: ['super_admin', 'sales'] },
  { type: 'ap', label: 'Accounts payable', hint: 'Open supplier balances', roles: ['super_admin', 'procurement'] },
  { type: 'expenses', label: 'Expenses', hint: 'Running costs by category', roles: ['super_admin', 'procurement', 'inventory'] },
]

export default async function BooksReportsPage() {
  const session = await requireRole(['super_admin', 'sales', 'procurement', 'inventory'])
  const overview = await getBooksOverview()
  const exports = EXPORTS.filter((e) => e.roles.includes(session.role))

  const snapshot = [
    { label: 'Cash in', value: overview.cashIn },
    { label: 'Cash out', value: overview.cashOut },
    { label: 'Expenses logged', value: overview.expensesTotal },
    { label: 'Est. gross margin', value: overview.grossMarginEstimate },
  ]

  return (
    <div className="space-y-6">
      <PageIntro description="CSV (UTF-8) files for your accountant — open in Excel or Google Sheets." />

      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm" aria-labelledby="snapshot-heading">
        <h3 id="snapshot-heading" className="border-b border-border bg-muted/30 px-4 py-3 text-sm font-semibold sm:px-5">
          Month snapshot · {overview.periodLabel}
        </h3>
        <dl className="grid grid-cols-2 sm:grid-cols-4 sm:divide-x sm:divide-border">
          {snapshot.map((s) => (
            <div key={s.label} className="px-4 py-3 sm:px-5 sm:py-4">
              <dt className="text-xs text-muted-foreground">{s.label}</dt>
              <dd className="mt-0.5 font-semibold tabular-nums">{formatKes(s.value)}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="space-y-3" aria-labelledby="exports-heading">
        <h3 id="exports-heading" className="flex items-center gap-2 font-heading text-lg font-semibold">
          <FileSpreadsheet className="sec-text h-5 w-5" aria-hidden="true" />
          Download
        </h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {exports.map((ex) => (
            <a
              key={ex.type}
              href={`/api/books/export?type=${ex.type}`}
              download
              className="flex min-h-16 items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm outline-none transition-shadow hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="sec-tile flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                <Download className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold">{ex.label}</span>
                <span className="block text-xs text-muted-foreground">{ex.hint} · CSV</span>
              </span>
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}
