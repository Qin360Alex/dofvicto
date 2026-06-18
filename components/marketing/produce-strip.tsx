import Link from 'next/link'
import { getProduceStripItems } from '@/lib/marketing-produce-visuals'
import { MarketingImage } from '@/components/marketing/marketing-image'
import { cn } from '@/lib/utils'

type ProduceStripProps = {
  title?: string
  className?: string
  variant?: 'light' | 'dark' | 'accent'
}

const variantStyles = {
  light: 'bg-secondary/40 border-border',
  dark: 'bg-primary text-primary-foreground border-primary-foreground/10',
  accent: 'bg-gradient-to-r from-accent/10 via-secondary/50 to-primary/5 border-border',
}

export async function ProduceStrip({
  title = 'From our farms & trusted growers',
  className,
  variant = 'light',
}: ProduceStripProps) {
  const items = await getProduceStripItems()
  const isDark = variant === 'dark'

  if (items.length === 0) return null

  return (
    <section
      className={cn('overflow-hidden border-y py-8', variantStyles[variant], className)}
      aria-label="Featured produce gallery"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {title && (
          <p
            className={cn(
              'mb-5 text-center text-xs font-semibold uppercase tracking-widest',
              isDark ? 'text-primary-foreground/70' : 'text-muted-foreground',
            )}
          >
            {title}
          </p>
        )}
      </div>

      <div className="relative">
        <div className="flex gap-4 overflow-x-auto px-4 pb-2 scrollbar-thin sm:justify-center sm:px-6 md:gap-5">
          {items.map((item) => (
            <Link
              key={item.slug}
              href={`/produce/${item.slug}`}
              className={cn(
                'group relative shrink-0 overflow-hidden rounded-2xl border transition-all duration-300',
                'hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/10',
                isDark
                  ? 'border-primary-foreground/15 bg-primary-foreground/5'
                  : 'border-border/80 bg-card',
                'w-28 sm:w-32',
              )}
            >
              <div className="relative aspect-square overflow-hidden">
                <MarketingImage
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="128px"
                  className="transition-transform duration-500 group-hover:scale-110"
                />
                <div
                  className={cn(
                    'absolute inset-0 bg-gradient-to-t to-transparent',
                    isDark ? 'from-primary/80 via-primary/20' : 'from-foreground/50 via-transparent',
                  )}
                  aria-hidden="true"
                />
              </div>
              <p
                className={cn(
                  'px-2 py-2 text-center text-[11px] font-medium leading-tight',
                  isDark ? 'text-primary-foreground' : 'text-foreground',
                )}
              >
                {item.name}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
