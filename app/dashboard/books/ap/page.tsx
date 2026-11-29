import { requireRole } from '@/lib/rbac'
import { getAccountsPayable } from '@/lib/books'
import { ApTable } from '@/components/dashboard/ap-table'
import { PageIntro } from '@/components/dashboard/page-intro'
import { formatKes } from '@/lib/format-money'

export default async function BooksApPage() {
  await requireRole(['super_admin', 'procurement'])
  const rows = await getAccountsPayable()
  const total = rows.reduce((s, r) => s + r.balance, 0)

  return (
    <div className="space-y-5">
      <PageIntro
        description={
          <>
            We owe <span className="font-semibold text-foreground tabular-nums">{formatKes(total)}</span> on {rows.length}{' '}
            received purchase order{rows.length === 1 ? '' : 's'}.
          </>
        }
      />
      <ApTable rows={rows} />
    </div>
  )
}
