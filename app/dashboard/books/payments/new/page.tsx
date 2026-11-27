import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getAccountsPayable, getAccountsReceivable } from '@/lib/books'
import { PaymentRecordForm } from '@/components/dashboard/payment-record-form'
import { Button } from '@/components/ui/button'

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
    <div className="space-y-8">
      <Button
        nativeButton={false}
        render={<Link href="/dashboard/books/payments" />}
        variant="ghost"
        size="sm"
        className="-ml-2 w-fit"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to payments
      </Button>

      {showInvoice && invoiceOptions.length > 0 && (
        <section className="space-y-3">
          <h3 className="font-heading text-lg font-semibold">Customer payment (AR)</h3>
          <PaymentRecordForm
            type="invoice"
            invoices={invoiceOptions}
            defaultInvoiceId={showPo ? undefined : Number.isFinite(defaultId) ? defaultId : undefined}
          />
        </section>
      )}

      {showPo && poOptions.length > 0 && (
        <section className="space-y-3">
          <h3 className="font-heading text-lg font-semibold">Supplier payment (AP)</h3>
          <PaymentRecordForm
            type="purchase_order"
            purchaseOrders={poOptions}
            defaultPoId={rawType === 'po' && Number.isFinite(defaultId) ? defaultId : undefined}
          />
        </section>
      )}

      {invoiceOptions.length === 0 && poOptions.length === 0 && (
        <p className="text-sm text-muted-foreground">Nothing to pay or collect right now.</p>
      )}
    </div>
  )
}