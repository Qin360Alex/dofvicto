import Image from 'next/image'
import Link from 'next/link'
import type { CatalogProduct } from '@/lib/product-types'
import { getPublicAvailability } from '@/lib/product-types'
import { PriceTag } from '@/components/catalog/price-tag'
import { AddToBasketCard } from '@/components/basket/add-to-basket'
import { PRODUCT_PLACEHOLDER } from '@/lib/product-image'
import { cn } from '@/lib/utils'

type ProduceCardProps = {
  product: CatalogProduct
  /** Show the "Ask & order" control (public site). Off in the customer portal. */
  orderable?: boolean
  /** Load the image eagerly — use for cards visible on first paint. */
  priority?: boolean
  className?: string
}

export function ProduceCard({ product, orderable = false, priority = false, className }: ProduceCardProps) {
  const availability = getPublicAvailability(product.stockQty, product.reorderLevel)
  const imageSrc = product.imageUrl || PRODUCT_PLACEHOLDER
  const href = `/produce/${product.slug}`

  return (
    <article
      className={cn(
        'group flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card transition-all duration-300',
        'hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5',
        className,
      )}
    >
      <Link
        href={href}
        className="flex flex-1 flex-col rounded-t-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <div className="relative aspect-square overflow-hidden bg-white">
          <Image
            src={imageSrc}
            alt={product.name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-contain p-3 transition-transform duration-500 group-hover:scale-105 sm:p-4"
          />
          {availability === 'limited' && (
            <span className="absolute left-2.5 top-2.5 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-900">
              Limited
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-1 px-3 pb-2 pt-3 sm:px-4">
          <h3 className="font-heading text-base font-semibold leading-tight text-foreground sm:text-lg">
            {product.name}
          </h3>
          <PriceTag
            unitPrice={product.unitPrice}
            wholesalePrice={product.wholesalePrice}
            unit={product.unit}
            className="mt-auto"
          />
        </div>
      </Link>
      {orderable && (
        <div className="px-3 pb-3 sm:px-4 sm:pb-4">
          <AddToBasketCard
            product={{ slug: product.slug, name: product.name, unit: product.unit, imageUrl: product.imageUrl }}
          />
        </div>
      )}
    </article>
  )
}
