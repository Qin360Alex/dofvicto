import { Quote } from 'lucide-react'
import { SectionHeading } from '@/components/marketing/section-heading'
import { TrustedBy } from '@/components/marketing/trusted-by'
import { ScrollReveal } from '@/components/marketing/scroll-reveal'
import { testimonials } from '@/lib/content/testimonials'
import { getLiveTrustStats } from '@/lib/content/trust'

const segmentLabels: Record<string, string> = {
  wholesale: 'Wholesale',
  retail: 'Retail',
  export: 'Export',
}

export async function SocialProof() {
  const trustStats = await getLiveTrustStats()

  return (
    <section className="border-y border-border bg-secondary/30">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
        <ScrollReveal>
          <div className="mb-12 grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-end">
            <SectionHeading
              eyebrow="Trusted supply"
              title="Buyers who rely on DOFVICTO"
              description="From hotel kitchens to export programmes and home tables — we earn repeat business with consistency, not promises."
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
        </ScrollReveal>

        <ScrollReveal delay={80}>
          <TrustedBy />
        </ScrollReveal>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {testimonials.map((t, i) => (
            <ScrollReveal key={t.quote} delay={i * 60}>
              <figure className="relative flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <Quote className="h-8 w-8 text-accent/40" aria-hidden="true" />
                  <span className="rounded-full border border-border bg-muted/40 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    {segmentLabels[t.segment] ?? t.segment}
                  </span>
                </div>
                <blockquote className="flex-1 text-sm leading-relaxed text-foreground">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-4 border-t border-border pt-4">
                  <p className="font-heading text-sm font-semibold text-foreground">{t.author}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </figcaption>
              </figure>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  )
}
