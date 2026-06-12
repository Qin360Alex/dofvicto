import { Tag, Sparkles } from 'lucide-react'
import { formatKes, getProductPricing, type PriceTier } from '@/lib/pricing'
import { cn } from '@/lib/utils'

type ProductPriceProps = {
  unitPrice: string
  wholesalePrice: string
  unit: string
  variant?: 'card' | 'detail' | 'inline'
  highlight?: PriceTier | 'both'
  className?: string
}

function PriceOnRequest({ compact }: { compact?: boolean }) {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-gradient-to-r from-accent/10 to-primary/5',
        compact ? 'px-2.5 py-1' : 'px-3 py-1.5',
      )}
    >
      <Sparkles className={cn('text-accent', compact ? 'h-3 w-3' : 'h-3.5 w-3.5')} aria-hidden="true" />
      <span className={cn('font-medium text-foreground', compact ? 'text-[10px]' : 'text-xs')}>
        Price on request
      </span>
    </div>
  )
}

function PriceRow({
  label,
  amount,
  unit,
  emphasized,
}: {
  label: string
  amount: number
  unit: string
  emphasized?: boolean
}) {
  return (
    <div
      className={cn(
        'rounded-xl border px-3 py-2',
        emphasized
          ? 'border-primary/20 bg-primary/5'
          : 'border-border/80 bg-background/80',
      )}
    >
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className={cn('font-heading font-semibold text-primary', emphasized ? 'text-xl' : 'text-lg')}>
        {formatKes(amount)}
        <span className="text-xs font-normal text-muted-foreground"> /{unit}</span>
      </p>
    </div>
  )
}

export function ProductPrice({
  unitPrice,
  wholesalePrice,
  unit,
  variant = 'card',
  highlight = 'both',
  className,
}: ProductPriceProps) {
  const pricing = getProductPricing(unitPrice, wholesalePrice, unit)

  if (pricing.showOnRequest) {
    return (
      <div className={className}>
        <PriceOnRequest compact={variant === 'card' || variant === 'inline'} />
      </div>
    )
  }

  if (variant === 'inline') {
    const primary =
      highlight === 'wholesale' && pricing.wholesale
        ? pricing.wholesale
        : pricing.retail ?? pricing.wholesale!
    const tier =
      highlight === 'wholesale' && pricing.wholesale ? 'wholesale' : pricing.retail ? 'retail' : 'wholesale'

    return (
      <div className={cn('flex flex-wrap items-end gap-2', className)}>
        <div>
          <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
            {tier === 'wholesale' ? 'Wholesale from' : 'From'}
          </p>
          <p className="font-heading text-lg font-semibold text-primary">
            {formatKes(primary)}
            <span className="text-xs font-normal text-muted-foreground"> /{unit}</span>
          </p>
        </div>
        {pricing.retail && pricing.wholesale && pricing.retail !== pricing.wholesale && (
          <span className="mb-0.5 inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
            <Tag className="h-3 w-3" aria-hidden="true" />
            Wholesale available
          </span>
        )}
      </div>
    )
  }

  if (variant === 'card') {
    const showRetail = pricing.retail !== null
    const showWholesale = pricing.wholesale !== null

    if (showRetail && showWholesale) {
      return (
        <div className={cn('space-y-1.5', className)}>
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p className="text-[10px] text-muted-foreground">Retail</p>
              <p className="font-heading text-base font-semibold text-foreground">
                {formatKes(pricing.retail!)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-medium text-accent">Wholesale</p>
              <p className="font-heading text-base font-semibold text-primary">
                {formatKes(pricing.wholesale!)}
              </p>
            </div>
          </div>
          <p className="text-[10px] text-muted-foreground">per {unit} · volume pricing on request</p>
        </div>
      )
    }

    const single = pricing.retail ?? pricing.wholesale!
    return (
      <div className={className}>
        <p className="text-[10px] text-muted-foreground">from</p>
        <p className="font-heading text-lg font-semibold text-primary">
          {formatKes(single)}
          <span className="text-xs font-normal text-muted-foreground"> /{unit}</span>
        </p>
      </div>
    )
  }

  // detail variant — full dual-tier display
  return (
    <div className={cn('space-y-3', className)}>
      <div className="grid gap-2 sm:grid-cols-2">
        {pricing.retail !== null && (
          <PriceRow label="Retail" amount={pricing.retail} unit={unit} emphasized={highlight === 'retail'} />
        )}
        {pricing.wholesale !== null && (
          <PriceRow
            label="Wholesale"
            amount={pricing.wholesale}
            unit={unit}
            emphasized={highlight === 'wholesale' || highlight === 'both'}
          />
        )}
      </div>
      {pricing.retail !== null && pricing.wholesale !== null && (
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Tag className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
          Larger volumes and contract supply — contact us for tailored pricing.
        </p>
      )}
      {!pricing.wholesale && pricing.retail && (
        <p className="text-xs text-muted-foreground">
          Wholesale and bulk pricing available on request for hotels, restaurants and retailers.
        </p>
      )}
    </div>
  )
}
