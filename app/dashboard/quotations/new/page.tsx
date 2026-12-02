import { requireRole } from '@/lib/rbac'
import { loadSalesFormData } from '@/lib/sales-form-data'
import { SalesDocumentForm } from '@/components/dashboard/sales-document-form'
import { BackLink } from '@/components/dashboard/back-link'
import { createQuotation } from '@/app/actions/quotations'

type Props = { searchParams: Promise<{ customer?: string; from?: string }> }

export default async function NewQuotationPage({ searchParams }: Props) {
  await requireRole(['super_admin', 'sales'])
  const { customer, from } = await searchParams
  const fromId = Number(from)
  const data = await loadSalesFormData({ fromQuoteId: Number.isFinite(fromId) && fromId > 0 ? fromId : undefined })
  const fromParam = Number(customer)
  const defaultCustomerId = data.customerId ?? (Number.isFinite(fromParam) && fromParam > 0 ? fromParam : undefined)

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <BackLink href="/dashboard/quotations" label="Back to quotations" />
      <SalesDocumentForm
        mode="quotation"
        defaultCustomerId={defaultCustomerId}
        customers={data.customerOptions}
        products={data.productOptions}
        initialLines={data.initialLines}
        action={createQuotation}
      />
    </div>
  )
}
