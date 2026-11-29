import type { Metadata } from 'next'
import { CatalogBrowser } from '@/components/catalog/catalog-browser'
import { FinalCta } from '@/components/marketing/final-cta'
import { getCatalogProducts, getPublicCategories } from '@/lib/products'
import { buildPageMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = buildPageMetadata({
  title: 'Fresh Produce — Order Online | DOFVICTO Limited',
  description:
    'Order fresh Kenyan fruits and vegetables from DOFVICTO. Pick your produce, send your list, and we confirm price and delivery on WhatsApp. Supermarket, wholesale and home orders.',
  path: '/produce',
})

type PageProps = {
  searchParams: Promise<{ category?: string }>
}

export default async function ProducePage({ searchParams }: PageProps) {
  const [{ category }, products, categories] = await Promise.all([
    searchParams,
    getCatalogProducts(),
    getPublicCategories(),
  ])

  return (
    <>
      <section className="bg-background">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-12">
          <div className="mb-6">
            <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Fresh produce
            </h1>
            <p className="mt-1 text-sm text-muted-foreground sm:text-base">
              Add what you need, send your list — we confirm price &amp; delivery.
            </p>
          </div>
          <CatalogBrowser
            key={category ?? 'all'}
            products={products}
            categories={categories}
            showSearch
            initialCategory={category?.trim() || 'all'}
            priorityCount={8}
          />
        </div>
      </section>
      <FinalCta />
    </>
  )
}
