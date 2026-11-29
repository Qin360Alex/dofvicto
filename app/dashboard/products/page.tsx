import { AlertTriangle, Eye, Package, Plus } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getAllProductsAdmin } from '@/lib/products'
import { getStockStatus } from '@/lib/product-types'
import { ProductsTable } from '@/components/dashboard/products-table'
import { PageIntro } from '@/components/dashboard/page-intro'
import { StatCard, StatGrid } from '@/components/dashboard/stat-card'

export default async function ProductsPage() {
  const session = await requireRole(['super_admin', 'inventory', 'sales'])
  const canManage = session.role === 'super_admin' || session.role === 'inventory'

  const products = await getAllProductsAdmin()
  const live = products.filter((p) => p.isActive).length
  const low = products.filter((p) => getStockStatus(p.stockQty, p.reorderLevel) !== 'in_stock').length

  return (
    <div className="mx-auto max-w-6xl space-y-5 sm:space-y-6">
      <PageIntro
        description={canManage ? 'Changes sync to the public website straight away.' : 'Catalog and prices (read-only for your role).'}
        primaryAction={canManage ? { href: '/dashboard/products/new', label: 'Add product', icon: Plus } : undefined}
      />

      <StatGrid cols={3} className="grid-cols-3">
        <StatCard label="Products" value={String(products.length)} icon={Package} />
        <StatCard label="Live on site" value={String(live)} icon={Eye} />
        <StatCard
          label="Low / out"
          value={String(low)}
          icon={AlertTriangle}
          emphasis={low > 0 ? 'attention' : undefined}
          href={canManage ? '/dashboard/inventory' : undefined}
        />
      </StatGrid>

      <ProductsTable products={products} canManage={canManage} />
    </div>
  )
}
