import { Quote } from 'lucide-react'
import { testimonials, type Testimonial } from '@/lib/content/testimonials'
import { cn } from '@/lib/utils'

type SocialProofProps = {
  title?: string
  /** Only show testimonials from these buyer segments. */
  segments?: Testimonial['segment'][]
  className?: string
}

export function SocialProof({ title = 'What buyers say', segments, className }: SocialProofProps) {
  const items = segments ? testimonials.filter((t) => segments.includes(t.segment)) : testimonials
  if (items.length === 0) return null

  return (
    <section className={cn('bg-secondary/40', className)} aria-labelledby="testimonials-heading">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16">
        <h2
          id="testimonials-heading"
          className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
        >
          {title}
        </h2>
        <ul
          className={cn(
            '-mx-4 mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:overflow-visible md:px-0 md:pb-0 lg:gap-4',
            items.length >= 4 ? 'md:grid-cols-2 xl:grid-cols-4' : items.length === 1 ? 'md:grid-cols-1 md:max-w-2xl' : 'md:grid-cols-2',
          )}
        >
          {items.map((t) => (
            <li key={t.quote} className="w-[85%] shrink-0 snap-start sm:w-[60%] md:w-auto">
              <figure className="flex h-full flex-col rounded-2xl border border-border bg-card p-5">
                <Quote className="h-6 w-6 text-accent" aria-hidden="true" />
                <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-foreground">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-4 border-t border-border pt-3">
                  <p className="text-sm font-semibold text-foreground">{t.author}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
