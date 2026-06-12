import { getPortalContext } from '@/lib/portal'
import { getInvoicesForCustomer } from '@/lib/invoices'
import { PortalUnlinked } from '@/components/portal/portal-unlinked'
import { PortalInvoicesTable } from '@/components/portal/portal-invoices-table'

export default async function PortalInvoicesPage() {
  const { customer } = await getPortalContext()
  if (!customer) return <PortalUnlinked />

  const invoices = await getInvoicesForCustomer(customer.id)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">Invoices</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          View billing for your orders. Contact sales for payment queries.
        </p>
      </div>
      <PortalInvoicesTable invoices={invoices} />
    </div>
  )
}
