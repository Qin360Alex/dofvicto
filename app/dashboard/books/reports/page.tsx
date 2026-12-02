import { FileSpreadsheet } from 'lucide-react'
import { BooksExportPanel } from '@/components/dashboard/books-export-panel'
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
      <PageIntro description="Branded Excel workbooks (with totals and filters) or plain CSV for your accountant. Pick a period, then download." />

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

      <section className="space-y-3" aria-labelledby="exports-heading" data-guide="books-exports">
        <h3 id="exports-heading" className="flex items-center gap-2 font-heading text-lg font-semibold">
          <FileSpreadsheet className="sec-text h-5 w-5" aria-hidden="true" />
          Download
        </h3>
        <BooksExportPanel exports={exports.map(({ type, label, hint }) => ({ type, label, hint }))} />
      </section>
    </div>
  )
}
