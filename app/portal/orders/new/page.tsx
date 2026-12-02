import { requireCustomerSession } from '@/lib/rbac'
import { getCustomerByUserId } from '@/lib/customers'
import { getCatalogProducts } from '@/lib/products'
import { PortalOrderForm } from '@/components/portal/portal-order-form'
import { site } from '@/lib/site'

export default async function PortalNewOrderPage() {
  const session = await requireCustomerSession()
  const customer = await getCustomerByUserId(session.user.id)

  if (!customer) {
    return (
      <p className="text-sm text-muted-foreground">
        Your account is not linked to a customer profile. Contact {site.contact.email}.
      </p>
    )
  }

  const products = await getCatalogProducts()

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Place an order</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Ordering as {customer.name} — you will receive email updates on status.
        </p>
      </div>
      <PortalOrderForm
        products={products.map((p) => ({
          id: p.id,
          name: p.name,
          unit: p.unit,
          unitPrice: p.unitPrice,
          wholesalePrice: p.wholesalePrice,
        }))}
        defaultAddress={customer.location ?? ''}
        useWholesale={customer.segment !== 'retail'}
      />
    </div>
  )
}
