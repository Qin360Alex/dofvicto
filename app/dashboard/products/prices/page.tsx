import { asc } from 'drizzle-orm'
import { requireRole } from '@/lib/rbac'
import { db } from '@/lib/db'
import { products } from '@/lib/db/schema'
import { getAllProductsAdmin } from '@/lib/products'
import { getSettings } from '@/lib/settings'
import { TAX_CODE_INFO } from '@/lib/tax'
import { BackLink } from '@/components/dashboard/back-link'
import { PageIntro } from '@/components/dashboard/page-intro'
import { BulkPriceEditor } from '@/components/dashboard/bulk-price-editor'

export default async function ProductPricesPage() {
  await requireRole(['super_admin', 'inventory'])
  const [list, taxRows, settings] = await Promise.all([
    getAllProductsAdmin(),
    db.select({ id: products.id, taxCode: products.taxCode }).from(products).orderBy(asc(products.id)),
    getSettings(),
  ])
  const tax = new Map(taxRows.map((r) => [r.id, r.taxCode]))
  const rows = [...list]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((p) => ({
      id: p.id,
      name: p.name,
      unit: p.unit,
      category: p.categoryName,
      unitPrice: p.unitPrice,
      wholesalePrice: p.wholesalePrice,
      taxCode: tax.get(p.id) ?? null,
    }))

  return (
    <div className="mx-auto max-w-5xl space-y-4 sm:space-y-5">
      <BackLink href="/dashboard/products" label="Back to products" />
      <PageIntro description="Set every price in one place. Type down a column and press Enter to jump to the next product. Retail buyers get the retail price; every business buyer gets wholesale." />
      <BulkPriceEditor rows={rows} defaultTaxLabel={TAX_CODE_INFO[settings.tax.defaultTaxCode].short} />
    </div>
  )
}
