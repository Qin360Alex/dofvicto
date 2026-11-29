import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { MarketingImage } from '@/components/marketing/marketing-image'
import { resolveMarketingSlot } from '@/lib/marketing-media-store'
import type { MarketingSlotId } from '@/lib/marketing-media-slots'
import { cn } from '@/lib/utils'

type Cta = {
  label: string
  href: string
  variant?: 'default' | 'outline'
}

type PageHeroProps = {
  eyebrow?: string
  title: string
  description?: string
  image?: string
  imageKey?: MarketingSlotId
  imageAlt?: string
  ctas?: Cta[]
  breadcrumbs?: { label: string; href?: string }[]
  className?: string
  compact?: boolean
}

export async function PageHero({
  eyebrow,
  title,
  description,
  image,
  imageKey,
  imageAlt,
  ctas,
  breadcrumbs,
  className,
  compact,
}: PageHeroProps) {
  const heroImage = imageKey
    ? await resolveMarketingSlot(imageKey, { width: 960, height: 720, crop: 'fill', gravity: 'auto' })
    : image
      ? { src: image, alt: imageAlt ?? title }
      : null

  return (
    <section
      className={cn(
        'relative overflow-hidden border-b border-border bg-gradient-to-br from-secondary/50 via-background to-background',
        compact ? 'py-7 sm:py-12 md:py-16' : 'py-10 sm:py-16 md:py-24',
        className,
      )}
    >
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-accent/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-16 left-0 h-48 w-48 rounded-full bg-primary/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-4 sm:mb-6">
            <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
              {breadcrumbs.map((crumb, i) => (
                <li key={crumb.label} className="flex items-center gap-1">
                  {i > 0 && <ChevronRight className="h-3.5 w-3.5 opacity-50" aria-hidden="true" />}
                  {crumb.href ? (
                    <Link href={crumb.href} className="transition-colors hover:text-primary">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="font-medium text-foreground">{crumb.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className={cn('grid items-center gap-10', heroImage && 'lg:grid-cols-2')}>
          <div className="space-y-4 sm:space-y-5">
            {eyebrow && (
              <span className="inline-flex items-center rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
                {eyebrow}
              </span>
            )}
            <h1 className="font-heading text-[2rem] font-semibold leading-[1.1] tracking-tight text-foreground text-balance sm:text-5xl">
              {title}
            </h1>
            {description && (
              <p className="max-w-xl text-base leading-relaxed text-muted-foreground text-pretty sm:text-lg">{description}</p>
            )}
            {ctas && ctas.length > 0 && (
              <div className={cn('grid gap-2.5 sm:flex sm:gap-3', ctas.length > 1 && 'grid-cols-2')}>
                {ctas.map((cta) => (
                  <Link
                    key={cta.href}
                    href={cta.href}
                    className={cn(
                      'inline-flex h-12 items-center justify-center rounded-full px-4 text-center text-[0.95rem] font-semibold leading-tight transition-colors sm:px-6 sm:text-base',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                      cta.variant === 'outline'
                        ? 'border border-primary/25 bg-background text-primary hover:bg-secondary'
                        : 'bg-primary text-primary-foreground hover:bg-primary/90',
                    )}
                  >
                    {cta.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {heroImage && (
            <div
              className={cn(
                'relative overflow-hidden rounded-3xl border border-border bg-card shadow-2xl shadow-primary/5',
                // On phones a compact hero goes straight to the content.
                compact && 'hidden lg:block',
              )}
            >
              <div className="absolute inset-0 z-10 bg-gradient-to-t from-primary/25 to-transparent" aria-hidden="true" />
              <div className="relative aspect-[4/3]">
                <MarketingImage
                  src={heroImage.src}
                  alt={heroImage.alt}
                  fill
                  priority
                  remountKey={'cacheKey' in heroImage ? heroImage.cacheKey : undefined}
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
