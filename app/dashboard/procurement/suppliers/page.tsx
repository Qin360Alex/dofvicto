import { Plus } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getAllSuppliers } from '@/lib/suppliers'
import { SuppliersTable } from '@/components/dashboard/suppliers-table'
import { PageIntro } from '@/components/dashboard/page-intro'

export default async function SuppliersPage() {
  await requireRole(['super_admin', 'procurement'])
  const suppliers = await getAllSuppliers()
  const active = suppliers.filter((s) => s.isActive).length

  return (
    <div className="mx-auto max-w-6xl space-y-5 sm:space-y-6">
      <PageIntro
        description={`${suppliers.length} registered supplier${suppliers.length === 1 ? '' : 's'} · ${active} active`}
        primaryAction={{ href: '/dashboard/procurement/suppliers/new', label: 'Add supplier', icon: Plus }}
      />
      <SuppliersTable suppliers={suppliers} />
    </div>
  )
}
