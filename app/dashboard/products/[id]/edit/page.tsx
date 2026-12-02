import { notFound } from 'next/navigation'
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
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="min-w-0 truncate font-heading text-xl font-semibold tracking-tight sm:text-2xl">{product.name}</h2>
        {session.role === 'super_admin' && <DeleteProductButton productId={productId} productName={product.name} />}
      </div>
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
          taxCode: product.taxCode,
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
