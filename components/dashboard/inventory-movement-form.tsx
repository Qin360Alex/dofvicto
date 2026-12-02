'use client'

import { useActionState, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowDownToLine, ArrowLeftRight, ArrowUpFromLine, Loader2, Scale, ShoppingCart, Trash2, Truck } from 'lucide-react'
import { toast } from 'sonner'
import { submitMovement, type InventoryActionState } from '@/app/actions/inventory'
import { MOVEMENT_TYPES, MOVEMENT_LABELS, OUTBOUND_TYPES, type MovementType } from '@/lib/inventory-types'
import { Button } from '@/components/ui/button'
import { Combobox, type ComboOption } from '@/components/ui/combobox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

type ProductOption = { id: number; name: string; slug: string; stockQty?: string; unit?: string }

const initialState: InventoryActionState = { success: false, message: '' }

const TYPE_ICON: Record<MovementType, React.ElementType> = {
  purchase: Truck,
  sale: ShoppingCart,
  adjustment: Scale,
  waste: Trash2,
  transfer: ArrowLeftRight,
}

const num = (v: string | undefined) => {
  const n = parseFloat(v ?? '')
  return Number.isFinite(n) ? n : 0
}

export function InventoryMovementForm({ products, defaultProductId }: { products: ProductOption[]; defaultProductId?: number }) {
  const [state, action, pending] = useActionState(submitMovement, initialState)
  const formRef = useRef<HTMLFormElement>(null)
  const [productId, setProductId] = useState(defaultProductId ? String(defaultProductId) : '')
  const [type, setType] = useState<MovementType>('purchase')
  const [qty, setQty] = useState('')

  useEffect(() => {
    if (!state.message) return
    if (state.success) {
      toast.success(state.message)
      setQty('')
    } else {
      toast.error(state.message)
    }
  }, [state])

  const options: ComboOption[] = useMemo(
    () =>
      products.map((p) => ({
        value: String(p.id),
        label: p.name,
        meta: p.stockQty != null ? `${num(p.stockQty).toLocaleString('en-KE')} ${p.unit ?? 'kg'}` : undefined,
      })),
    [products],
  )
  const product = products.find((p) => String(p.id) === productId)
  const current = num(product?.stockQty)
  const q = num(qty)
  // Adjustments are entered as the change (+/-) — the server treats the sign the same way.
  const outbound = OUTBOUND_TYPES.includes(type)
  const after = outbound ? current - q : current + q

  return (
    <Card data-guide="inventory-movement" id="movement">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <span className="sec-tile flex h-9 w-9 items-center justify-center rounded-lg">
            <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
          </span>
          Record stock movement
        </CardTitle>
        <CardDescription>Every change is logged. Stock levels update automatically from the ledger.</CardDescription>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={action} className="space-y-4">
          <input type="hidden" name="type" value={type} />
          <div className="space-y-1.5">
            <Label htmlFor="movement-product">Product *</Label>
            <Combobox
              id="movement-product"
              name="productId"
              options={options}
              value={productId}
              onChange={setProductId}
              required
              disabled={pending}
              placeholder="Search product…"
            />
          </div>

          <fieldset className="space-y-1.5">
            <legend className="text-sm font-medium">What happened? *</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {MOVEMENT_TYPES.map((t) => {
                const Icon = TYPE_ICON[t]
                const on = type === t
                const out = OUTBOUND_TYPES.includes(t)
                return (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setType(t)}
                    className={cn(
                      'flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl border px-1 text-center text-xs font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50',
                      on ? (out ? 'border-amber-400 bg-amber-50 text-amber-900' : 'border-primary bg-primary/5 text-primary') : 'border-border hover:bg-muted',
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {MOVEMENT_LABELS[t]} <span className="font-semibold">{out ? '−' : '+'}</span>
                    </span>
                  </button>
                )
              })}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="quantity">Quantity{product?.unit ? ` (${product.unit})` : ''} *</Label>
              <Input
                id="quantity"
                name="quantity"
                type="text"
                inputMode="decimal"
                required
                value={qty}
                onChange={(e) => setQty(e.target.value.replace(/[^\d.]/g, ''))}
                placeholder="e.g. 50"
                disabled={pending}
                className="h-11 text-base font-semibold tabular-nums sm:h-10"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="expiryDate">Expiry date</Label>
              <Input id="expiryDate" name="expiryDate" type="date" disabled={pending} className="h-11 sm:h-10" />
            </div>
          </div>

          {product && q > 0 && (
            <p
              className={cn(
                'rounded-xl border px-3 py-2 text-sm tabular-nums',
                after < 0 ? 'border-red-200 bg-red-50 text-red-800' : 'border-border bg-muted/30',
              )}
              aria-live="polite"
            >
              {product.name}: {current.toLocaleString('en-KE')} → <strong>{after.toLocaleString('en-KE')}</strong> {product.unit ?? 'kg'}
              {after < 0 && ' — that is more than you have in stock.'}
            </p>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="note">Note</Label>
            <Textarea id="note" name="note" rows={2} placeholder="Batch, supplier, reason for adjustment…" disabled={pending} />
          </div>

          <Button type="submit" className="h-11 w-full sm:h-10 sm:w-auto" disabled={pending || !productId || !(q > 0)}>
            {pending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Recording…
              </>
            ) : (
              <>
                {outbound ? <ArrowUpFromLine className="h-4 w-4" aria-hidden="true" /> : <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />}
                Record {MOVEMENT_LABELS[type].toLowerCase()}
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
