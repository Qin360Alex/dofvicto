import Link from 'next/link'
import { Phone } from 'lucide-react'
import { WhatsAppIcon } from '@/components/icons/whatsapp-icon'
import { contact } from '@/lib/produce'
import { telHref, whatsappHref } from '@/lib/contact-links'

type FinalCtaProps = {
  title?: string
  subtitle?: string
  whatsappMessage?: string
  quoteHref?: string
  quoteLabel?: string
}

export function FinalCta({
  title = 'Need a weekly supply?',
  subtitle = 'Tell us your volumes — we reply with price and a delivery schedule.',
  whatsappMessage = 'Hello DOFVICTO, I would like a weekly supply quote for my business.',
  quoteHref = '/contact?segment=wholesale',
  quoteLabel = 'Request a quote',
}: FinalCtaProps) {
  return (
    <section id="contact" className="scroll-mt-20 bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between md:py-14">
        <div className="max-w-xl">
          <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl text-balance">{title}</h2>
          <p className="mt-2 text-primary-foreground/75">{subtitle}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <a
            href={whatsappHref(whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 font-semibold text-white transition-colors hover:bg-[#1fb857]"
          >
            <WhatsAppIcon className="h-5 w-5" />
            WhatsApp us
          </a>
          <Link
            href={quoteHref}
            className="inline-flex h-12 items-center justify-center rounded-full bg-accent px-6 font-semibold text-accent-foreground transition-colors hover:bg-accent/90"
          >
            {quoteLabel}
          </Link>
          <a
            href={telHref(contact.phonePrimary)}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full px-3 text-sm font-medium text-primary-foreground/80 hover:text-primary-foreground"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            {contact.phonePrimary}
          </a>
        </div>
      </div>
    </section>
  )
}
