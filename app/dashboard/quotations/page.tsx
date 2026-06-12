import Link from 'next/link'
import { Plus, FileText } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getAllQuotations } from '@/lib/quotations'
import { QuotationsTable } from '@/components/dashboard/quotations-table'
import { Button } from '@/components/ui/button'

export default async function QuotationsPage() {
  await requireRole(['super_admin', 'sales'])
  const quotations = await getAllQuotations()

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-accent">
            <FileText className="h-5 w-5" aria-hidden="true" />
            <span className="text-sm font-semibold uppercase tracking-wider">Sales</span>
          </div>
          <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">Quotations</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Build quotes, email customers, convert to orders.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/dashboard/quotations/new" />}>
          <Plus className="h-4 w-4" />
          New quotation
        </Button>
      </div>
      <QuotationsTable quotations={quotations} />
    </div>
  )
}
