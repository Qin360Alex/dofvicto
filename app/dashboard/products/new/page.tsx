import { requireRole } from '@/lib/rbac'
import { getCategories } from '@/lib/products'
import { ProductForm } from '@/components/dashboard/product-form'

export default async function NewProductPage() {
  await requireRole(['super_admin', 'inventory'])
  const categories = await getCategories()

  return <ProductForm categories={categories} mode="create" />
}
