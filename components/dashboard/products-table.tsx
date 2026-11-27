'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Pencil, Package } from 'lucide-react'
import { toast } from 'sonner'
import { toggleProductActive } from '@/app/actions/products'
import type { CatalogProduct } from '@/lib/product-types'
import { getStockStatus } from '@/lib/product-types'
import { StockBadge } from '@/components/catalog/stock-badge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { TableScroll } from '@/components/dashboard/table-scroll'

export function ProductsTable({
  products,
  canManage = true,
}: {
  products: CatalogProduct[]
  canManage?: boolean
}) {
  async function handleToggle(id: number, current: boolean) {
    await toggleProductActive(id, !current)
    toast.success(current ? 'Product hidden from website' : 'Product is now live')
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-16 text-center">
        <Package className="mb-3 h-10 w-10 text-muted-foreground/50" aria-hidden="true" />
        <p className="font-medium text-foreground">No products yet</p>
        <p className="mt-1 text-sm text-muted-foreground">Add your first product to the catalog.</p>
        <Button nativeButton={false} render={<Link href="/dashboard/products/new" />} className="mt-4">
          Add product
        </Button>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <TableScroll>
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Retail</th>
              <th className="px-4 py-3">Status</th>
              {canManage && <th className="px-4 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {products.map((product) => {
              const stockStatus = getStockStatus(product.stockQty, product.reorderLevel)
              return (
                <tr key={product.id} className="transition-colors hover:bg-muted/20">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-border bg-muted/30">
                        {product.imageUrl ? (
                          <Image
                            src={product.imageUrl}
                            alt=""
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-muted-foreground/40">
                            <Package className="h-5 w-5" aria-hidden="true" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">{product.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{product.slug}</p>
                      </div>
                      {product.featured && (
                        <Badge variant="secondary" className="shrink-0 text-[10px]">
                          Featured
                        </Badge>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{product.categoryName ?? '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-medium tabular-nums">
                        {Number(product.stockQty).toLocaleString()} {product.unit}
                      </span>
                      <StockBadge status={stockStatus} />
                    </div>
                  </td>
                  <td className="px-4 py-3 tabular-nums text-muted-foreground">
                    {Number(product.unitPrice) > 0
                      ? `KES ${Number(product.unitPrice).toLocaleString()}`
                      : '—'}
                  </td>
                  <td className="px-4 py-3">
                    {canManage ? (
                      <button
                        type="button"
                        onClick={() => handleToggle(product.id, product.isActive)}
                        className={cn(
                          'rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors',
                          product.isActive
                            ? 'bg-accent/15 text-foreground hover:bg-accent/25'
                            : 'bg-muted text-muted-foreground hover:bg-muted/80',
                        )}
                      >
                        {product.isActive ? 'Live' : 'Hidden'}
                      </button>
                    ) : (
                      <Badge variant={product.isActive ? 'secondary' : 'outline'}>
                        {product.isActive ? 'Live' : 'Hidden'}
                      </Badge>
                    )}
                  </td>
                  {canManage && (
                    <td className="px-4 py-3 text-right">
                      <Button
                        nativeButton={false}
                        render={<Link href={`/dashboard/products/${product.id}/edit`} />}
                        variant="ghost"
                        size="sm"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                        Edit
                      </Button>
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </TableScroll>
    </div>
  )
}
