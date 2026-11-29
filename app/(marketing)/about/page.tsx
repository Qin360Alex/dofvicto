import type { Metadata } from 'next'
import { Award, Leaf, Users } from 'lucide-react'
import { PageHero } from '@/components/marketing/page-hero'
import { ProduceMosaic } from '@/components/marketing/produce-mosaic'
import { FarmMediaSection } from '@/components/marketing/farm-media-section'
import { OperationsGallery } from '@/components/marketing/operations-gallery'
import { SectionHeading } from '@/components/marketing/section-heading'
import { FinalCta } from '@/components/marketing/final-cta'
import { buildPageMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = buildPageMetadata({
  title: 'About Us — DOFVICTO Limited',
  description:
    'DOFVICTO Limited grows and sources Kenyan fruits and vegetables for supermarkets, hotels, homes and export buyers. Fresh, natural, reliable.',
  path: '/about',
})

const principles = [
  { icon: Leaf, title: 'We plant with nature', detail: 'Growing practices that protect soil, water and flavour.' },
  { icon: Users, title: 'We buy from trusted sources', detail: 'Our farms plus Kenyan growers we know by name.' },
  { icon: Award, title: 'Quality is non-negotiable', detail: 'Graded, packed and handled with care.' },
]

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="Our story"
        title="Rooted in Kenyan soil"
        description="DOFVICTO grows and sources fresh fruits and vegetables for supermarkets, kitchens, homes and export buyers."
        imageKey="farmField"
        compact
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'About' },
        ]}
        ctas={[
          { label: 'Shop produce', href: '/produce' },
          { label: 'Get in touch', href: '/contact', variant: 'outline' },
        ]}
      />

      <section className="bg-background">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div className="space-y-6">
              <SectionHeading
                eyebrow="Who we are"
                title="Fresh produce is our only business"
                description="Every crate that leaves DOFVICTO carries our name — from the field, through the packhouse, to your door."
              />
              <ul className="space-y-4">
                {principles.map((p) => (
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
            </div>
            <ProduceMosaic />
          </div>
        </div>
      </section>

      <FarmMediaSection />
      <OperationsGallery />
      <FinalCta />
    </>
  )
}
