import type { Metadata } from 'next'
import { Clock, Mail, MapPin, MessageCircle, Phone, Truck } from 'lucide-react'
import Link from 'next/link'
import { PageHero } from '@/components/marketing/page-hero'
import { QuoteSection } from '@/components/quote-section'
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
        description="Tell us what you need. We reply with price, grades and delivery."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Contact' },
        ]}
      />

      <section className="bg-background">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
            <div className="order-2 space-y-6 lg:order-1">
              <div className="rounded-2xl border border-border bg-card p-6">
                <h2 className="font-heading text-lg font-semibold text-foreground">Talk to sales</h2>
                <ul className="mt-5 space-y-4 text-sm">
                  <li className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <div>
                      <p className="font-medium text-foreground">Phone &amp; WhatsApp</p>
                      <a
                        href={telHref(contact.phonePrimary)}
                        className="inline-block py-2.5 text-muted-foreground hover:text-primary"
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
                          className="inline-block py-2.5 text-muted-foreground hover:text-primary"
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
                      <a href={`mailto:${contact.email}`} className="inline-block py-2.5 text-muted-foreground hover:text-primary">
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
                <p className="mt-3">
                  More answers in our{' '}
                  <Link href="/faq" className="inline-block py-2.5 font-medium text-primary underline-offset-4 hover:underline">
                    FAQ
                  </Link>
                  .
                </p>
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
            </div>

            <div className="order-1 lg:order-2">
              <QuoteSection
                products={productOptions}
                defaultProduct={defaultProduct}
                defaultSegment={defaultSegment}
                embedded
              />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
