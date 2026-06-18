import { getOperationsGallery } from '@/lib/marketing-media-store'
import { MarketingImage } from '@/components/marketing/marketing-image'
import { SectionHeading } from '@/components/marketing/section-heading'

export async function OperationsGallery() {
  const items = await getOperationsGallery()
  if (items.length === 0) return null

  return (
    <section className="border-y border-border bg-background">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
        <SectionHeading
          eyebrow="Behind the supply"
          title="From packhouse to delivery"
          description="Real operations — inventory, quality checks, and transport — not stock photos."
          align="center"
          className="mb-10"
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <figure
              key={item.slot}
              className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <MarketingImage
                  src={item.displayUrl}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="transition-transform duration-500 group-hover:scale-105"
                  remountKey={item.cacheKey}
                />
              </div>
              <figcaption className="p-4">
                <p className="font-heading text-sm font-semibold text-foreground">{item.label}</p>
                <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{item.description}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
