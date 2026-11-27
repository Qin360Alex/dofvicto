import Link from 'next/link'
import { FileSpreadsheet } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getBooksOverview } from '@/lib/books'
import { formatKes } from '@/lib/format-money'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default async function BooksReportsPage() {
  await requireRole(['super_admin', 'sales', 'procurement', 'inventory'])
  const overview = await getBooksOverview()

  const exports = [
    { type: 'expenses', label: 'Expenses (CSV)' },
    { type: 'payments', label: 'Payments ledger (CSV)' },
    { type: 'ar', label: 'Accounts receivable (CSV)' },
    { type: 'ap', label: 'Accounts payable (CSV)' },
  ] as const

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Month snapshot · {overview.periodLabel}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
          <p>
            Cash in: <strong>{formatKes(overview.cashIn)}</strong>
          </p>
          <p>
            Cash out: <strong>{formatKes(overview.cashOut)}</strong>
          </p>
          <p>
            Expenses logged: <strong>{formatKes(overview.expensesTotal)}</strong>
          </p>
          <p>
            Est. gross margin: <strong>{formatKes(overview.grossMarginEstimate)}</strong>
          </p>
        </CardContent>
      </Card>

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="h-5 w-5 text-accent" aria-hidden="true" />
          <h3 className="font-heading text-lg font-semibold">Export for your accountant</h3>
        </div>
        <p className="text-sm text-muted-foreground">
          Downloads are CSV (UTF-8) for Nairobi branch operations. Open in Excel or share with your bookkeeper.
        </p>
        <div className="flex flex-wrap gap-2">
          {exports.map((ex) => (
            <Button
              key={ex.type}
              nativeButton={false}
              render={<Link href={`/api/books/export?type=${ex.type}`} />}
              variant="outline"
            >
              {ex.label}
            </Button>
          ))}
        </div>
      </section>
    </div>
  )
}