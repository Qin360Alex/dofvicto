import Link from 'next/link'
import { CheckCircle2, ClipboardList, Clock, Plus, Tractor } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getAllPurchaseOrders, getPOStats } from '@/lib/purchase-orders'
import { getAllSuppliers } from '@/lib/suppliers'
import { PurchaseOrdersTable } from '@/components/dashboard/purchase-orders-table'
import { PageIntro } from '@/components/dashboard/page-intro'
import { StatCard, StatGrid } from '@/components/dashboard/stat-card'
import { Button } from '@/components/ui/button'

export default async function ProcurementPage() {
  await requireRole(['super_admin', 'procurement'])

  const [orders, stats, suppliers] = await Promise.all([getAllPurchaseOrders(), getPOStats(), getAllSuppliers(true)])

  return (
    <div className="mx-auto max-w-6xl space-y-5 sm:space-y-6">
      <PageIntro
        description="Draft → approve → receive. Stock updates automatically when a PO is received."
        primaryAction={{ href: '/dashboard/procurement/new', label: 'New PO', icon: Plus }}
        actions={
          <Button nativeButton={false} render={<Link href="/dashboard/procurement/suppliers" />} variant="outline">
            <Tractor aria-hidden="true" />
            Suppliers ({suppliers.length})
          </Button>
        }
      />

      <StatGrid cols={3} className="grid-cols-3">
        <StatCard label="Open" value={String(stats.open)} hint="Not yet received" icon={Clock} emphasis={stats.open > 0 ? 'attention' : undefined} />
        <StatCard label="Received" value={String(stats.received)} icon={CheckCircle2} />
        <StatCard label="All POs" value={String(stats.total)} icon={ClipboardList} />
      </StatGrid>

      <PurchaseOrdersTable orders={orders} />
    </div>
  )
}
