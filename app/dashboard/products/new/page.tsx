import { PackagePlus } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getCategories } from '@/lib/products'
import { ProductForm } from '@/components/dashboard/product-form'

export default async function NewProductPage() {
  await requireRole(['super_admin', 'inventory'])
  const categories = await getCategories()

  return (
    <div className="space-y-4">
      <div>
        <div className="mb-2 flex items-center gap-2 text-accent">
          <PackagePlus className="h-5 w-5" aria-hidden="true" />
          <span className="text-sm font-semibold uppercase tracking-wider">New</span>
        </div>
        <h2 className="font-heading text-2xl font-semibold tracking-tight">Add product</h2>
      </div>
      <ProductForm categories={categories} mode="create" />
    </div>
  )
}
