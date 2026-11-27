import { requireRole } from '@/lib/rbac'
import { getAccountsPayable } from '@/lib/books'
import { ApTable } from '@/components/dashboard/ap-table'
import { formatKes } from '@/lib/format-money'

export default async function BooksApPage() {
  await requireRole(['super_admin', 'procurement'])
  const rows = await getAccountsPayable()
  const total = rows.reduce((s, r) => s + r.balance, 0)

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Total payable: <span className="font-semibold text-foreground">{formatKes(total)}</span>
      </p>
      <ApTable rows={rows} />
    </div>
  )
}