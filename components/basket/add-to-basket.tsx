'use client'

import { useState } from 'react'
import { MessageCircle, ShoppingBasket } from 'lucide-react'
import { toast } from 'sonner'
import { useOptionalBasket } from '@/components/basket/basket-provider'
import { QtyStepper } from '@/components/basket/qty-stepper'
import { cn } from '@/lib/utils'

type ProductRef = {
  slug: string
  name: string
  unit: string
  imageUrl: string | null
}

/** Card control: "Ask & order" button that becomes a quantity stepper once added. */
export function AddToBasketCard({ product, className }: { product: ProductRef; className?: string }) {
  const basket = useOptionalBasket()
  if (!basket) return null

  const qty = basket.hydrated ? basket.getQty(product.slug) : 0

  if (qty > 0) {
    return (
      <QtyStepper
        value={qty}
        unit={product.unit}
        label={product.name}
        size="sm"
        showUnit={false}
        onChange={(next) => basket.setQty(product.slug, next)}
        onRemove={() => basket.removeItem(product.slug)}
        className={cn('w-full', className)}
      />
    )
  }

  return (
    <button
      type="button"
      onClick={() => {
        basket.addItem(product, 1)
        toast.success(`${product.name} added`, {
          description: 'Set your quantity, then send your list.',
          duration: 2500,
          action: { label: 'View basket', onClick: basket.openBasket },
        })
      }}
      className={cn(
        'inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-primary px-3 text-sm font-semibold text-primary-foreground',
        'transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        className,
      )}
    >
      <ShoppingBasket className="h-4 w-4" aria-hidden="true" />
      Ask &amp; order
    </button>
  )
}

/** Product page control: pick a quantity, then add and open the basket. */
export function AddToBasketDetail({
  product,
  whatsappHref,
  className,
}: {
  product: ProductRef
  whatsappHref: string
  className?: string
}) {
  const basket = useOptionalBasket()
  const [qty, setQty] = useState(1)
  const inBasket = basket?.hydrated ? basket.getQty(product.slug) : 0

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex flex-col gap-3 sm:flex-row">
        <QtyStepper value={qty} unit={product.unit} label={product.name} onChange={setQty} className="sm:w-44" />
        <button
          type="button"
          disabled={!basket}
          onClick={() => {
            if (!basket) return
            basket.addItem(product, qty)
            setQty(1)
            basket.openBasket()
          }}
          className={cn(
            'inline-flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-6 text-base font-semibold text-primary-foreground sm:h-11 sm:w-auto sm:flex-1',
            'transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60',
          )}
        >
          <ShoppingBasket className="h-5 w-5" aria-hidden="true" />
          Ask &amp; order
        </button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 items-center gap-1.5 font-medium text-[#0e7a6c] hover:underline"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          Ask about this on WhatsApp
        </a>
        {inBasket > 0 && (
          <button
            type="button"
            onClick={basket?.openBasket}
            className="min-h-10 font-medium text-primary underline-offset-4 hover:underline"
          >
            {inBasket} {product.unit} in basket · View
          </button>
        )}
      </div>
    </div>
  )
}
