import { Receipt } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getAllInvoices } from '@/lib/invoices'
import { InvoicesTable } from '@/components/dashboard/invoices-table'

export default async function InvoicesPage() {
  await requireRole(['super_admin', 'sales'])
  const invoices = await getAllInvoices()

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <div className="mb-2 flex items-center gap-2 text-accent">
          <Receipt className="h-5 w-5" aria-hidden="true" />
          <span className="text-sm font-semibold uppercase tracking-wider">Accounts</span>
        </div>
        <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">Invoices</h2>
        <p className="mt-1 text-sm text-muted-foreground">Generate from orders and email branded invoices.</p>
      </div>
      <InvoicesTable invoices={invoices} />
    </div>
  )
}
