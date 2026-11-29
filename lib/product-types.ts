export type CatalogProduct = {
  id: number
  name: string
  slug: string
  description: string | null
  grade: string | null
  unit: string
  unitPrice: string
  wholesalePrice: string
  stockQty: string
  reorderLevel: string
  imageUrl: string | null
  featured: boolean
  sortOrder: number
  isActive: boolean
  categoryName: string | null
  categorySlug: string | null
}

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock'

export function getStockStatus(stockQty: string, reorderLevel: string): StockStatus {
  const stock = Number(stockQty)
  const reorder = Number(reorderLevel)
  if (stock <= 0) return 'out_of_stock'
  if (stock <= reorder) return 'low_stock'
  return 'in_stock'
}

/**
 * What the public site shows about stock. The inventory ledger is not yet the
 * source of truth for customers, so zero stock is NOT shown as "unavailable" —
 * buyers can always ask & order. Only a genuine low-stock level is flagged.
 * Hide a product from the website by marking it inactive in the dashboard.
 */
export type PublicAvailability = 'limited' | null

export function getPublicAvailability(stockQty: string, reorderLevel: string): PublicAvailability {
  const stock = Number(stockQty)
  const reorder = Number(reorderLevel)
  if (stock > 0 && reorder > 0 && stock <= reorder) return 'limited'
  return null
}
