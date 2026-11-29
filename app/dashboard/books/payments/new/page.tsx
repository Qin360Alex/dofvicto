import { requireRole } from '@/lib/rbac'
import { getAccountsPayable, getAccountsReceivable } from '@/lib/books'
import { PaymentRecordForm } from '@/components/dashboard/payment-record-form'
import { BackLink } from '@/components/dashboard/back-link'
import { EmptyState } from '@/components/dashboard/data-list'
import { CheckCircle2 } from 'lucide-react'

type PageProps = {
  searchParams: Promise<{ type?: string; id?: string }>
}

export default async function NewPaymentPage({ searchParams }: PageProps) {
  await requireRole(['super_admin', 'sales', 'procurement'])
  const params = await searchParams
  const rawType = params.type
  const showInvoice = !rawType || rawType === 'invoice'
  const showPo = !rawType || rawType === 'po'
  const defaultId = params.id ? Number(params.id) : undefined

  const [ar, ap] = await Promise.all([getAccountsReceivable(), getAccountsPayable()])

  const invoiceOptions = ar.map((r) => ({
    id: r.id,
    label: `${r.invoiceNumber} — ${r.customerName}`,
    balance: r.balance,
  }))

  const poOptions = ap.map((r) => ({
    id: r.id,
    label: `${r.poNumber} — ${r.supplierName}`,
    balance: r.balance,
  }))

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <BackLink href="/dashboard/books/payments" label="Back to payments" />

      {showInvoice && invoiceOptions.length > 0 && (
        <section className="space-y-3">
          <h3 className="font-heading text-lg font-semibold">Customer paid us</h3>
          <PaymentRecordForm
            type="invoice"
            invoices={invoiceOptions}
            defaultInvoiceId={showPo ? undefined : Number.isFinite(defaultId) ? defaultId : undefined}
          />
        </section>
      )}

      {showPo && poOptions.length > 0 && (
        <section className="space-y-3">
          <h3 className="font-heading text-lg font-semibold">We paid a supplier</h3>
          <PaymentRecordForm
            type="purchase_order"
            purchaseOrders={poOptions}
            defaultPoId={rawType === 'po' && Number.isFinite(defaultId) ? defaultId : undefined}
          />
        </section>
      )}

      {invoiceOptions.length === 0 && poOptions.length === 0 && (
        <EmptyState icon={CheckCircle2} title="Nothing to pay or collect" description="All invoices and received POs are settled." />
      )}
    </div>
  )
}