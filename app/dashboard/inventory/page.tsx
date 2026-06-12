import { Warehouse } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getAllProductsAdmin, getLowStockProducts } from '@/lib/products'
import { getRecentMovements } from '@/lib/inventory'
import { InventoryMovementForm } from '@/components/dashboard/inventory-movement-form'
import { LowStockPanel } from '@/components/dashboard/low-stock-panel'
import { MovementLedger } from '@/components/dashboard/movement-ledger'

export default async function InventoryPage() {
  await requireRole(['super_admin', 'inventory'])

  const [allProducts, lowStock, movements] = await Promise.all([
    getAllProductsAdmin(),
    getLowStockProducts(),
    getRecentMovements(40),
  ])

  const productOptions = allProducts.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    stockQty: p.stockQty,
    unit: p.unit,
  }))

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <div className="mb-2 flex items-center gap-2 text-accent">
          <Warehouse className="h-5 w-5" aria-hidden="true" />
          <span className="text-sm font-semibold uppercase tracking-wider">Stock</span>
        </div>
        <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
          Inventory
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Record movements, track expiry, and monitor low-stock alerts
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <InventoryMovementForm products={productOptions} />
        <LowStockPanel items={lowStock} />
      </div>

      <MovementLedger movements={movements} />
    </div>
  )
}
