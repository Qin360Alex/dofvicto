import Link from 'next/link'
import { resolveMediaUrl } from '@/lib/marketing-media-store'
import type { HeroMediaKey } from '@/lib/marketing-media-slots'
import { MarketingImage } from '@/components/marketing/marketing-image'
import { cn } from '@/lib/utils'

type SectionVisualBreakProps = {
  imageKey?: HeroMediaKey
  headline?: string
  subline?: string
  href?: string
  ctaLabel?: string
  className?: string
  overlay?: 'light' | 'dark'
}

export async function SectionVisualBreak({
  imageKey = 'farmField',
  headline = 'Quality you can see',
  subline = 'Graded, packed and delivered with care across Kenya.',
  href = '/produce',
  ctaLabel = 'Browse produce',
  className,
  overlay = 'dark',
}: SectionVisualBreakProps) {
  const media = await resolveMediaUrl(imageKey, { width: 1600, height: 500, crop: 'fill', gravity: 'auto' })

  return (
    <section className={cn('relative overflow-hidden', className)}>
      <div className="relative min-h-[220px] md:min-h-[280px]">
        <MarketingImage src={media.src} alt={media.alt} fill sizes="100vw" remountKey={media.cacheKey} className="object-cover" />
        <div
          className={cn(
            'absolute inset-0',
            overlay === 'dark'
              ? 'bg-gradient-to-r from-primary/90 via-primary/75 to-primary/50'
              : 'bg-gradient-to-r from-background/95 via-background/80 to-background/40',
          )}
          aria-hidden="true"
        />
        <div className="relative mx-auto flex max-w-6xl flex-col items-start justify-center gap-3 px-4 py-14 sm:px-6 md:py-16">
          <h2
            className={cn(
              'font-heading text-2xl font-semibold tracking-tight sm:text-3xl text-balance',
              overlay === 'dark' ? 'text-primary-foreground' : 'text-foreground',
            )}
          >
            {headline}
          </h2>
          <p
            className={cn(
              'max-w-lg text-sm sm:text-base',
              overlay === 'dark' ? 'text-primary-foreground/80' : 'text-muted-foreground',
            )}
          >
            {subline}
          </p>
          {href && (
            <Link
              href={href}
              className={cn(
                'mt-1 inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold transition-colors',
                overlay === 'dark'
                  ? 'bg-accent text-accent-foreground hover:bg-accent/90'
                  : 'bg-primary text-primary-foreground hover:bg-primary/90',
              )}
            >
              {ctaLabel}
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}
