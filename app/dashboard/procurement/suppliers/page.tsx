import Link from 'next/link'
import { Plus, Tractor } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getAllSuppliers } from '@/lib/suppliers'
import { SuppliersTable } from '@/components/dashboard/suppliers-table'
import { Button } from '@/components/ui/button'

export default async function SuppliersPage() {
  await requireRole(['super_admin', 'procurement'])
  const suppliers = await getAllSuppliers()

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-accent">
            <Tractor className="h-5 w-5" />
            <span className="text-sm font-semibold uppercase tracking-wider">Farmers</span>
          </div>
          <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">Suppliers</h2>
          <p className="mt-1 text-sm text-muted-foreground">{suppliers.length} registered supplier{suppliers.length === 1 ? '' : 's'}</p>
        </div>
        <Button nativeButton={false} render={<Link href="/dashboard/procurement/suppliers/new" />}>
          <Plus className="h-4 w-4" />
          Add supplier
        </Button>
      </div>
      <SuppliersTable suppliers={suppliers} />
    </div>
  )
}
