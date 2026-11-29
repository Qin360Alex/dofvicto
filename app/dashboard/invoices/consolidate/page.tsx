import { requireRole } from '@/lib/rbac'
import { getAllCustomers } from '@/lib/customers'
import { CASH_ONLY_POLICY } from '@/lib/company'
import { ConsolidateInvoiceForm } from '@/components/dashboard/consolidate-invoice-form'
import { BackLink } from '@/components/dashboard/back-link'
import { PageIntro } from '@/components/dashboard/page-intro'

export default async function ConsolidateInvoicePage() {
  await requireRole(['super_admin', 'sales'])
  const customers = await getAllCustomers()

  return (
    <div className="mx-auto max-w-3xl space-y-5 sm:space-y-6">
      <BackLink href="/dashboard/invoices" label="Back to invoices" />
      <PageIntro
        description="Combine several orders for one customer into a single invoice — ideal for an LPO covering several deliveries."
        note={CASH_ONLY_POLICY}
      />
      <ConsolidateInvoiceForm customers={customers} />
    </div>
  )
}
