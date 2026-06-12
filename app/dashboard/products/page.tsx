import Link from 'next/link'
import { Plus, Package } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getAllProductsAdmin } from '@/lib/products'
import { ProductsTable } from '@/components/dashboard/products-table'
import { Button } from '@/components/ui/button'

export default async function ProductsPage() {
  const session = await requireRole(['super_admin', 'inventory', 'sales'])
  const canManage = session.role === 'super_admin' || session.role === 'inventory'

  const products = await getAllProductsAdmin()

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-accent">
            <Package className="h-5 w-5" aria-hidden="true" />
            <span className="text-sm font-semibold uppercase tracking-wider">Catalog</span>
          </div>
          <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            Products
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {products.length} product{products.length === 1 ? '' : 's'} · changes sync to the public website
          </p>
        </div>
        {canManage && (
          <Button nativeButton={false} render={<Link href="/dashboard/products/new" />}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add product
          </Button>
        )}
      </div>

      <ProductsTable products={products} canManage={canManage} />
    </div>
  )
}
