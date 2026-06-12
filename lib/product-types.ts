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
