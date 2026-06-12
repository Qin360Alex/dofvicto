import Link from 'next/link'
import { MessageCircle, Phone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { contact } from '@/lib/produce'

export function FinalCta() {
  const whatsappHref = `https://wa.me/${contact.whatsappPrimary}?text=${encodeURIComponent(
    'Hello DOFVICTO, I would like to enquire about fresh produce.',
  )}`

  return (
    <section id="contact" className="scroll-mt-20 border-t border-border bg-secondary/30">
      <div className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6 md:py-20">
        <span className="text-sm font-semibold uppercase tracking-wider text-accent">Ready to order?</span>
        <h2 className="mx-auto mt-3 max-w-xl font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl text-balance">
          Let&apos;s get fresh produce on your table
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-muted-foreground text-pretty">
          Request a quotation, call our sales line, or message us on WhatsApp. We respond quickly with availability and
          pricing.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button size="lg" nativeButton={false} render={<Link href="/contact" />}>
            Request a quote
          </Button>
          <Button
            size="lg"
            variant="outline"
            nativeButton={false}
            render={
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" />
            }
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            WhatsApp us
          </Button>
        </div>
        <a
          href={`tel:${contact.phonePrimary.replace(/\s/g, '')}`}
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <Phone className="h-4 w-4" aria-hidden="true" />
          {contact.phonePrimary}
        </a>
      </div>
    </section>
  )
}
