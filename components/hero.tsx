import Link from "next/link"
import { Button } from "@/components/ui/button"
import { MarketingImage } from "@/components/marketing/marketing-image"
import { SegmentChooser } from "@/components/marketing/segment-chooser"
import { resolveMediaUrl } from "@/lib/marketing-media-store"
import { getLiveTrustStats } from "@/lib/content/trust"

export async function Hero() {
  const [hero, stats] = await Promise.all([
    resolveMediaUrl('hero', { width: 900, height: 900, crop: 'fill', gravity: 'auto' }),
    getLiveTrustStats(),
  ])

  return (
    <section className="relative overflow-hidden bg-background">
      <div
        className="pointer-events-none absolute -left-20 top-20 h-72 w-72 rounded-full bg-accent/10 blur-3xl"
        aria-hidden="true"
      />
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-2">
        <div className="space-y-6">
          <span className="inline-flex items-center rounded-full border border-accent/30 bg-accent/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
            Fresh. Natural. Reliable.
          </span>
          <h1 className="font-heading text-5xl font-semibold leading-[1.05] tracking-tight text-foreground text-balance sm:text-6xl">
            Fresh Produce.{" "}
            <span className="text-accent">Grown with care.</span>
          </h1>
          <p className="max-w-md text-lg leading-relaxed text-muted-foreground text-pretty">
            Quality fruits and vegetables from our farms and trusted growers in{" "}
            <span className="font-medium text-primary">Kenya</span> — choose your path below.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button nativeButton={false} render={<Link href="/produce" />} size="lg">
              Browse catalog
            </Button>
            <Button nativeButton={false} render={<Link href="/contact" />} size="lg" variant="outline">
              Request a quote
            </Button>
          </div>
          <SegmentChooser />
          <dl className="grid max-w-md grid-cols-2 gap-4 pt-2 sm:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt className="font-heading text-2xl font-semibold text-primary">{stat.value}</dt>
                <dd className="text-xs text-muted-foreground">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative">
          <div className="absolute -right-8 -top-8 hidden h-40 w-40 rounded-full bg-accent/20 blur-2xl lg:block" aria-hidden="true" />
          <div className="relative overflow-hidden rounded-3xl border border-border bg-card shadow-xl shadow-primary/5">
            <div className="relative aspect-square">
              <MarketingImage
                src={hero.src}
                alt={hero.alt}
                fill
                priority
                remountKey={hero.cacheKey}
                className="object-cover animate-ken-burns-slow"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
