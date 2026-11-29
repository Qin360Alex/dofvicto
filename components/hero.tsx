import Image from 'next/image'
import Link from 'next/link'
import { ArrowDown, Building2 } from 'lucide-react'
import type { CatalogProduct } from '@/lib/product-types'
import { PRODUCT_PLACEHOLDER } from '@/lib/product-image'
import { cn } from '@/lib/utils'

/** Collage slots — first item is the large centrepiece. */
const collageSlots = [
  'left-[18%] top-[16%] w-[64%] z-20',
  'left-[0%] top-[2%] w-[36%] z-10',
  'right-[0%] top-[4%] w-[34%] z-10',
  'left-[2%] bottom-[2%] w-[34%] z-30',
  'right-[2%] bottom-[0%] w-[36%] z-30',
]

export function Hero({ products }: { products: CatalogProduct[] }) {
  const collage = products.filter((p) => p.imageUrl).slice(0, collageSlots.length)

  return (
    <section className="relative overflow-hidden border-b border-border/60 bg-gradient-to-b from-secondary/60 to-background">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 pb-7 pt-5 sm:px-6 sm:pb-10 sm:pt-8 md:pb-14 md:pt-12 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:pb-16">
        <div className="space-y-4 sm:space-y-5">
          <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-background/80 px-3 py-1 text-xs font-semibold text-primary">
            <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
            Supplying supermarkets, hotels &amp; homes
          </p>
          <h1 className="font-heading text-[2.1rem] font-semibold leading-[1.05] tracking-tight text-foreground text-balance sm:text-5xl lg:text-6xl">
            Fresh Kenyan produce, <span className="text-leaf">ready to order.</span>
          </h1>
          <p className="max-w-md text-[0.95rem] text-muted-foreground text-pretty sm:text-lg">
            Pick what you need and send your list. We confirm price and delivery on WhatsApp.
          </p>
          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
            <Link
              href="#shop"
              className="inline-flex h-12 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-[0.95rem] font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:px-6 sm:text-base"
            >
              Shop produce
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/wholesale"
              className="inline-flex h-12 items-center justify-center rounded-full border border-primary/25 bg-background px-4 text-[0.95rem] font-semibold text-primary transition-colors hover:bg-secondary sm:px-6 sm:text-base"
            >
              <span className="sm:hidden">Wholesale</span>
              <span className="hidden sm:inline">Wholesale supply</span>
            </Link>
          </div>
        </div>

        {collage.length >= 3 && (
          <div className="relative mx-auto hidden aspect-square w-full max-w-lg lg:block" aria-hidden="true">
            <div className="absolute inset-[8%] rounded-full bg-gradient-to-br from-accent/25 via-secondary to-background" />
            {collage.map((product, i) => (
              <div key={product.slug} className={cn('absolute aspect-square', collageSlots[i])}>
                <Image
                  src={product.imageUrl || PRODUCT_PLACEHOLDER}
                  alt=""
                  fill
                  priority={i === 0}
                  sizes={i === 0 ? '320px' : '180px'}
                  className="rounded-full object-contain mix-blend-multiply drop-shadow-xl"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
