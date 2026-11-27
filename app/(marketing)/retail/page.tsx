import type { Metadata } from 'next'
import Link from 'next/link'
import { Home, ShoppingBasket, Truck, Heart, ArrowRight } from 'lucide-react'
import { PageHero } from '@/components/marketing/page-hero'
import { ProduceStrip } from '@/components/marketing/produce-strip'
import { SectionHeading } from '@/components/marketing/section-heading'
import { ScrollReveal } from '@/components/marketing/scroll-reveal'
import { Button } from '@/components/ui/button'
import { siteContact } from '@/lib/site-contact'
import { buildPageMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = buildPageMetadata({
  title: 'Retail & Home Orders — DOFVICTO Limited',
  description:
    'Fresh Kenyan fruits and vegetables for households and small retailers. Browse our catalog, order by WhatsApp, or request delivery in Nairobi and environs.',
  path: '/retail',
})

const benefits = [
  {
    icon: ShoppingBasket,
    title: 'Farm-fresh selection',
    description: 'The same quality we supply to hotels and supermarkets — sized and sorted for your table or shop.',
  },
  {
    icon: Truck,
    title: 'Delivery available',
    description: `Scheduled drops across ${siteContact.serviceArea}. Fees quoted upfront based on your order size.`,
  },
  {
    icon: Heart,
    title: 'Honest availability',
    description: 'We tell you what is in season and what is peak today — no bait-and-switch on grades.',
  },
]

export default function RetailPage() {
  return (
    <>
      <PageHero
        eyebrow="Retail & home"
        title="Fresh produce for your home and neighbourhood shop"
        description="Whether you are stocking your kitchen or a corner store, DOFVICTO brings Kenyan fruits and vegetables picked at peak — with the same care we give wholesale buyers."
        imageKey="market"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Retail' },
        ]}
        ctas={[
          { label: 'Browse catalog', href: '/produce' },
          { label: 'Request delivery quote', href: '/contact?segment=retail', variant: 'outline' },
        ]}
      />

      <section className="bg-background">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <ScrollReveal>
            <SectionHeading
              eyebrow="Why shop with us"
              title="Quality you can taste, supply you can trust"
              align="center"
              className="mb-12"
            />
          </ScrollReveal>
          <div className="grid gap-6 md:grid-cols-3">
            {benefits.map((b, i) => (
              <ScrollReveal key={b.title} delay={i * 80}>
                <article className="flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-6 transition-all hover:border-accent/30 hover:shadow-lg hover:shadow-primary/5">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-primary">
                    <b.icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="font-heading text-xl font-semibold text-foreground">{b.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{b.description}</p>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      <ProduceStrip variant="light" title="Popular with home buyers" />

      <section className="border-y border-border bg-secondary/30">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <ScrollReveal>
              <SectionHeading
                eyebrow="How to order"
                title="Three simple ways to get fresh produce"
                description="No complicated checkout — we keep it human. Browse, tell us what you need, and we confirm availability and delivery."
              />
            </ScrollReveal>
            <ScrollReveal delay={100}>
              <ol className="space-y-4">
                {[
                  {
                    step: '1',
                    title: 'Browse the catalog',
                    detail: 'See live availability, grades and list prices for every line.',
                  },
                  {
                    step: '2',
                    title: 'Send your list',
                    detail: 'Use the quote form or WhatsApp — include quantities and your area.',
                  },
                  {
                    step: '3',
                    title: 'We deliver or arrange pickup',
                    detail: `${siteContact.businessHours}. Delivery fees quoted before you confirm.`,
                  },
                ].map((item) => (
                  <li key={item.step} className="flex gap-4 rounded-2xl border border-border bg-card p-5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-heading text-sm font-semibold text-primary">
                      {item.step}
                    </span>
                    <div>
                      <p className="font-medium text-foreground">{item.title}</p>
                      <p className="text-sm text-muted-foreground">{item.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </ScrollReveal>
          </div>
        </div>
      </section>

      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6 md:py-20">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-foreground/10">
            <Home className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="mt-6 font-heading text-3xl font-semibold tracking-tight sm:text-4xl text-balance">
            Ready for your next grocery run?
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-primary-foreground/80">
            Browse what is in stock today, or send us your list — we will confirm pricing and delivery in one conversation.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button
              size="lg"
              nativeButton={false}
              render={<Link href="/produce" />}
              className="bg-accent text-accent-foreground hover:bg-accent/90"
            >
              Browse catalog
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              nativeButton={false}
              render={<Link href="/contact?segment=retail" />}
              className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10"
            >
              Request delivery quote
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}
