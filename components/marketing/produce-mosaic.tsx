import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { getProduceMosaicItems } from '@/lib/marketing-produce-visuals'
import { MarketingImage } from '@/components/marketing/marketing-image'
import { cn } from '@/lib/utils'

type ProduceMosaicProps = {
  className?: string
  linkToCatalog?: boolean
}

export async function ProduceMosaic({ className, linkToCatalog = true }: ProduceMosaicProps) {
  const items = await getProduceMosaicItems(4)
  if (items.length < 4) return null

  const [a, b, c, d] = items

  return (
    <div className={cn('relative', className)}>
      <div className="grid grid-cols-2 gap-3 md:gap-4">
        <div className="space-y-3 md:space-y-4">
          <MosaicTile item={a} className="aspect-[4/5]" priority />
          <MosaicTile item={c} className="aspect-square" />
        </div>
        <div className="space-y-3 pt-6 md:space-y-4 md:pt-10">
          <MosaicTile item={b} className="aspect-square" />
          <MosaicTile item={d} className="aspect-[4/5]" />
        </div>
      </div>

      {linkToCatalog && (
        <Link
          href="/produce"
          className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          Explore full catalog
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  )
}

function MosaicTile({
  item,
  className,
  priority,
}: {
  item: { slug: string; name: string; image: string; tagline: string }
  className?: string
  priority?: boolean
}) {
  return (
    <Link
      href={`/produce/${item.slug}`}
      className={cn(
        'group relative block overflow-hidden rounded-2xl border border-border bg-card shadow-sm',
        'transition-all duration-300 hover:border-accent/40 hover:shadow-md',
        className,
      )}
    >
      <MarketingImage
        src={item.image}
        alt={item.name}
        fill
        priority={priority}
        className="transition-transform duration-700 group-hover:scale-105"
        sizes="(max-width: 768px) 50vw, 25vw"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-primary/70 via-primary/10 to-transparent" aria-hidden="true" />
      <div className="absolute bottom-0 left-0 right-0 p-3">
        <p className="font-heading text-sm font-semibold text-primary-foreground">{item.name}</p>
        <p className="text-[10px] text-primary-foreground/80 line-clamp-1">{item.tagline}</p>
      </div>
    </Link>
  )
}
