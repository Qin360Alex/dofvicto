import { Badge } from '@/components/ui/badge'
import type { StockStatus } from '@/lib/product-types'
import { cn } from '@/lib/utils'

const CONFIG: Record<
  StockStatus,
  { label: string; className: string }
> = {
  in_stock: {
    label: 'In stock',
    className: 'border-accent/30 bg-accent/15 text-foreground hover:bg-accent/15',
  },
  low_stock: {
    label: 'Low stock',
    className: 'border-amber-300/50 bg-amber-50 text-amber-900 hover:bg-amber-50 dark:bg-amber-950/40 dark:text-amber-100',
  },
  out_of_stock: {
    label: 'Unavailable',
    className: 'border-destructive/20 bg-destructive/10 text-destructive hover:bg-destructive/10',
  },
}

export function StockBadge({
  status,
  className,
}: {
  status: StockStatus
  className?: string
}) {
  const { label, className: statusClass } = CONFIG[status]
  return (
    <Badge variant="outline" className={cn('text-[10px] font-semibold', statusClass, className)}>
      {label}
    </Badge>
  )
}
