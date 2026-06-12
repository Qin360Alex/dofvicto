import Link from 'next/link'
import { Plus, ClipboardList, Tractor } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getAllPurchaseOrders, getPOStats } from '@/lib/purchase-orders'
import { getAllSuppliers } from '@/lib/suppliers'
import { PurchaseOrdersTable } from '@/components/dashboard/purchase-orders-table'
import { StatCard } from '@/components/dashboard/stat-card'
import { Button } from '@/components/ui/button'

export default async function ProcurementPage() {
  await requireRole(['super_admin', 'procurement'])

  const [orders, stats, suppliers] = await Promise.all([
    getAllPurchaseOrders(),
    getPOStats(),
    getAllSuppliers(true),
  ])

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-accent">
            <ClipboardList className="h-5 w-5" />
            <span className="text-sm font-semibold uppercase tracking-wider">Procurement</span>
          </div>
          <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            Purchase orders
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Draft → approve → receive — stock updates automatically on receive.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button nativeButton={false} render={<Link href="/dashboard/procurement/suppliers" />} variant="outline">
            <Tractor className="h-4 w-4" />
            Suppliers ({suppliers.length})
          </Button>
          <Button nativeButton={false} render={<Link href="/dashboard/procurement/new" />}>
            <Plus className="h-4 w-4" />
            New PO
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total POs" value={String(stats.total)} icon={ClipboardList} />
        <StatCard label="Open" value={String(stats.open)} icon={ClipboardList} />
        <StatCard label="Received" value={String(stats.received)} icon={ClipboardList} />
      </div>

      <PurchaseOrdersTable orders={orders} />
    </div>
  )
}
