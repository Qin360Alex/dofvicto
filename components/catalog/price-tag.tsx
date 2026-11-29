import { formatKes, getProductPricing } from '@/lib/pricing'
import { cn } from '@/lib/utils'

type PriceTagProps = {
  unitPrice: string
  wholesalePrice: string
  unit: string
  size?: 'sm' | 'lg'
  className?: string
}

/**
 * One-line price: wholesale rate first (our main buyers are supermarkets),
 * retail if that is all we publish, otherwise "Ask price".
 */
export function PriceTag({ unitPrice, wholesalePrice, unit, size = 'sm', className }: PriceTagProps) {
  const pricing = getProductPricing(unitPrice, wholesalePrice, unit)
  const amount = pricing.wholesale ?? pricing.retail
  const label = pricing.wholesale ? 'Wholesale' : pricing.retail ? 'Retail' : null

  if (amount === null) {
    return (
      <p className={cn('flex items-baseline gap-1.5', className)}>
        <span className={cn('whitespace-nowrap font-semibold text-primary', size === 'lg' ? 'text-2xl font-heading' : 'text-sm')}>
          Ask price
        </span>
        <span className={cn('whitespace-nowrap text-muted-foreground', size === 'lg' ? 'text-sm' : 'text-xs')}>· per {unit}</span>
      </p>
    )
  }

  return (
    <p className={cn('flex flex-wrap items-baseline gap-x-1.5', className)}>
      <span className={cn('whitespace-nowrap font-semibold text-primary', size === 'lg' ? 'font-heading text-2xl' : 'text-sm')}>
        {formatKes(amount)}
      </span>
      <span className={cn('whitespace-nowrap text-muted-foreground', size === 'lg' ? 'text-sm' : 'text-xs')}>
        / {unit}
        {label ? ` · ${label.toLowerCase()}` : ''}
      </span>
    </p>
  )
}
