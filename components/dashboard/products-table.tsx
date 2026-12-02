'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useMemo, useState, useTransition } from 'react'
import { Loader2, Package, Pencil, Search } from 'lucide-react'
import { toast } from 'sonner'
import { toggleProductActive } from '@/app/actions/products'
import type { CatalogProduct } from '@/lib/product-types'
import { getStockStatus } from '@/lib/product-types'
import { StockBadge } from '@/components/catalog/stock-badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  DesktopTable,
  EmptyState,
  MobileList,
  MobileListItem,
  TBODY,
  TD,
  TH,
  THEAD_ROW,
  TR,
} from '@/components/dashboard/data-list'
import { cn } from '@/lib/utils'

type Filter = 'all' | 'live' | 'hidden' | 'low'

function Thumb({ product }: { product: CatalogProduct }) {
  return (
    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-border bg-muted/30">
      {product.imageUrl ? (
        <Image src={product.imageUrl} alt="" fill className="object-cover" unoptimized />
      ) : (
        <div className="flex h-full items-center justify-center text-muted-foreground/40">
          <Package className="h-5 w-5" aria-hidden="true" />
        </div>
      )}
    </div>
  )
}

export function ProductsTable({ products, canManage = true }: { products: CatalogProduct[]; canManage?: boolean }) {
  const [pending, startTransition] = useTransition()
  const [busyId, setBusyId] = useState<number | null>(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')

  function handleToggle(p: CatalogProduct) {
    setBusyId(p.id)
    startTransition(async () => {
      const result = await toggleProductActive(p.id, !p.isActive)
      if (result.success) toast.success(result.message)
      else toast.error(result.message)
      setBusyId(null)
    })
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return products.filter((p) => {
      if (filter === 'live' && !p.isActive) return false
      if (filter === 'hidden' && p.isActive) return false
      if (filter === 'low' && getStockStatus(p.stockQty, p.reorderLevel) === 'in_stock') return false
      if (!q) return true
      return [p.name, p.slug, p.categoryName].some((v) => v?.toLowerCase().includes(q))
    })
  }, [products, query, filter])

  if (products.length === 0) {
    return (
      <EmptyState
        icon={Package}
        title="No products yet"
        description="Add your first product to the catalog."
        action={
          canManage ? (
            <Button nativeButton={false} render={<Link href="/dashboard/products/new" />}>
              Add product
            </Button>
          ) : undefined
        }
      />
    )
  }

  function liveToggle(p: CatalogProduct, large = false) {
    const busy = busyId === p.id
    if (!canManage) {
      return (
        <span
          className={cn(
            'inline-flex h-6 items-center rounded-full border px-2.5 text-xs font-medium',
            p.isActive ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-border bg-muted/70 text-muted-foreground',
          )}
        >
          {p.isActive ? 'Live' : 'Hidden'}
        </span>
      )
    }
    return (
      <button
        type="button"
        onClick={() => handleToggle(p)}
        disabled={pending}
        aria-pressed={p.isActive}
        aria-label={`${p.name} is ${p.isActive ? 'live on the website' : 'hidden'} — tap to ${p.isActive ? 'hide' : 'publish'}`}
        className={cn(
          'inline-flex h-7 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60',
          p.isActive ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-border bg-muted/70 text-muted-foreground',
          large && 'min-h-10 px-3 text-sm',
        )}
      >
        {busy ? (
          <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
        ) : (
          <span className={cn('h-1.5 w-1.5 rounded-full', p.isActive ? 'bg-emerald-500' : 'bg-muted-foreground/50')} aria-hidden="true" />
        )}
        {p.isActive ? 'Live' : 'Hidden'}
      </button>
    )
  }

  const filters: { key: Filter; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'live', label: 'Live' },
    { key: 'hidden', label: 'Hidden' },
    { key: 'low', label: 'Low / out' },
  ]

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products"
            aria-label="Search products"
            className="h-10 bg-card pl-9"
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto [scrollbar-width:none]" role="group" aria-label="Filter products">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              aria-pressed={filter === f.key}
              className={cn(
                'inline-flex min-h-10 shrink-0 items-center rounded-full border px-3.5 text-sm font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50',
                filter === f.key ? 'sec-tile sec-border' : 'border-border bg-card text-muted-foreground hover:text-foreground',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
          No products match this filter.
        </p>
      ) : (
        <>
          <MobileList label="Products">
            {filtered.map((p) => (
              <MobileListItem
                key={p.id}
                href={canManage ? `/dashboard/products/${p.id}/edit` : undefined}
                leading={<Thumb product={p} />}
                title={p.name}
                subtitle={p.categoryName ?? undefined}
                value={
                  Number(p.unitPrice) > 0 || Number(p.wholesalePrice) > 0 ? (
                    `KES ${Number(Number(p.unitPrice) > 0 ? p.unitPrice : p.wholesalePrice).toLocaleString()}`
                  ) : (
                    <span className="text-xs font-medium text-amber-700">No price</span>
                  )
                }
                badge={<StockBadge status={getStockStatus(p.stockQty, p.reorderLevel)} />}
                meta={
                  <span className="tabular-nums">
                    {Number(p.stockQty).toLocaleString()} {p.unit} in stock
                  </span>
                }
                extra={liveToggle(p, true)}
              />
            ))}
          </MobileList>

          <DesktopTable>
            <table className="w-full min-w-170 text-sm">
              <thead>
                <tr className={THEAD_ROW}>
                  <th className={TH}>Product</th>
                  <th className={TH}>Category</th>
                  <th className={TH}>Stock</th>
                  <th className={cn(TH, 'text-right')}>Retail</th>
                  <th className={cn(TH, 'text-right')}>Wholesale</th>
                  <th className={TH}>Website</th>
                  {canManage && (
                    <th className={cn(TH, 'text-right')}>
                      <span className="sr-only">Actions</span>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className={TBODY}>
                {filtered.map((p) => (
                  <tr key={p.id} className={TR}>
                    <td className={TD}>
                      <div className="flex items-center gap-3">
                        <Thumb product={p} />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground">
                            {p.name}
                            {p.featured && (
                              <span className="ml-2 rounded-full bg-muted px-1.5 py-0.5 align-middle text-[10px] font-medium text-muted-foreground">
                                Featured
                              </span>
                            )}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">{p.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className={cn(TD, 'text-muted-foreground')}>{p.categoryName ?? '—'}</td>
                    <td className={TD}>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium tabular-nums">
                          {Number(p.stockQty).toLocaleString()} {p.unit}
                        </span>
                        <StockBadge status={getStockStatus(p.stockQty, p.reorderLevel)} />
                      </div>
                    </td>
                    <td className={cn(TD, 'text-right tabular-nums')}>
                      {Number(p.unitPrice) > 0 ? `KES ${Number(p.unitPrice).toLocaleString()}` : <span className="text-xs font-medium text-amber-700">Not set</span>}
                    </td>
                    <td className={cn(TD, 'text-right tabular-nums')}>
                      {Number(p.wholesalePrice) > 0 ? `KES ${Number(p.wholesalePrice).toLocaleString()}` : <span className="text-xs font-medium text-amber-700">Not set</span>}
                    </td>
                    <td className={TD}>{liveToggle(p)}</td>
                    {canManage && (
                      <td className={cn(TD, 'text-right')}>
                        <Button nativeButton={false} render={<Link href={`/dashboard/products/${p.id}/edit`} />} variant="ghost" size="sm">
                          <Pencil aria-hidden="true" />
                          Edit
                        </Button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </DesktopTable>
        </>
      )}
    </div>
  )
}
