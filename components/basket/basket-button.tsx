'use client'

import { ShoppingBasket } from 'lucide-react'
import { useBasket } from '@/components/basket/basket-provider'
import { cn } from '@/lib/utils'

export function BasketButton({ className, showLabel = false }: { className?: string; showLabel?: boolean }) {
  const { count, hydrated, openBasket } = useBasket()
  const visibleCount = hydrated ? count : 0

  return (
    <button
      type="button"
      onClick={openBasket}
      className={cn(
        'relative inline-flex h-10 items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-primary-foreground',
        'transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        showLabel ? 'px-4' : 'w-10',
        className,
      )}
      aria-label={visibleCount > 0 ? `Order list, ${visibleCount} item${visibleCount === 1 ? '' : 's'}` : 'Order list, empty'}
    >
      <ShoppingBasket className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
      {showLabel && <span>Order list</span>}
      {visibleCount > 0 && (
        <span
          className={cn(
            'flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-accent-foreground',
            !showLabel && 'absolute -right-1 -top-1 ring-2 ring-background',
          )}
          aria-hidden="true"
        >
          {visibleCount}
        </span>
      )}
    </button>
  )
}
