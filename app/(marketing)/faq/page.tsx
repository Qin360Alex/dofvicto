import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHero } from '@/components/marketing/page-hero'
import { FaqSection } from '@/components/marketing/faq-section'
import { faqItems } from '@/lib/content/faq'
import { Button } from '@/components/ui/button'
import { buildPageMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = buildPageMetadata({
  title: 'FAQ — DOFVICTO Limited',
  description:
    'Frequently asked questions about ordering fresh produce from DOFVICTO — delivery, pricing, wholesale accounts and availability.',
  path: '/faq',
})

export default function FaqPage() {
  return (
    <>
      <PageHero
        compact
        eyebrow="Help centre"
        title="Frequently asked questions"
        description="Ordering, pricing, delivery and accounts."
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'FAQ' },
        ]}
      />

      <section className="bg-background">
        <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 md:py-16">
          <FaqSection items={faqItems} />

          <div className="mt-12 rounded-2xl border border-border bg-secondary/30 p-6 text-center">
            <p className="font-heading text-lg font-semibold text-foreground">Still have questions?</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Our sales team is happy to help with volumes, grades and delivery.
            </p>
            <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
              <Button className="h-11 rounded-full px-6 text-base" nativeButton={false} render={<Link href="/contact" />}>
                Contact sales
              </Button>
              <Button className="h-11 rounded-full px-6 text-base" nativeButton={false} render={<Link href="/produce" />} variant="outline">
                Shop produce
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
