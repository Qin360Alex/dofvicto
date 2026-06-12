import { Quote } from 'lucide-react'
import { SectionHeading } from '@/components/marketing/section-heading'
import { testimonials, trustStats } from '@/lib/content/testimonials'

export function SocialProof() {
  return (
    <section className="border-y border-border bg-secondary/30">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
        <div className="mb-12 grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-end">
          <SectionHeading
            eyebrow="Trusted supply"
            title="Buyers who rely on DOFVICTO"
            description="From hotel kitchens to shop floors — we earn repeat business with consistency, not promises."
          />
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {trustStats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-border bg-card px-4 py-3 text-center"
              >
                <dt className="font-heading text-2xl font-semibold text-primary">{stat.value}</dt>
                <dd className="mt-0.5 text-xs text-muted-foreground">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {testimonials.map((t) => (
            <figure
              key={t.quote}
              className="relative flex flex-col rounded-2xl border border-border bg-card p-6 shadow-sm"
            >
              <Quote className="mb-3 h-8 w-8 text-accent/40" aria-hidden="true" />
              <blockquote className="flex-1 text-sm leading-relaxed text-foreground">&ldquo;{t.quote}&rdquo;</blockquote>
              <figcaption className="mt-4 border-t border-border pt-4">
                <p className="font-heading text-sm font-semibold text-foreground">{t.author}</p>
                <p className="text-xs text-muted-foreground">{t.role}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
