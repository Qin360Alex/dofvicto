import Link from 'next/link'
import { Plus } from 'lucide-react'
import { getPortalContext } from '@/lib/portal'
import { getCatalogProducts } from '@/lib/products'
import { ProduceCard } from '@/components/catalog/produce-card'
import { PortalUnlinked } from '@/components/portal/portal-unlinked'
import { Button } from '@/components/ui/button'

export default async function PortalCatalogPage() {
  const { customer } = await getPortalContext()
  if (!customer) return <PortalUnlinked />

  const products = await getCatalogProducts()

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            Fresh produce catalog
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Live availability and your agreed pricing — place an order when you are ready.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/portal/orders/new" />}>
          <Plus className="h-4 w-4" />
          Place order
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {products.map((product) => (
          <ProduceCard key={product.id} product={product} size="md" />
        ))}
      </div>
    </div>
  )
}
