import { requireRole } from '@/lib/rbac'
import { getAccountsReceivable } from '@/lib/books'
import { ArTable } from '@/components/dashboard/ar-table'
import { formatKes } from '@/lib/format-money'

export default async function BooksArPage() {
  await requireRole(['super_admin', 'sales'])
  const rows = await getAccountsReceivable()
  const total = rows.reduce((s, r) => s + r.balance, 0)

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Total outstanding: <span className="font-semibold text-foreground">{formatKes(total)}</span>
      </p>
      <ArTable rows={rows} />
    </div>
  )
}