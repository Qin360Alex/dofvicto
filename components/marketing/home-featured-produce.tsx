import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { ProduceCard } from '@/components/catalog/produce-card'
import { SectionHeading } from '@/components/marketing/section-heading'
import { Button } from '@/components/ui/button'
import { getFeaturedProducts } from '@/lib/products'

export async function HomeFeaturedProduce() {
  const featured = await getFeaturedProducts()

  return (
    <section id="produce" className="bg-background scroll-mt-20">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
        <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Seasonal highlights"
            title="Picked at peak, packed with care"
            description="Live availability from our inventory — retail list prices and wholesale rates where published."
          />
          <Button nativeButton={false} render={<Link href="/produce" />} variant="outline" className="shrink-0">
            View full catalog
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-3">
          {featured.slice(0, 6).map((item) => (
            <ProduceCard key={item.id} product={item} size="md" />
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          Plus cabbages, peppers, leeks and more.{' '}
          <Link href="/produce" className="font-medium text-primary underline-offset-4 hover:underline">
            Browse everything we supply
          </Link>
        </p>
      </div>
    </section>
  )
}
