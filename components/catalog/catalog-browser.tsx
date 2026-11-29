'use client'

import { useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import type { CatalogProduct } from '@/lib/product-types'
import type { PublicCategory } from '@/lib/products'
import { ProduceCard } from '@/components/catalog/produce-card'
import { whatsappHref } from '@/lib/contact-links'
import { cn } from '@/lib/utils'

type CatalogBrowserProps = {
  products: CatalogProduct[]
  categories: PublicCategory[]
  showSearch?: boolean
  initialCategory?: string
  /** Number of cards to load eagerly (above the fold). */
  priorityCount?: number
}

const chipBase =
  'inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'

export function CatalogBrowser({
  products,
  categories,
  showSearch = false,
  initialCategory = 'all',
  priorityCount = 4,
}: CatalogBrowserProps) {
  const validInitial = categories.some((c) => c.slug === initialCategory) ? initialCategory : 'all'
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<string>(validInitial)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return products.filter((p) => {
      if (category !== 'all' && p.categorySlug !== category) return false
      if (!q) return true
      return (
        p.name.toLowerCase().includes(q) ||
        (p.description?.toLowerCase().includes(q) ?? false) ||
        (p.categoryName?.toLowerCase().includes(q) ?? false)
      )
    })
  }, [products, search, category])

  const chips = [{ slug: 'all', name: 'All', count: products.length }, ...categories]
  const missingText = search.trim()
    ? `Hello DOFVICTO, do you supply ${search.trim()}?`
    : 'Hello DOFVICTO, I am looking for a product not listed on your website.'

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 sm:pb-0"
          role="group"
          aria-label="Filter by category"
        >
          {chips.map((chip) => {
            const active = category === chip.slug
            return (
              <button
                key={chip.slug}
                type="button"
                onClick={() => setCategory(chip.slug)}
                aria-pressed={active}
                className={cn(
                  chipBase,
                  active
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-foreground hover:border-primary/40',
                )}
              >
                {chip.slug === 'all' ? 'All' : pluralizeCategory(chip.name)}
                <span className={cn('text-xs', active ? 'text-primary-foreground/70' : 'text-muted-foreground')}>
                  {chip.count}
                </span>
              </button>
            )
          })}
        </div>

        {showSearch && (
          <div className="relative w-full sm:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              placeholder="Search produce…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-11 w-full rounded-full border border-input bg-card pl-10 pr-10 sm:h-10 text-base outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 sm:text-sm [&::-webkit-search-cancel-button]:hidden"
              aria-label="Search produce"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <p className="font-heading text-lg font-semibold text-foreground">Not listed yet</p>
          <p className="mt-1 text-sm text-muted-foreground">We may still supply it — just ask.</p>
          <a
            href={whatsappHref(missingText)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Ask on WhatsApp
          </a>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {filtered.map((item, i) => (
            <li key={item.id} className="flex">
              <ProduceCard product={item} orderable priority={i < priorityCount} className="w-full" />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function pluralizeCategory(name: string): string {
  const lower = name.toLowerCase()
  if (lower === 'fruit') return 'Fruits'
  if (lower === 'vegetable') return 'Vegetables'
  return name
}
