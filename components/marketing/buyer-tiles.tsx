import Link from 'next/link'
import { ArrowRight, ChefHat, Globe2, Home, Store } from 'lucide-react'
import { cn } from '@/lib/utils'

const tiles = [
  {
    href: '/wholesale',
    icon: Store,
    title: 'Supermarkets',
    detail: 'Graded, shelf-ready stock on a weekly schedule.',
    cta: 'Wholesale supply',
    primary: true,
  },
  {
    href: '/wholesale',
    icon: ChefHat,
    title: 'Hotels & restaurants',
    detail: 'Kitchen-ready volumes, delivered before service.',
    cta: 'Get a supply quote',
  },
  {
    href: '/produce',
    icon: Home,
    title: 'Homes & small shops',
    detail: 'Order by the kilo — same quality.',
    cta: 'Shop produce',
  },
  {
    href: '/export',
    icon: Globe2,
    title: 'Export buyers',
    detail: 'Export-grade lines for air & sea.',
    cta: 'Export programmes',
  },
] as const

export function BuyerTiles() {
  return (
    <section className="bg-background" aria-labelledby="buyers-heading">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16">
        <h2 id="buyers-heading" className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Who we supply
        </h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
          {tiles.map((tile) => {
            const primary = 'primary' in tile && tile.primary
            return (
              <li key={tile.title}>
                <Link
                  href={tile.href}
                  className={cn(
                    'group flex h-full flex-col gap-3 rounded-2xl border p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    primary
                      ? 'border-primary bg-primary text-primary-foreground hover:shadow-primary/20'
                      : 'border-border bg-card hover:border-primary/30 hover:shadow-primary/5',
                  )}
                >
                  <span
                    className={cn(
                      'flex h-11 w-11 items-center justify-center rounded-xl',
                      primary ? 'bg-primary-foreground/10 text-accent' : 'bg-secondary text-primary',
                    )}
                  >
                    <tile.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-heading text-lg font-semibold">{tile.title}</span>
                  <span className={cn('text-sm', primary ? 'text-primary-foreground/75' : 'text-muted-foreground')}>
                    {tile.detail}
                  </span>
                  <span
                    className={cn(
                      'mt-auto inline-flex items-center gap-1 pt-1 text-sm font-semibold',
                      primary ? 'text-accent' : 'text-primary',
                    )}
                  >
                    {tile.cta}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
