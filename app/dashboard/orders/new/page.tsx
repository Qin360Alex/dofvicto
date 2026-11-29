import { requireRole } from '@/lib/rbac'
import { getAllCustomers } from '@/lib/customers'
import { getAllProductsAdmin } from '@/lib/products'
import { SalesDocumentForm } from '@/components/dashboard/sales-document-form'
import { BackLink } from '@/components/dashboard/back-link'
import { createOrder } from '@/app/actions/orders'

type Props = { searchParams: Promise<{ customer?: string }> }

export default async function NewOrderPage({ searchParams }: Props) {
  await requireRole(['super_admin', 'sales'])

  const [{ customer }, customers, products] = await Promise.all([searchParams, getAllCustomers(), getAllProductsAdmin()])
  const defaultCustomerId = customer ? Number(customer) : undefined

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <BackLink href="/dashboard/orders" label="Back to orders" />
      <SalesDocumentForm
        mode="order"
        defaultCustomerId={Number.isFinite(defaultCustomerId) ? defaultCustomerId : undefined}
        customers={customers.map((c) => ({ id: c.id, name: c.name, segment: c.segment, location: c.location }))}
        products={products.map((p) => ({
          id: p.id,
          name: p.name,
          unit: p.unit,
          unitPrice: p.unitPrice,
          wholesalePrice: p.wholesalePrice,
        }))}
        action={createOrder}
      />
    </div>
  )
}
