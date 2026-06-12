import type { Metadata } from 'next'
import { PageHero } from '@/components/marketing/page-hero'
import { CatalogBrowser } from '@/components/catalog/catalog-browser'
import { ProduceStrip } from '@/components/marketing/produce-strip'
import { getCatalogProducts, getPublicCategories } from '@/lib/products'
import { buildPageMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = buildPageMetadata({
  title: 'Fresh Produce Catalog — DOFVICTO Limited',
  description:
    'Browse DOFVICTO\'s live catalog of Kenyan fruits and vegetables. Retail and wholesale pricing, real-time availability, and grades for every product.',
  path: '/produce',
})

export default async function ProducePage() {
  const [products, categories] = await Promise.all([getCatalogProducts(), getPublicCategories()])

  return (
    <>
      <PageHero
        eyebrow="Live catalog"
        title="Fresh fruits & vegetables"
        description="Harvested at peak from our farms and trusted growers. Check availability, compare retail and wholesale rates, and request a tailored quote."
        imageKey="hero"
        compact
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Produce' },
        ]}
        ctas={[
          { label: 'Request a quote', href: '/contact' },
          { label: 'Wholesale buyers', href: '/wholesale', variant: 'outline' },
        ]}
      />

      <ProduceStrip variant="accent" title="Tap any item to view grades & pricing" />

      <section className="bg-background">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16">
          <CatalogBrowser products={products} categories={categories} />
        </div>
      </section>
    </>
  )
}
