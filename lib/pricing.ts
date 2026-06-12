export type PriceTier = 'retail' | 'wholesale'

export function parsePrice(value: string | null | undefined): number | null {
  const n = Number(value)
  if (!n || n <= 0 || Number.isNaN(n)) return null
  return n
}

export function formatKes(amount: number): string {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    maximumFractionDigits: 0,
  }).format(amount)
}

export type ProductPricing = {
  retail: number | null
  wholesale: number | null
  unit: string
  hasListedPrice: boolean
  showOnRequest: boolean
}

export function getProductPricing(
  unitPrice: string,
  wholesalePrice: string,
  unit: string,
): ProductPricing {
  const retail = parsePrice(unitPrice)
  const wholesale = parsePrice(wholesalePrice)
  const hasListedPrice = retail !== null || wholesale !== null

  return {
    retail,
    wholesale,
    unit,
    hasListedPrice,
    showOnRequest: !hasListedPrice,
  }
}
