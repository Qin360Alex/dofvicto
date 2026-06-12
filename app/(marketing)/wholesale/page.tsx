import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ChefHat,
  Store,
  Building2,
  Package,
  Clock,
  BadgeCheck,
  ArrowRight,
} from 'lucide-react'
import { PageHero } from '@/components/marketing/page-hero'
import { ProduceStrip } from '@/components/marketing/produce-strip'
import { SectionVisualBreak } from '@/components/marketing/section-visual-break'
import { SectionHeading } from '@/components/marketing/section-heading'
import { ProductPrice } from '@/components/catalog/product-price'
import { Button } from '@/components/ui/button'
import { getFeaturedProducts } from '@/lib/products'
import { buildPageMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = buildPageMetadata({
  title: 'Wholesale & B2B Supply — DOFVICTO Limited',
  description:
    'Reliable wholesale fresh produce for hotels, restaurants, supermarkets and institutional buyers in Kenya. Consistent grades, volume pricing and scheduled delivery.',
  path: '/wholesale',
})

const segments = [
  {
    icon: ChefHat,
    title: 'Hotels & restaurants',
    description:
      'Kitchen-ready grades, reliable weekly volumes and produce that holds up from cold room to plate. We understand service windows.',
  },
  {
    icon: Store,
    title: 'Supermarkets & retailers',
    description:
      'Shelf-appeal sorting, consistent sizing and packaging that travels well. Retail list prices published; wholesale rates for volume.',
  },
  {
    icon: Building2,
    title: 'Institutional & catering',
    description:
      'Schools, hospitals, caterers and corporate kitchens — standing orders, consolidated invoicing and a single point of contact.',
  },
]

const benefits = [
  {
    icon: Package,
    title: 'Consistent grading',
    description: 'Every delivery matches the specification you approved — no surprises on the loading bay.',
  },
  {
    icon: Clock,
    title: 'Reliable scheduling',
    description: 'Morning drops aligned to your prep schedule. We plan harvest around your service, not the other way around.',
  },
  {
    icon: BadgeCheck,
    title: 'Transparent pricing',
    description: 'Published wholesale rates where available. Contract and volume pricing tailored to your monthly offtake.',
  },
]

export default async function WholesalePage() {
  const featured = await getFeaturedProducts()
  const sampleProduct = featured.find(
    (p) => Number(p.wholesalePrice) > 0 || Number(p.unitPrice) > 0,
  )

  return (
    <>
      <PageHero
        eyebrow="Wholesale & B2B"
        title="Fresh produce for businesses that feed Kenya"
        description="Hotels, restaurants, supermarkets and institutional buyers rely on DOFVICTO for consistent quality, honest grading and supply they can plan around."
        imageKey="packhouse"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Wholesale' },
        ]}
        ctas={[
          { label: 'Request wholesale quote', href: '/contact' },
          { label: 'Browse catalog', href: '/produce', variant: 'outline' },
        ]}
      />

      <section className="bg-background">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <SectionHeading
            eyebrow="Who we serve"
            title="Built for professional kitchens and shop floors"
            align="center"
            className="mb-12"
          />
          <div className="grid gap-6 md:grid-cols-3">
            {segments.map((seg) => (
              <article
                key={seg.title}
                className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 transition-all hover:border-accent/30 hover:shadow-lg hover:shadow-primary/5"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <seg.icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="font-heading text-xl font-semibold text-foreground">{seg.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{seg.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <SectionVisualBreak
        imageKey="hero"
        headline="Kitchen-ready, shelf-ready, market-ready"
        subline="The same care we show retail buyers — at the volumes your business needs."
        href="/contact"
        ctaLabel="Request wholesale quote"
      />

      <ProduceStrip variant="light" />

      <section className="border-y border-border bg-secondary/30">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <SectionHeading
              eyebrow="Pricing"
              title="List prices and volume rates — side by side"
              description="Where we publish rates, you see retail and wholesale upfront. Larger offtake, standing orders and multi-site supply are quoted individually."
            />
            {sampleProduct ? (
              <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Example — {sampleProduct.name}
                </p>
                <div className="mt-4">
                  <ProductPrice
                    unitPrice={sampleProduct.unitPrice}
                    wholesalePrice={sampleProduct.wholesalePrice}
                    unit={sampleProduct.unit}
                    variant="detail"
                    highlight="wholesale"
                  />
                </div>
                <Link
                  href={`/produce/${sampleProduct.slug}`}
                  className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                >
                  View in catalog
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-border bg-card p-6 text-sm text-muted-foreground">
                Contact sales for current wholesale rate cards and seasonal availability.
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="bg-background">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <SectionHeading
            eyebrow="Why DOFVICTO"
            title="A supplier partner, not just a vendor"
            className="mb-10"
          />
          <div className="grid gap-6 sm:grid-cols-3">
            {benefits.map((b) => (
              <div key={b.title} className="rounded-2xl border border-border bg-card p-5">
                <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-accent/15 text-primary">
                  <b.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="font-heading font-semibold text-foreground">{b.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{b.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6 md:py-20">
          <h2 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl text-balance">
            Let&apos;s set up your wholesale account
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-primary-foreground/80">
            Accounts are provisioned by our sales team. Request a quote to get started — we will set up ordering and
            portal access for repeat buyers.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button
              size="lg"
              nativeButton={false}
              render={<Link href="/contact" />}
              className="bg-accent text-accent-foreground hover:bg-accent/90"
            >
              Request wholesale quote
            </Button>
            <Button
              size="lg"
              variant="outline"
              nativeButton={false}
              render={<Link href="/login?callbackUrl=/portal" />}
              className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10"
            >
              Customer login
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}
