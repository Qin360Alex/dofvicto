import { requireRole } from '@/lib/rbac'
import { getAllCustomers } from '@/lib/customers'
import { getAllProductsAdmin } from '@/lib/products'
import { SalesDocumentForm } from '@/components/dashboard/sales-document-form'
import { createQuotation } from '@/app/actions/quotations'

export default async function NewQuotationPage() {
  await requireRole(['super_admin', 'sales'])

  const [customers, products] = await Promise.all([getAllCustomers(), getAllProductsAdmin()])

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <SalesDocumentForm
        mode="quotation"
        customers={customers.map((c) => ({ id: c.id, name: c.name, segment: c.segment }))}
        products={products.map((p) => ({
          id: p.id,
          name: p.name,
          unit: p.unit,
          unitPrice: p.unitPrice,
          wholesalePrice: p.wholesalePrice,
        }))}
        action={createQuotation}
      />
    </div>
  )
}
