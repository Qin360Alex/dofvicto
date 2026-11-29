import type { Metadata } from 'next'
import { FileCheck, Globe, PackageCheck, Plane, ShieldCheck, Thermometer } from 'lucide-react'
import { PageHero } from '@/components/marketing/page-hero'
import { ProduceCard } from '@/components/catalog/produce-card'
import { SocialProof } from '@/components/marketing/social-proof'
import { FinalCta } from '@/components/marketing/final-cta'
import { getFeaturedProducts } from '@/lib/products'
import { buildPageMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = buildPageMetadata({
  title: 'Export Produce from Kenya — DOFVICTO Limited',
  description:
    'Export-grade Kenyan passion fruit, berries, chillies and vegetables. Graded and packed for air and sea freight, with reliable weekly volumes.',
  path: '/export',
})

const capabilities = [
  { icon: PackageCheck, title: 'Export-grade sorting', detail: 'Sized to your market spec.' },
  { icon: Thermometer, title: 'Cold-chain aware', detail: 'Packed to protect shelf life.' },
  { icon: ShieldCheck, title: 'Traceable lots', detail: 'Known farms, batch discipline.' },
  { icon: Globe, title: 'Kenyan origin', detail: 'Our farms & vetted growers.' },
]

const markets = ['Middle East & GCC', 'United Kingdom & EU', 'East Africa', 'Indian Ocean islands']

export default async function ExportPage() {
  const exportLines = await getFeaturedProducts()

  return (
    <>
      <PageHero
        eyebrow="Export supply"
        title="Kenyan produce for international buyers"
        description="Export-grade lines for air and sea programmes. Share your market and weekly volume — we reply with grades and pricing."
        imageKey="harvest"
        compact
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Export' },
        ]}
        ctas={[
          { label: 'Request export quote', href: '/contact?segment=export' },
          { label: 'See export lines', href: '#export-lines', variant: 'outline' },
        ]}
      />

      <section className="border-b border-border/70 bg-card" aria-label="Export capabilities">
        <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-5 px-4 py-7 sm:px-6 lg:grid-cols-4">
          {capabilities.map((c) => (
            <li key={c.title} className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                <c.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-semibold text-foreground">{c.title}</span>
                <span className="block text-xs text-muted-foreground">{c.detail}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section id="export-lines" className="scroll-mt-20 bg-background" aria-labelledby="export-lines-heading">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14">
          <h2
            id="export-lines-heading"
            className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
          >
            Export-grade lines
          </h2>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
            {exportLines.map((item) => (
              <li key={item.id} className="flex">
                <ProduceCard product={item} orderable className="w-full" />
              </li>
            ))}
          </ul>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Markets we serve</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {markets.map((m) => (
                  <li
                    key={m}
                    className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-medium text-foreground"
                  >
                    <Plane className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    {m}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-border bg-secondary/40 p-4">
              <FileCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">Documentation:</span> we coordinate phytosanitary and
                packing paperwork with your freight partner — ask what we support for your destination.
              </p>
            </div>
          </div>
        </div>
      </section>

      <SocialProof title="From our export buyers" segments={['export']} />
      <FinalCta
        title="Planning an export programme?"
        subtitle="Send your product list, market and weekly volume."
        whatsappMessage="Hello DOFVICTO, I would like to discuss an export programme."
        quoteHref="/contact?segment=export"
        quoteLabel="Request export quote"
      />
    </>
  )
}
