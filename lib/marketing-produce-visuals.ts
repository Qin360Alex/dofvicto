import { getCatalogProducts, getFeaturedProducts } from '@/lib/products'
import { allProduce } from '@/lib/produce'
import { PRODUCT_PLACEHOLDER } from '@/lib/product-image'
import type { ProduceVisualItem } from '@/lib/media'

function catalogToVisual(
  product: Awaited<ReturnType<typeof getCatalogProducts>>[number],
): ProduceVisualItem {
  return {
    slug: product.slug,
    name: product.name,
    image: product.imageUrl || PRODUCT_PLACEHOLDER,
    tagline: product.description ?? product.categoryName ?? 'Fresh produce',
  }
}

function staticStripFallback(): ProduceVisualItem[] {
  const picks = [
    'strawberries',
    'black-passion',
    'yellow-passion',
    'granadilla',
    'habanero-chillies',
    'broccoli',
    'bell-peppers',
    'cabbage',
  ]
  return picks
    .map((slug) => allProduce.find((p) => p.slug === slug))
    .filter((p): p is (typeof allProduce)[number] => Boolean(p))
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      image: p.image,
      tagline: p.tagline,
    }))
}

function staticMosaicFallback(count: number): ProduceVisualItem[] {
  return allProduce
    .filter((p) => p.featured)
    .slice(0, count)
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      image: p.image,
      tagline: p.tagline,
    }))
}

/** Featured products from DB for decorative strips — falls back to static catalog. */
export async function getProduceStripItems(limit = 8): Promise<ProduceVisualItem[]> {
  try {
    const featured = await getFeaturedProducts()
    if (featured.length >= 4) {
      return featured.slice(0, limit).map(catalogToVisual)
    }
    const catalog = await getCatalogProducts()
    const withImages = catalog.filter((p) => p.imageUrl)
    if (withImages.length >= 4) {
      return withImages.slice(0, limit).map(catalogToVisual)
    }
  } catch {
    // DB unavailable
  }
  return staticStripFallback()
}

/** Four-tile mosaic from featured DB products. */
export async function getProduceMosaicItems(count = 4): Promise<ProduceVisualItem[]> {
  try {
    const featured = await getFeaturedProducts()
    if (featured.length >= count) {
      return featured.slice(0, count).map(catalogToVisual)
    }
    const catalog = await getCatalogProducts()
    const withImages = catalog.filter((p) => p.imageUrl)
    if (withImages.length >= count) {
      return withImages.slice(0, count).map(catalogToVisual)
    }
  } catch {
    // DB unavailable
  }
  return staticMosaicFallback(count)
}
