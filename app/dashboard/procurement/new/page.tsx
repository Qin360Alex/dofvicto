import { requireRole } from '@/lib/rbac'
import { getAllSuppliers } from '@/lib/suppliers'
import { getAllProductsAdmin } from '@/lib/products'
import { POForm } from '@/components/dashboard/po-form'
import { BackLink } from '@/components/dashboard/back-link'

export default async function NewPOPage() {
  await requireRole(['super_admin', 'procurement'])

  const [suppliers, products] = await Promise.all([
    getAllSuppliers(true),
    getAllProductsAdmin(),
  ])

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <BackLink href="/dashboard/procurement" label="Back to purchase orders" />
      <POForm
        suppliers={suppliers.map((s) => ({ id: s.id, name: s.name }))}
        products={products.map((p) => ({
          id: p.id,
          name: p.name,
          unit: p.unit,
          unitPrice: p.unitPrice,
          wholesalePrice: p.wholesalePrice,
        }))}
      />
    </div>
  )
}
