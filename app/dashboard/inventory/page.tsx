import Link from 'next/link'
import { PackageCheck } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getAllProductsAdmin, getLowStockProducts } from '@/lib/products'
import { getRecentMovements } from '@/lib/inventory'
import { getOrdersAwaitingStockConfirm } from '@/lib/orders'
import { InventoryMovementForm } from '@/components/dashboard/inventory-movement-form'
import { LowStockPanel } from '@/components/dashboard/low-stock-panel'
import { MovementLedger } from '@/components/dashboard/movement-ledger'
import { PageIntro } from '@/components/dashboard/page-intro'

export default async function InventoryPage({ searchParams }: { searchParams: Promise<{ product?: string }> }) {
  const { product } = await searchParams
  const defaultProductId = Number(product) > 0 ? Number(product) : undefined
  await requireRole(['super_admin', 'inventory'])

  const [allProducts, lowStock, movements, stockQueue] = await Promise.all([
    getAllProductsAdmin(),
    getLowStockProducts(),
    getRecentMovements(40),
    getOrdersAwaitingStockConfirm(),
  ])

  const productOptions = allProducts.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    stockQty: p.stockQty,
    unit: p.unit,
  }))

  return (
    <div className="mx-auto max-w-6xl space-y-5 sm:space-y-6">
      <PageIntro description="Record stock in and out, track expiry, and watch reorder alerts." />

      {stockQueue.length > 0 && (
        <section
          className="overflow-hidden rounded-2xl border border-amber-300/60 bg-amber-50/40 shadow-sm"
          aria-labelledby="stock-confirm-heading"
          data-section="fulfil"
        >
          <div className="flex items-start gap-3 border-b border-amber-200/70 px-4 py-3 sm:px-5">
            <PackageCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
            <div>
              <h3 id="stock-confirm-heading" className="text-sm font-semibold">
                Confirm stock for {stockQueue.length} delivered order{stockQueue.length === 1 ? '' : 's'}
              </h3>
              <p className="text-xs text-muted-foreground">Open each order and confirm the deduction to close it out.</p>
            </div>
          </div>
          <ul className="divide-y divide-amber-200/60">
            {stockQueue.slice(0, 5).map((o) => (
              <li key={o.id}>
                <Link
                  href={`/dashboard/orders/${o.id}`}
                  className="flex min-h-12 items-center justify-between gap-3 px-4 py-2.5 text-sm outline-none hover:bg-amber-50 focus-visible:bg-amber-50 sm:px-5"
                >
                  <span className="min-w-0">
                    <span className="font-medium">{o.orderNumber}</span>
                    <span className="text-muted-foreground"> · {o.customerName}</span>
                  </span>
                  <span className="shrink-0 font-medium text-leaf">Review</span>
                </Link>
              </li>
            ))}
          </ul>
          {stockQueue.length > 5 && (
            <p className="border-t border-amber-200/60 px-4 py-2 text-xs text-muted-foreground sm:px-5">
              + {stockQueue.length - 5} more — see Overview
            </p>
          )}
        </section>
      )}

      <div className="grid gap-5 sm:gap-6 lg:grid-cols-[1fr_320px]">
        <InventoryMovementForm key={defaultProductId ?? 'none'} products={productOptions} defaultProductId={defaultProductId} />
        <LowStockPanel items={lowStock} />
      </div>

      <MovementLedger movements={movements} />
    </div>
  )
}
