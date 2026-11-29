import Image from 'next/image'
import Link from 'next/link'
import type { CatalogProduct } from '@/lib/product-types'
import { PriceTag } from '@/components/catalog/price-tag'
import { AddToBasketCard } from '@/components/basket/add-to-basket'
import { PRODUCT_PLACEHOLDER } from '@/lib/product-image'

/** Compact row list for business buyers building a multi-line order. */
export function SupplyList({ products }: { products: CatalogProduct[] }) {
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
      {products.map((product) => (
        <li key={product.id} className="flex items-center gap-3 p-3 sm:gap-4 sm:px-4">
          <Link
            href={`/produce/${product.slug}`}
            className="flex min-w-0 flex-1 items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:gap-4"
          >
            <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-white sm:h-16 sm:w-16">
              <Image
                src={product.imageUrl || PRODUCT_PLACEHOLDER}
                alt=""
                fill
                sizes="64px"
                className="object-contain p-1"
              />
            </span>
            <div className="min-w-0">
              <p className="truncate font-semibold text-foreground">{product.name}</p>
              <PriceTag unitPrice={product.unitPrice} wholesalePrice={product.wholesalePrice} unit={product.unit} />
            </div>
          </Link>
          <div className="w-[8.5rem] shrink-0 sm:w-40">
            <AddToBasketCard
              product={{ slug: product.slug, name: product.name, unit: product.unit, imageUrl: product.imageUrl }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}
