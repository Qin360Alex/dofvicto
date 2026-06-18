import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { MarketingImage } from '@/components/marketing/marketing-image'
import { resolveMediaUrl } from '@/lib/marketing-media-store'
import { Button } from '@/components/ui/button'

export async function HomeAboutTeaser() {
  const farm = await resolveMediaUrl('farmField', { width: 900, height: 675, crop: 'fill', gravity: 'auto' })

  return (
    <section id="about" className="scroll-mt-20 bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-2">
        <div className="relative order-2 overflow-hidden rounded-3xl border border-primary-foreground/10 shadow-xl lg:order-1">
          <div className="relative aspect-[4/3]">
            <MarketingImage src={farm.src} alt={farm.alt} fill sizes="(max-width: 1024px) 100vw, 50vw" remountKey={farm.cacheKey} />
          </div>
        </div>

        <div className="order-1 space-y-6 lg:order-2">
          <span className="text-sm font-semibold uppercase tracking-wider text-accent">From farm to market</span>
          <h2 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl text-balance">
            Rooted in Kenyan soil, trusted across markets
          </h2>
          <p className="leading-relaxed text-primary-foreground/80 text-pretty">
            DOFVICTO grows and sources premium fruits and vegetables for retail shoppers, wholesale buyers and export
            markets. Sustainable practices, vetted farmers, careful grading — fresh, natural and reliable.
          </p>
          <Button
            nativeButton={false}
            render={<Link href="/about" />}
            variant="secondary"
            className="bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20"
          >
            Our story
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </section>
  )
}
