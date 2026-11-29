import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Hero } from '@/components/hero'
import { CatalogBrowser } from '@/components/catalog/catalog-browser'
import { TrustStrip } from '@/components/marketing/trust-strip'
import { BuyerTiles } from '@/components/marketing/buyer-tiles'
import { SocialProof } from '@/components/marketing/social-proof'
import { FinalCta } from '@/components/marketing/final-cta'
import { getCatalogProducts, getPublicCategories } from '@/lib/products'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const [products, categories] = await Promise.all([getCatalogProducts(), getPublicCategories()])

  return (
    <>
      <Hero products={products} />

      <section id="shop" className="scroll-mt-20 bg-background" aria-labelledby="shop-heading">
        <div className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6 sm:pt-10 md:py-14">
          <div className="mb-4 flex items-end justify-between gap-4 sm:mb-5">
            <div>
              <h2 id="shop-heading" className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Fresh this week
              </h2>
              <p className="mt-1 hidden text-sm text-muted-foreground sm:block">Tap “Ask &amp; order”, set your quantity, send your list.</p>
            </div>
            <Link
              href="/produce"
              className="hidden shrink-0 items-center gap-1 text-sm font-semibold text-primary hover:underline sm:inline-flex"
            >
              Search all
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <CatalogBrowser products={products} categories={categories} priorityCount={4} />
        </div>
      </section>

      <TrustStrip />
      <BuyerTiles />
      <SocialProof />
      <FinalCta />
    </>
  )
}
