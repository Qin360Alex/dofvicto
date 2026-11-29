import type { Metadata } from 'next'
import Link from 'next/link'
import { CheckCircle2, MessageCircle, Mail, Phone, ArrowRight } from 'lucide-react'
import { PageHero } from '@/components/marketing/page-hero'
import { contact } from '@/lib/produce'
import { buyerSegmentOptions } from '@/lib/site-contact'
import { telHref, whatsappHref } from '@/lib/contact-links'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = {
  title: 'Thank You — DOFVICTO Limited',
  description: 'Your quotation request has been received. Our sales team will be in touch shortly.',
}

type PageProps = {
  searchParams: Promise<{ name?: string; product?: string; email?: string; segment?: string }>
}

export default async function ThankYouPage({ searchParams }: PageProps) {
  const params = await searchParams
  const name = params.name?.trim() || 'there'
  const product = params.product?.trim()
  const email = params.email?.trim()
  const segment = params.segment?.trim()
  const segmentLabel = buyerSegmentOptions.find((o) => o.value === segment)?.label

  const whatsappText = product
    ? `Hello DOFVICTO, I just submitted a quote request for ${product}. Following up here.`
    : 'Hello DOFVICTO, I just submitted a quote request on your website. Following up here.'
  const waLink = whatsappHref(whatsappText)

  return (
    <>
      <PageHero
        compact
        title="Thank you"
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Thank you' }]}
      />

      <section className="bg-background">
        <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 md:py-16">
          <div className="text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent/15 text-accent">
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            </span>
            <h1 className="mt-6 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Thanks, {name}!
            </h1>
            <p className="mx-auto mt-4 max-w-md text-muted-foreground">
              We&apos;ve received your request{product ? ` for ${product}` : ''}
              {segmentLabel ? ` as a ${segmentLabel.toLowerCase()} enquiry` : ''} and our sales team will review it
              shortly.
              {email ? ` A confirmation has been sent to ${email}.` : ' Share your email next time for instant confirmation.'}
            </p>
          </div>

          <div className="mt-10 space-y-4 rounded-2xl border border-border bg-card p-6">
            <h2 className="font-heading text-lg font-semibold text-foreground">What happens next</h2>
            <ol className="space-y-4">
              {[
                {
                  step: '1',
                  title: 'We review your enquiry',
                  detail: 'Usually within one business day — often much faster on WhatsApp.',
                },
                {
                  step: '2',
                  title: 'Sales confirms details',
                  detail: 'Grades, volumes, delivery window and pricing tailored to your order.',
                },
                {
                  step: '3',
                  title: 'You receive a quotation',
                  detail: 'By email or WhatsApp — confirm to proceed with harvest and dispatch.',
                },
              ].map((item) => (
                <li key={item.step} className="flex gap-4">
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
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-2xl border border-accent/30 bg-accent/10 p-4 transition-shadow hover:shadow-md"
            >
              <MessageCircle className="h-5 w-5 text-accent" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-foreground">Chat on WhatsApp</p>
                <p className="text-xs text-muted-foreground">Fastest follow-up</p>
              </div>
            </a>
            <a
              href={telHref(contact.phonePrimary)}
              className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-shadow hover:shadow-md"
            >
              <Phone className="h-5 w-5 text-primary" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-foreground">{contact.phonePrimary}</p>
                <p className="text-xs text-muted-foreground">Call sales</p>
              </div>
            </a>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button className="h-11 rounded-full px-6 text-base" nativeButton={false} render={<Link href="/produce" />}>
              Browse more produce
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button className="h-11 rounded-full px-6 text-base" nativeButton={false} render={<Link href="/" />} variant="outline">
              Back to home
            </Button>
          </div>

          <p className="mt-8 flex items-center justify-center gap-2 text-center text-xs text-muted-foreground">
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            You can also reach us at{' '}
            <a href={`mailto:${contact.email}`} className="font-medium text-primary hover:underline">
              {contact.email}
            </a>
          </p>
        </div>
      </section>
    </>
  )
}
