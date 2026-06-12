import { ProduceCard } from '@/components/catalog/produce-card'
import {
  getFeaturedProducts,
  getMoreProducts,
  type CatalogProduct,
} from '@/lib/products'

function CatalogGrid({ items }: { items: CatalogProduct[] }) {
  if (items.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-border bg-muted/30 px-6 py-12 text-center text-sm text-muted-foreground">
        Our catalog is being updated. Please contact us for availability.
      </p>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
      {items.map((item) => (
        <ProduceCard key={item.id} product={item} />
      ))}
    </div>
  )
}

export async function ProduceCatalog() {
  const [featured, more] = await Promise.all([getFeaturedProducts(), getMoreProducts()])

  return (
    <section id="produce" className="bg-background">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
        <div className="mb-8 flex flex-col gap-2">
          <span className="text-sm font-semibold uppercase tracking-wider text-accent">
            Our Top Produce
          </span>
          <h2 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl text-balance">
            Picked at peak, packed with care
          </h2>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Live availability from our inventory — retail and wholesale, local and export.
          </p>
        </div>

        <CatalogGrid items={featured} />

        {more.length > 0 && (
          <>
            <div className="mb-8 mt-16 flex flex-col gap-2">
              <span className="text-sm font-semibold uppercase tracking-wider text-accent">
                We Also Offer
              </span>
              <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl text-balance">
                A wider basket of vegetables
              </h2>
            </div>
            <CatalogGrid items={more} />
          </>
        )}

        <p className="mt-8 text-center text-sm text-muted-foreground">
          ...and many other fruits and vegetables. Ask us about seasonal availability and export volumes.
        </p>
      </div>
    </section>
  )
}
