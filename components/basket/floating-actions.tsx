'use client'

import { usePathname } from 'next/navigation'
import { ArrowRight, ShoppingBasket } from 'lucide-react'
import { useBasket } from '@/components/basket/basket-provider'
import { BasketSheet } from '@/components/basket/basket-sheet'
import { WhatsAppFab } from '@/components/whatsapp-fab'

/**
 * Bottom-of-screen actions for the public site:
 * an order bar once the basket has items, otherwise the WhatsApp button.
 */
export function FloatingActions() {
  const { count, items, hydrated, isOpen, openBasket } = useBasket()
  const pathname = usePathname()
  const showBar = hydrated && count > 0
  // Product and contact pages carry their own WhatsApp actions; a floating button would cover the main CTA.
  const showFab = !pathname.startsWith('/produce/') && !pathname.startsWith('/contact')

  const units = items.reduce<Record<string, number>>((acc, i) => {
    acc[i.unit] = (acc[i.unit] ?? 0) + i.qty
    return acc
  }, {})
  const summary = Object.entries(units)
    .map(([unit, qty]) => `${qty} ${unit}`)
    .join(' · ')

  return (
    <>
      {showBar ? (
        <>
          {/* Spacer so the fixed bar never covers the footer. */}
          <div className="h-24 bg-sidebar" aria-hidden="true" />
          {!isOpen && (
            <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-5">
              <button
                type="button"
                onClick={openBasket}
                className="mx-auto flex w-full max-w-xl items-center gap-3 rounded-2xl bg-primary px-4 py-3 text-left text-primary-foreground shadow-2xl shadow-primary/30 transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-foreground/10">
                  <ShoppingBasket className="h-5 w-5" aria-hidden="true" />
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-accent-foreground">
                    {count}
                  </span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">
                    {count} item{count === 1 ? '' : 's'} in your list
                  </span>
                  <span className="block truncate text-xs text-primary-foreground/70">{summary}</span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-accent px-3 py-2 text-sm font-semibold text-accent-foreground">
                  Send
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>
            </div>
          )}
        </>
      ) : showFab ? (
        <WhatsAppFab />
      ) : null}
      <BasketSheet />
    </>
  )
}
