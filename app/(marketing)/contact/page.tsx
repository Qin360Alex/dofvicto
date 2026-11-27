import type { Metadata } from 'next'
import { Clock, Mail, MapPin, MessageCircle, Phone, Truck } from 'lucide-react'
import Link from 'next/link'
import { PageHero } from '@/components/marketing/page-hero'
import { FaqSection } from '@/components/marketing/faq-section'
import { ProduceStrip } from '@/components/marketing/produce-strip'
import { QuoteSection } from '@/components/quote-section'
import { faqItems } from '@/lib/content/faq'
import { contact } from '@/lib/produce'
import { hasSecondaryPhone, telHref, whatsappHref } from '@/lib/contact-links'
import { siteContact } from '@/lib/site-contact'
import { getProductOptions } from '@/lib/products'
import { buildPageMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = buildPageMetadata({
  title: 'Contact & Request a Quote — DOFVICTO Limited',
  description:
    'Request a quotation for fresh Kenyan produce. Call, email or WhatsApp DOFVICTO sales — we respond with availability and pricing.',
  path: '/contact',
})

type PageProps = {
  searchParams: Promise<{ product?: string; segment?: string }>
}

export default async function ContactPage({ searchParams }: PageProps) {
  const params = await searchParams
  const productOptions = await getProductOptions()
  const defaultProduct = params.product?.trim() ?? ''
  const defaultSegment = params.segment?.trim() ?? ''

  const waLink = whatsappHref(
    defaultProduct
      ? `Hello DOFVICTO, I'm interested in ${defaultProduct}. Please share pricing and availability.`
      : 'Hello DOFVICTO, I would like to request a quote for fresh produce.',
  )

  return (
    <>
      <PageHero
        compact
        eyebrow="Get in touch"
        title="Request a quotation"
        description="Tell us what you need — volumes, destination and timing. Our sales team responds with availability, grades and pricing."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Contact' },
        ]}
      />

      <section className="bg-background">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
            <div className="space-y-6">
              <div className="rounded-2xl border border-border bg-card p-6">
                <h2 className="font-heading text-lg font-semibold text-foreground">Talk to sales</h2>
                <ul className="mt-5 space-y-4 text-sm">
                  <li className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <div>
                      <p className="font-medium text-foreground">Phone &amp; WhatsApp</p>
                      <a
                        href={telHref(contact.phonePrimary)}
                        className="text-muted-foreground hover:text-primary"
                      >
                        {contact.phonePrimary}
                      </a>
                    </div>
                  </li>
                  {hasSecondaryPhone() && contact.phoneSecondary && (
                    <li className="flex items-start gap-3">
                      <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      <div>
                        <p className="font-medium text-foreground">Alternate line</p>
                        <a
                          href={telHref(contact.phoneSecondary)}
                          className="text-muted-foreground hover:text-primary"
                        >
                          {contact.phoneSecondary}
                        </a>
                      </div>
                    </li>
                  )}
                  <li className="flex items-start gap-3">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <div>
                      <p className="font-medium text-foreground">Email</p>
                      <a href={`mailto:${contact.email}`} className="text-muted-foreground hover:text-primary">
                        {contact.email}
                      </a>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <div>
                      <p className="font-medium text-foreground">Service area</p>
                      <p className="text-muted-foreground">{siteContact.addressLine}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{siteContact.addressDetail}</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <div>
                      <p className="font-medium text-foreground">Business hours</p>
                      <p className="text-muted-foreground">{siteContact.businessHours}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{siteContact.responseTime}</p>
                    </div>
                  </li>
                </ul>
              </div>

              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 rounded-2xl border border-accent/30 bg-gradient-to-r from-accent/10 to-primary/5 p-5 transition-shadow hover:shadow-md"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
                  <MessageCircle className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-heading font-semibold text-foreground">WhatsApp us</p>
                  <p className="text-sm text-muted-foreground">{contact.phonePrimary} · fastest response</p>
                </div>
              </a>

              <div className="rounded-2xl border border-dashed border-border bg-muted/20 p-5 text-sm text-muted-foreground">
                <p className="font-medium text-foreground">What happens next?</p>
                <ol className="mt-3 list-decimal space-y-2 pl-4">
                  <li>We review your enquiry within business hours.</li>
                  <li>Sales confirms grades, volumes and delivery options.</li>
                  <li>You receive a formal quotation by email or WhatsApp.</li>
                </ol>
              </div>
              <div className="rounded-2xl border border-border bg-card p-6">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-primary" aria-hidden="true" />
                  <h2 className="font-heading text-lg font-semibold text-foreground">Delivery zones</h2>
                </div>
                <ul className="mt-4 space-y-3">
                  {siteContact.deliveryZones.map((zone) => (
                    <li key={zone.label} className="text-sm">
                      <p className="font-medium text-foreground">{zone.label}</p>
                      <p className="text-muted-foreground">{zone.detail}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="overflow-hidden rounded-2xl border border-border bg-card">
                <iframe
                  title="DOFVICTO service area map"
                  src={siteContact.mapEmbedUrl}
                  className="aspect-[4/3] w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>

            <QuoteSection
              products={productOptions}
              defaultProduct={defaultProduct}
              defaultSegment={defaultSegment}
              embedded
            />
          </div>
        </div>
      </section>

      <ProduceStrip variant="accent" title="While you wait — explore what we supply" />

      <section className="border-t border-border bg-secondary/20">
        <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 md:py-18">
          <div className="mb-8 space-y-3">
            <span className="text-sm font-semibold uppercase tracking-wider text-accent">Common questions</span>
            <h2 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Before you enquire
            </h2>
            <p className="text-muted-foreground">
              Quick answers below — or see the{' '}
              <Link href="/faq" className="font-medium text-primary underline-offset-4 hover:underline">
                full FAQ
              </Link>
              .
            </p>
          </div>
          <FaqSection items={faqItems.slice(0, 4)} />
        </div>
      </section>
    </>
  )
}
