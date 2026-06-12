import type { Metadata } from 'next'
import Link from 'next/link'
import {
  Globe,
  PackageCheck,
  ShieldCheck,
  Plane,
  FileCheck,
  Thermometer,
} from 'lucide-react'
import { PageHero } from '@/components/marketing/page-hero'
import { ProduceStrip } from '@/components/marketing/produce-strip'
import { SectionVisualBreak } from '@/components/marketing/section-visual-break'
import { SectionHeading } from '@/components/marketing/section-heading'
import { SocialProof } from '@/components/marketing/social-proof'
import { Button } from '@/components/ui/button'
import { buildPageMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = buildPageMetadata({
  title: 'Export Produce — DOFVICTO Limited',
  description:
    'Export-grade Kenyan fruits and vegetables. Graded, packed and supplied for international buyers with reliable volumes and quality you can plan around.',
  path: '/export',
})

const capabilities = [
  {
    icon: PackageCheck,
    title: 'Export-grade sorting',
    description:
      'Sizing, colour and defect thresholds aligned to your market specification — not whatever is left in the field.',
  },
  {
    icon: Thermometer,
    title: 'Cold-chain aware',
    description:
      'Handling and packing designed to protect shelf life from packhouse to port or nominated forwarder.',
  },
  {
    icon: Globe,
    title: 'Kenyan origin',
    description:
      'Passion fruit, berries, vegetables and more from our farms and vetted grower network across Kenya.',
  },
  {
    icon: ShieldCheck,
    title: 'Traceable supply',
    description:
      'Know where your lot came from. We work with known farms and pack with batch discipline.',
  },
]

const markets = [
  'Middle East & GCC',
  'United Kingdom & EU',
  'East Africa regional',
  'Indian Ocean islands',
]

export default function ExportPage() {
  return (
    <>
      <PageHero
        eyebrow="Export supply"
        title="Kenyan produce for international buyers"
        description="Export-grade fruits and vegetables, carefully graded and packed for air and sea freight. Tell us your market, certification needs and weekly programme — we will respond with availability and pricing."
        imageKey="harvest"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Export' },
        ]}
        ctas={[
          { label: 'Request export quote', href: '/contact' },
          { label: 'Browse catalog', href: '/produce', variant: 'outline' },
        ]}
      />

      <section className="bg-background">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <SectionHeading
            eyebrow="Export capabilities"
            title="Built for buyers who cannot afford inconsistency"
            align="center"
            className="mb-12"
          />
          <div className="grid gap-6 sm:grid-cols-2">
            {capabilities.map((item) => (
              <article
                key={item.title}
                className="flex gap-4 rounded-2xl border border-border bg-card p-6 transition-shadow hover:shadow-md"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <item.icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-heading text-lg font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <ProduceStrip variant="dark" title="Export-grade lines we supply" />

      <SectionVisualBreak
        imageKey="farmField"
        headline="Kenya to the world"
        subline="Air and sea programmes built around your specification — not whatever is left in the field."
        href="/contact"
        ctaLabel="Discuss your market"
      />

      <section className="border-y border-border bg-secondary/30">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <SectionHeading
              eyebrow="Markets served"
              title="Regional and long-haul programmes"
              description="We work with buyers who need recurring volumes — not one-off spot loads. Share your destination and product mix."
            />
            <ul className="grid gap-3 sm:grid-cols-2">
              {markets.map((market) => (
                <li
                  key={market}
                  className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm font-medium text-foreground"
                >
                  <Plane className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  {market}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-background">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <div className="rounded-3xl border border-border bg-gradient-to-br from-primary/5 to-accent/10 p-8 md:p-10">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="flex gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <FileCheck className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-heading text-xl font-semibold text-foreground">Documentation & compliance</h2>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
                    Phytosanitary certificates, packing lists and export paperwork are on our roadmap. For current
                    programmes, our team coordinates documentation requirements with your freight partner — ask us
                    what we support today for your destination.
                  </p>
                </div>
              </div>
              <Button size="lg" nativeButton={false} render={<Link href="/contact" />} className="shrink-0">
                Discuss your market
              </Button>
            </div>
          </div>
        </div>
      </section>

      <SocialProof />

      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6">
          <h2 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl text-balance">
            Planning an export programme?
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-primary-foreground/80">
            Share product list, target market, weekly volume and certification needs. We will respond with grades,
            availability and pricing.
          </p>
          <Button
            size="lg"
            nativeButton={false}
            render={<Link href="/contact" />}
            className="mt-8 bg-accent text-accent-foreground hover:bg-accent/90"
          >
            Request export quote
          </Button>
        </div>
      </section>
    </>
  )
}
