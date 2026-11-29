import type { Metadata } from 'next'
import { BadgeCheck, CalendarClock, Scale } from 'lucide-react'
import { PageHero } from '@/components/marketing/page-hero'
import { SupplyList } from '@/components/catalog/supply-list'
import { SocialProof } from '@/components/marketing/social-proof'
import { FinalCta } from '@/components/marketing/final-cta'
import { getCatalogProducts } from '@/lib/products'
import { buildPageMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = buildPageMetadata({
  title: 'Supermarket & Wholesale Produce Supply — DOFVICTO Limited',
  description:
    'Weekly fresh produce supply for supermarkets, hotels, restaurants and institutions in Kenya. Shelf-ready grading, scheduled delivery and volume pricing.',
  path: '/wholesale',
})

const points = [
  { icon: BadgeCheck, title: 'Shelf-ready grading', detail: 'Every delivery matches the spec you approve.' },
  { icon: CalendarClock, title: 'Scheduled drops', detail: 'Weekly or daily, timed to your receiving window.' },
  { icon: Scale, title: 'Volume pricing', detail: 'Rates set on your weekly offtake.' },
]

const steps = ['Send your list', 'We confirm price & schedule', 'Delivered on your day']

export default async function WholesalePage() {
  const products = await getCatalogProducts()

  return (
    <>
      <PageHero
        eyebrow="Supermarkets & wholesale"
        title="Weekly fresh supply for supermarkets & kitchens"
        description="Graded, packed and delivered on schedule — from our farms and trusted Kenyan growers."
        imageKey="packhouse"
        compact
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Wholesale' },
        ]}
        ctas={[
          { label: 'Build your order', href: '#supply-list' },
          { label: 'Request a quote', href: '/contact?segment=wholesale', variant: 'outline' },
        ]}
      />

      <section className="border-b border-border/70 bg-card" aria-label="Why supermarkets buy from us">
        <ul className="mx-auto grid max-w-7xl gap-5 px-4 py-7 sm:grid-cols-3 sm:px-6">
          {points.map((p) => (
            <li key={p.title} className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                <p.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-semibold text-foreground">{p.title}</span>
                <span className="block text-sm text-muted-foreground">{p.detail}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section id="supply-list" className="scroll-mt-20 bg-background" aria-labelledby="supply-heading">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 md:py-14">
          <h2 id="supply-heading" className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Build your order
          </h2>
          <ol className="mb-6 mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
            {steps.map((step, i) => (
              <li key={step} className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
                  {i + 1}
                </span>
                {step}
                {i < steps.length - 1 && (
                  <span aria-hidden="true" className="text-border">
                    —
                  </span>
                )}
              </li>
            ))}
          </ol>
          <SupplyList products={products} />
        </div>
      </section>

      <SocialProof title="Trusted by produce buyers" segments={['wholesale']} />
      <FinalCta />
    </>
  )
}
