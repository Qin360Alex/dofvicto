import { requireRole } from '@/lib/rbac'
import { getAccountsReceivable } from '@/lib/books'
import { ArTable } from '@/components/dashboard/ar-table'
import { PageIntro } from '@/components/dashboard/page-intro'
import { formatKes } from '@/lib/format-money'

export default async function BooksArPage() {
  await requireRole(['super_admin', 'sales'])
  const rows = await getAccountsReceivable()
  const total = rows.reduce((s, r) => s + r.balance, 0)
  const overdue = rows.filter((r) => r.overdue)
  const overdueTotal = overdue.reduce((s, r) => s + r.balance, 0)

  return (
    <div className="space-y-5">
      <PageIntro
        description={
          <>
            Outstanding <span className="font-semibold text-foreground tabular-nums">{formatKes(total)}</span> across{' '}
            {rows.length} invoice{rows.length === 1 ? '' : 's'}
            {overdue.length > 0 && (
              <>
                {' · '}
                <span className="font-semibold text-red-700 tabular-nums">{formatKes(overdueTotal)} overdue</span>
              </>
            )}
          </>
        }
      />
      <ArTable rows={rows} />
    </div>
  )
}
