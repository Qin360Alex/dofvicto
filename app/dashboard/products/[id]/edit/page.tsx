import { notFound } from 'next/navigation'
import { Pencil } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getCategories, getProductById } from '@/lib/products'
import { ProductForm } from '@/components/dashboard/product-form'
import { DeleteProductButton } from '@/components/dashboard/delete-product-button'

type Props = { params: Promise<{ id: string }> }

export default async function EditProductPage({ params }: Props) {
  const session = await requireRole(['super_admin', 'inventory'])
  const { id } = await params
  const productId = Number(id)
  if (!Number.isFinite(productId)) notFound()

  const [product, categories] = await Promise.all([
    getProductById(productId),
    getCategories(),
  ])

  if (!product) notFound()

  return (
    <div className="space-y-4">
      <div>
        <div className="mb-2 flex items-center gap-2 text-accent">
          <Pencil className="h-5 w-5" aria-hidden="true" />
          <span className="text-sm font-semibold uppercase tracking-wider">Edit</span>
        </div>
        <h2 className="font-heading text-2xl font-semibold tracking-tight">{product.name}</h2>
      </div>
      {session.role === 'super_admin' && (
        <div className="flex justify-end">
          <DeleteProductButton productId={productId} productName={product.name} />
        </div>
      )}
      <ProductForm
        categories={categories}
        mode="edit"
        productId={productId}
        initial={{
          name: product.name,
          slug: product.slug,
          categoryId: product.categoryId ?? null,
          description: product.description,
          grade: product.grade,
          unit: product.unit,
          unitPrice: product.unitPrice,
          wholesalePrice: product.wholesalePrice,
          reorderLevel: product.reorderLevel,
          imageUrl: product.imageUrl,
          featured: product.featured,
          isActive: product.isActive,
          sortOrder: product.sortOrder,
        }}
      />
    </div>
  )
}
