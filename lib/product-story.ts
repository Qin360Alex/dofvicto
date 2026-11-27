import type { CatalogProduct } from '@/lib/product-types'

export type ProductStory = {
  idealFor: string[]
  storageTip: string
  seasonality: string
}

const categoryDefaults: Record<string, ProductStory> = {
  fruit: {
    idealFor: ['Retail display', 'Hotel & restaurant', 'Export programmes'],
    storageTip: 'Keep cool and dry; handle gently to protect skin and shelf life.',
    seasonality: 'Availability varies by variety — enquire for current harvest window.',
  },
  vegetable: {
    idealFor: ['Wholesale kitchens', 'Supermarket produce', 'Catering'],
    storageTip: 'Refrigerate after receipt; we pack for transit where required.',
    seasonality: 'Year-round core lines with seasonal peaks — ask sales for this week.',
  },
}

const slugOverrides: Record<string, Partial<ProductStory>> = {
  strawberries: {
    idealFor: ['Retail premium', 'Hotel dessert', 'Export (grade A)'],
    storageTip: 'Chill immediately; do not stack heavy crates on top.',
    seasonality: 'Peak freshness in cooler months — confirm daily availability.',
  },
  'black-passion': {
    idealFor: ['Juice processors', 'Retail', 'Export'],
    seasonality: 'Strong supply when in season — ideal for contract volumes.',
  },
  'yellow-passion': {
    idealFor: ['Retail', 'Beverage', 'Export'],
  },
  'habanero-chillies': {
    idealFor: ['Food manufacturing', 'Export', 'Specialty retail'],
    storageTip: 'Ventilated storage; avoid moisture buildup.',
  },
}

export function getProductStory(product: CatalogProduct): ProductStory {
  const base = categoryDefaults[product.categorySlug ?? 'fruit'] ?? categoryDefaults.fruit
  const override = slugOverrides[product.slug] ?? {}
  return { ...base, ...override }
}
