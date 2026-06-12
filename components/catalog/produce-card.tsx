import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, Sprout } from 'lucide-react'
import type { CatalogProduct } from '@/lib/product-types'
import { getStockStatus } from '@/lib/product-types'
import { ProductPrice } from '@/components/catalog/product-price'
import { StockBadge } from '@/components/catalog/stock-badge'
import { cn } from '@/lib/utils'

type ProduceCardProps = {
  product: CatalogProduct
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function ProduceCard({ product, size = 'sm', className }: ProduceCardProps) {
  const status = getStockStatus(product.stockQty, product.reorderLevel)
  const imageSrc = product.imageUrl || '/placeholder.svg'
  const href = `/produce/${product.slug}`

  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300',
        'hover:-translate-y-1 hover:border-accent/30 hover:shadow-xl hover:shadow-primary/5',
        className,
      )}
    >
      <Link href={href} className="absolute inset-0 z-10 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
        <span className="sr-only">View {product.name}</span>
      </Link>

      <div
        className={cn(
          'relative overflow-hidden bg-gradient-to-br from-secondary/50 to-primary/5',
          size === 'sm' && 'aspect-square',
          size === 'md' && 'aspect-[4/3]',
          size === 'lg' && 'aspect-[5/4]',
        )}
      >
        {product.imageUrl ? (
          <Image
            src={imageSrc}
            alt={product.name}
            width={400}
            height={400}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-primary/40">
            <Sprout className="h-12 w-12" aria-hidden="true" />
            <span className="text-xs font-medium uppercase tracking-wider">Fresh produce</span>
          </div>
        )}
        <div className="absolute top-3 left-3">
          <StockBadge status={status} />
        </div>
        {product.categoryName && (
          <div className="absolute top-3 right-3">
            <span className="rounded-full bg-background/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground backdrop-blur-sm">
              {product.categoryName}
            </span>
          </div>
        )}
        <div className="absolute bottom-3 right-3 opacity-0 transition-opacity group-hover:opacity-100">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-background/90 text-primary shadow-sm backdrop-blur-sm">
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
      </div>

      <div className={cn('relative flex flex-1 flex-col', size === 'sm' ? 'p-4' : 'p-5')}>
        <h3
          className={cn(
            'font-heading font-semibold text-foreground',
            size === 'sm' ? 'text-base' : 'text-lg',
          )}
        >
          {product.name}
        </h3>
        {product.description && (
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{product.description}</p>
        )}
        <div className="mt-auto pt-3">
          <ProductPrice
            unitPrice={product.unitPrice}
            wholesalePrice={product.wholesalePrice}
            unit={product.unit}
            variant="card"
          />
        </div>
        {product.grade && (
          <p className="mt-2 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
            Grade {product.grade}
          </p>
        )}
      </div>
    </article>
  )
}
