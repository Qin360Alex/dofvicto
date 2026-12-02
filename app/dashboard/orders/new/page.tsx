import { requireRole } from '@/lib/rbac'
import { loadSalesFormData } from '@/lib/sales-form-data'
import { SalesDocumentForm } from '@/components/dashboard/sales-document-form'
import { BackLink } from '@/components/dashboard/back-link'
import { createOrder } from '@/app/actions/orders'

type Props = { searchParams: Promise<{ customer?: string; repeat?: string }> }

export default async function NewOrderPage({ searchParams }: Props) {
  await requireRole(['super_admin', 'sales'])
  const { customer, repeat } = await searchParams
  const repeatId = Number(repeat)
  const data = await loadSalesFormData({ repeatOrderId: Number.isFinite(repeatId) && repeatId > 0 ? repeatId : undefined })
  const fromParam = Number(customer)
  const defaultCustomerId = data.customerId ?? (Number.isFinite(fromParam) && fromParam > 0 ? fromParam : undefined)

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <BackLink href="/dashboard/orders" label="Back to orders" />
      <SalesDocumentForm
        mode="order"
        defaultCustomerId={defaultCustomerId}
        customers={data.customerOptions}
        products={data.productOptions}
        initialLines={data.initialLines}
        action={createOrder}
      />
    </div>
  )
}
