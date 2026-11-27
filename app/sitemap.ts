import type { MetadataRoute } from 'next'
import { getSiteUrl } from '@/lib/seo'
import { getCatalogProducts } from '@/lib/products'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl()
  const now = new Date()

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/produce`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/retail`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/wholesale`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/export`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/faq`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${base}/login`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ]

  let productRoutes: MetadataRoute.Sitemap = []
  try {
    const products = await getCatalogProducts()
    productRoutes = products.map((p) => ({
      url: `${base}/produce/${p.slug}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }))
  } catch {
    // DB unavailable at build — static routes only
  }

  return [...staticRoutes, ...productRoutes]
}
