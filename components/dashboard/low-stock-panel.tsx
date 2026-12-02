import Link from 'next/link'
import { AlertTriangle, ArrowRight } from 'lucide-react'
import type { CatalogProduct } from '@/lib/product-types'
import { getStockStatus } from '@/lib/product-types'
import { StockBadge } from '@/components/catalog/stock-badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export function LowStockPanel({ items }: { items: CatalogProduct[] }) {
  return (
    <Card data-guide="low-stock" className={items.length > 0 ? 'border-amber-200/60 bg-amber-50/30 dark:bg-amber-950/10' : ''}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <AlertTriangle
            className={items.length > 0 ? 'h-5 w-5 text-amber-600' : 'h-5 w-5 text-muted-foreground'}
            aria-hidden="true"
          />
          Stock alerts
        </CardTitle>
        <CardDescription>
          {items.length > 0
            ? `${items.length} product${items.length === 1 ? '' : 's'} at or below reorder level`
            : 'All products are above reorder levels'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">No low-stock alerts right now. Great job!</p>
        ) : (
          <ul className="space-y-2">
            {items.slice(0, 8).map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-amber-200/40 bg-background/80 px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{item.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {Number(item.stockQty).toLocaleString()} {item.unit} · reorder at{' '}
                    {Number(item.reorderLevel).toLocaleString()}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <StockBadge status={getStockStatus(item.stockQty, item.reorderLevel)} />
                  <Link
                    href={`/dashboard/inventory?product=${item.id}#movement`}
                    scroll={false}
                    className="inline-flex h-8 items-center rounded-md border border-border bg-card px-2 text-xs font-medium hover:bg-muted"
                  >
                    Restock
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
        {items.length > 0 && (
          <Button
            nativeButton={false}
            render={<Link href="/dashboard/products" />}
            variant="outline"
            size="sm"
            className="mt-2 w-full"
          >
            Manage products
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
