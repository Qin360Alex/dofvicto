import { requireRole } from '@/lib/rbac'
import { getAllCustomers } from '@/lib/customers'
import { getAllProductsAdmin } from '@/lib/products'
import { SalesDocumentForm } from '@/components/dashboard/sales-document-form'
import { BackLink } from '@/components/dashboard/back-link'
import { createQuotation } from '@/app/actions/quotations'

type Props = { searchParams: Promise<{ customer?: string }> }

export default async function NewQuotationPage({ searchParams }: Props) {
  await requireRole(['super_admin', 'sales'])

  const [{ customer }, customers, products] = await Promise.all([searchParams, getAllCustomers(), getAllProductsAdmin()])
  const defaultCustomerId = customer ? Number(customer) : undefined

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <BackLink href="/dashboard/quotations" label="Back to quotations" />
      <SalesDocumentForm
        mode="quotation"
        defaultCustomerId={Number.isFinite(defaultCustomerId) ? defaultCustomerId : undefined}
        customers={customers.map((c) => ({ id: c.id, name: c.name, segment: c.segment, location: c.location }))}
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
