'use client'

import { useMemo, useState } from 'react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import type { CatalogProduct } from '@/lib/product-types'
import type { PublicCategory } from '@/lib/products'
import { ProduceCard } from '@/components/catalog/produce-card'
import { CategoryIntroPanel } from '@/components/marketing/category-intro-panel'
import { getCategoryIntro } from '@/lib/content/categories'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type CatalogBrowserProps = {
  products: CatalogProduct[]
  categories: PublicCategory[]
}

export function CatalogBrowser({ products, categories }: CatalogBrowserProps) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<string>('all')
  const [inStockOnly, setInStockOnly] = useState(false)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return products.filter((p) => {
      if (category !== 'all' && p.categorySlug !== category) return false
      if (inStockOnly && Number(p.stockQty) <= 0) return false
      if (!q) return true
      return (
        p.name.toLowerCase().includes(q) ||
        (p.description?.toLowerCase().includes(q) ?? false) ||
        (p.categoryName?.toLowerCase().includes(q) ?? false)
      )
    })
  }, [products, search, category, inStockOnly])

  const hasFilters = search.trim() !== '' || category !== 'all' || inStockOnly
  const categoryIntro = category !== 'all' ? getCategoryIntro(category) : undefined

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              placeholder="Search fruits, vegetables, grades..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
              aria-label="Search produce catalog"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden items-center gap-1.5 text-xs font-medium text-muted-foreground sm:inline-flex">
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Filter
            </span>
            <button
              type="button"
              onClick={() => setCategory('all')}
              className={cn(
                'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                category === 'all'
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-background text-muted-foreground hover:border-primary/30 hover:text-foreground',
              )}
            >
              All ({products.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setCategory(cat.slug)}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                  category === cat.slug
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-background text-muted-foreground hover:border-primary/30 hover:text-foreground',
                )}
              >
                {cat.name} ({cat.count})
              </button>
            ))}
            <button
              type="button"
              onClick={() => setInStockOnly((v) => !v)}
              className={cn(
                'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                inStockOnly
                  ? 'border-accent bg-accent/15 text-foreground'
                  : 'border-border bg-background text-muted-foreground hover:border-primary/30 hover:text-foreground',
              )}
            >
              In stock only
            </button>
            {hasFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearch('')
                  setCategory('all')
                  setInStockOnly(false)
                }}
                className="h-8 gap-1 text-xs"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Clear
              </Button>
            )}
          </div>
        </div>
      </div>

      {categoryIntro && <CategoryIntroPanel intro={categoryIntro} />}

      <p className="text-sm text-muted-foreground">
        Showing <span className="font-medium text-foreground">{filtered.length}</span> of{' '}
        {products.length} products
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-16 text-center">
          <p className="font-heading text-lg font-semibold text-foreground">No matches found</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Try a different search or{' '}
            <a href="/contact" className="font-medium text-primary underline-offset-4 hover:underline">
              contact us
            </a>{' '}
            for seasonal availability.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((item) => (
            <ProduceCard key={item.id} product={item} size="md" />
          ))}
        </div>
      )}
    </div>
  )
}
