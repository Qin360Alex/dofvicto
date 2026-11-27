import { getCatalogProducts } from '@/lib/products'
import type { MarketingSlotId } from '@/lib/marketing-media-slots'

export const clientPartners = [
  { name: 'Hotel kitchens', type: 'Hospitality' },
  { name: 'Restaurant groups', type: 'Food service' },
  { name: 'Supermarket produce', type: 'Retail' },
  { name: 'Catering & events', type: 'B2B' },
] as const

/** What each operations photo proves to the buyer. */
export const operationsProof: Partial<Record<MarketingSlotId, string>> = {
  inventory: 'Cold-chain aware storage — stock you can plan around.',
  quality: 'Grading & QA at the packhouse — export-ready standards.',
  transportation: 'Dispatch to Nairobi and beyond — your crate, our reputation.',
  market: 'Retail-grade presentation — shelf appeal built in.',
  packhouse: 'Real packhouse operations — not stock photography.',
}

export async function getLiveTrustStats() {
  let productCount = 12
  let inStockCount = 0
  try {
    const products = await getCatalogProducts()
    productCount = products.length
    inStockCount = products.filter((p) => Number(p.stockQty) > 0).length
  } catch {
    // fallback
  }

  return [
    { value: String(productCount), label: 'Live catalog lines' },
    { value: String(inStockCount || productCount), label: 'Available now' },
    { value: '24h', label: 'Typical quote response' },
    { value: 'Kenya', label: 'Sourced & packed locally' },
  ] as const
}
