import Link from 'next/link'
import { Plus } from 'lucide-react'
import { getPortalContext } from '@/lib/portal'
import { getOrdersForCustomer } from '@/lib/orders'
import { PortalUnlinked } from '@/components/portal/portal-unlinked'
import { OrdersTable } from '@/components/dashboard/orders-table'
import { Button } from '@/components/ui/button'

export default async function PortalOrdersPage() {
  const { customer } = await getPortalContext()

  if (!customer) return <PortalUnlinked />

  const orders = await getOrdersForCustomer(customer.id)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">My orders</h1>
          <p className="mt-1 text-sm text-muted-foreground">Track status and order history</p>
        </div>
        <Button nativeButton={false} render={<Link href="/portal/orders/new" />}>
          <Plus className="h-4 w-4" />
          New order
        </Button>
      </div>
      <OrdersTable orders={orders} canUpdateStatus={false} variant="portal" />
    </div>
  )
}
