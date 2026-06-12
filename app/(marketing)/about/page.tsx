import type { Metadata } from 'next'
import Link from 'next/link'
import { Leaf, Users, Award, Sprout, Globe, HandHeart, ShoppingCart, Truck } from 'lucide-react'
import { PageHero } from '@/components/marketing/page-hero'
import { ProduceMosaic } from '@/components/marketing/produce-mosaic'
import { OperationsGallery } from '@/components/marketing/operations-gallery'
import { ProduceStrip } from '@/components/marketing/produce-strip'
import { SectionVisualBreak } from '@/components/marketing/section-visual-break'
import { SectionHeading } from '@/components/marketing/section-heading'
import { Button } from '@/components/ui/button'
import { valuePillars } from '@/lib/produce'
import { buildPageMetadata } from '@/lib/seo'

export const metadata: Metadata = buildPageMetadata({
  title: 'About Us — DOFVICTO Limited',
  description:
    'DOFVICTO Limited grows and sources premium Kenyan fruits and vegetables for retail, wholesale and export markets. Fresh, natural, reliable.',
  path: '/about',
})

const storyPoints = [
  {
    icon: Leaf,
    title: 'We plant with nature',
    description:
      'Sustainable growing practices that protect soil, water and the quality of every harvest — because great produce starts underground.',
  },
  {
    icon: Users,
    title: 'We buy from trusted sources',
    description:
      'Our own farms plus a vetted network of Kenyan growers extend supply without compromising on grading, handling or traceability.',
  },
  {
    icon: Award,
    title: 'Quality you can rely on',
    description:
      'Careful sorting, cold-chain awareness and market-ready packing mean your kitchen or shop floor receives produce that looks and lasts.',
  },
]

const pillarIconMap = {
  Sprout,
  Globe,
  HandHeart,
  ShoppingCart,
  Truck,
} as const

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="Our story"
        title="Rooted in Kenyan soil, trusted across markets"
        description="DOFVICTO Limited supplies quality fruits and vegetables — grown on our farms and sourced from partners we know by name — to households, wholesalers and export buyers."
        imageKey="farmField"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'About' },
        ]}
        ctas={[
          { label: 'Browse produce', href: '/produce' },
          { label: 'Get in touch', href: '/contact', variant: 'outline' },
        ]}
      />

      <section className="bg-background">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <SectionHeading
              eyebrow="Who we are"
              title="Fresh produce is our only business"
              description="We are not a general trader — we live in the field, the packhouse and the delivery lane. Every crate that leaves DOFVICTO carries our name, so we treat quality as non-negotiable."
            />
            <ProduceMosaic />
          </div>
        </div>
      </section>

      <SectionVisualBreak
        imageKey="farmField"
        headline="Grown under the Kenyan sun"
        subline="Our fields and partner farms supply the volume — our packhouse supplies the standard."
        href="/produce"
        ctaLabel="View our produce"
      />

      <ProduceStrip variant="light" />

      <section className="border-y border-border bg-secondary/30">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <SectionHeading
            eyebrow="What we believe"
            title="Three principles behind every harvest"
            align="center"
            className="mb-12"
          />
          <ul className="grid gap-6 md:grid-cols-3">
            {storyPoints.map((point) => (
              <li
                key={point.title}
                className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 transition-shadow hover:shadow-md"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <point.icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="font-heading text-lg font-semibold text-foreground">{point.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{point.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <OperationsGallery />

      <section className="bg-background">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <SectionHeading
            eyebrow="Why buyers choose us"
            title="Built for retail shelves and wholesale kitchens"
            description="From a single tray of strawberries to weekly truckloads for a hotel chain — we scale with you."
            className="mb-10"
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {valuePillars.map((pillar) => {
              const Icon = pillarIconMap[pillar.icon] ?? Sprout
              return (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-border bg-card p-5 transition-shadow hover:shadow-md"
                >
                  <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-accent/15 text-primary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-heading font-semibold text-foreground">{pillar.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{pillar.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6 md:py-20">
          <h2 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl text-balance">
            Ready to work with a supplier who shows up?
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-primary-foreground/80">
            Tell us what you need — we will respond with availability, grades and honest pricing.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button
              size="lg"
              nativeButton={false}
              render={<Link href="/contact" />}
              className="bg-accent text-accent-foreground hover:bg-accent/90"
            >
              Contact sales
            </Button>
            <Button
              size="lg"
              variant="outline"
              nativeButton={false}
              render={<Link href="/wholesale" />}
              className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10"
            >
              Wholesale buyers
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}
