'use client'

import { useMemo, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SELECT_CLASS } from '@/components/dashboard/form-styles'
import { cn } from '@/lib/utils'

export type ProductOption = {
  id: number
  name: string
  unit: string
  unitPrice: string
  wholesalePrice: string
}

export type LineItemDraft = {
  key: string
  productId: number | null
  description: string
  quantity: string
  unit: string
  unitPrice: string
}

// crypto.randomUUID() only exists in secure contexts — it throws when staff test on a phone over
// plain-http LAN. A local counter is all we need for React keys.
let lineSeq = 0
function newLine(): LineItemDraft {
  lineSeq += 1
  return {
    key: `line-${Date.now().toString(36)}-${lineSeq}`,
    productId: null,
    description: '',
    quantity: '1',
    unit: 'kg',
    unitPrice: '0',
  }
}

/** Pick the tier price, falling back to the other tier when it isn't set. */
function priceFor(product: ProductOption, useWholesale: boolean) {
  const wholesale = parseFloat(product.wholesalePrice) || 0
  const retail = parseFloat(product.unitPrice) || 0
  const value = useWholesale ? wholesale || retail : retail || wholesale
  return String(value)
}

export function LineItemsEditor({
  products,
  useWholesale = false,
  priceLabel = 'Unit price (KES)',
  priceKey = 'unitPrice',
  initial = [],
}: {
  products: ProductOption[]
  useWholesale?: boolean
  priceLabel?: string
  /** Form JSON key for unit price/cost */
  priceKey?: 'unitPrice' | 'unitCost'
  initial?: LineItemDraft[]
}) {
  const [lines, setLines] = useState<LineItemDraft[]>(initial.length > 0 ? initial : [newLine()])

  const serialized = useMemo(
    () =>
      JSON.stringify(
        lines
          .filter((l) => l.description && parseFloat(l.quantity) > 0)
          .map(({ productId, description, quantity, unit, unitPrice }) => ({
            productId,
            description,
            quantity,
            unit,
            [priceKey]: unitPrice,
          })),
      ),
    [lines, priceKey],
  )

  const lineTotal = (line: LineItemDraft) => (parseFloat(line.quantity) || 0) * (parseFloat(line.unitPrice) || 0)
  const total = lines.reduce((acc, line) => acc + lineTotal(line), 0)
  const fmt = (n: number) => n.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

  function addLine() {
    setLines((prev) => [...prev, newLine()])
  }

  function removeLine(key: string) {
    setLines((prev) => (prev.length <= 1 ? prev : prev.filter((l) => l.key !== key)))
  }

  function updateLine(key: string, patch: Partial<LineItemDraft>) {
    setLines((prev) => prev.map((l) => (l.key === key ? { ...l, ...patch } : l)))
  }

  function pickProduct(key: string, productId: string) {
    if (!productId) {
      updateLine(key, { productId: null })
      return
    }
    const product = products.find((p) => p.id === Number(productId))
    if (!product) return
    updateLine(key, {
      productId: product.id,
      description: product.name,
      unit: product.unit,
      unitPrice: priceFor(product, useWholesale),
    })
  }

  return (
    <fieldset className="space-y-3">
      <input type="hidden" name="lineItems" value={serialized} readOnly />
      <legend className="sr-only">Line items</legend>
      <div className="flex items-center justify-between gap-2">
        <p className="text-base font-semibold" aria-hidden="true">
          Line items
        </p>
        <Button type="button" variant="outline" size="sm" onClick={addLine}>
          <Plus aria-hidden="true" />
          Add row
        </Button>
      </div>
      <ol className="space-y-3">
        {lines.map((line, index) => {
          const id = (f: string) => `${line.key}-${f}`
          return (
            <li
              key={line.key}
              className="grid grid-cols-6 gap-x-2 gap-y-2.5 rounded-xl border border-border bg-muted/15 p-3 sm:grid-cols-12 sm:items-end"
              aria-label={`Line ${index + 1}`}
            >
              <div className="col-span-6 space-y-1 sm:col-span-4">
                <Label htmlFor={id('product')} className="text-xs text-muted-foreground">
                  Product
                </Label>
                <select
                  id={id('product')}
                  className={SELECT_CLASS}
                  value={line.productId ?? ''}
                  onChange={(e) => pickProduct(line.key, e.target.value)}
                >
                  <option value="">Custom / manual</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-span-6 space-y-1 sm:col-span-3">
                <Label htmlFor={id('desc')} className="text-xs text-muted-foreground">
                  Description
                </Label>
                <Input
                  id={id('desc')}
                  value={line.description}
                  onChange={(e) => updateLine(line.key, { description: e.target.value })}
                  placeholder="Item name"
                />
              </div>
              <div className="col-span-2 space-y-1 sm:col-span-1">
                <Label htmlFor={id('qty')} className="text-xs text-muted-foreground">
                  Qty
                </Label>
                <Input
                  id={id('qty')}
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={line.quantity}
                  onChange={(e) => updateLine(line.key, { quantity: e.target.value })}
                />
              </div>
              <div className="col-span-2 space-y-1 sm:col-span-1">
                <Label htmlFor={id('unit')} className="text-xs text-muted-foreground">
                  Unit
                </Label>
                <Input id={id('unit')} value={line.unit} onChange={(e) => updateLine(line.key, { unit: e.target.value })} />
              </div>
              <div className="col-span-2 space-y-1 sm:col-span-2">
                <Label htmlFor={id('price')} className="text-xs text-muted-foreground">
                  <span className="sm:hidden">Price</span>
                  <span className="hidden sm:inline">{priceLabel}</span>
                </Label>
                <Input
                  id={id('price')}
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={line.unitPrice}
                  onChange={(e) => updateLine(line.key, { unitPrice: e.target.value })}
                />
              </div>
              <div className="col-span-6 flex items-center justify-between gap-2 border-t border-border/60 pt-2 sm:col-span-1 sm:justify-end sm:border-0 sm:pt-0">
                <span className="text-sm font-medium tabular-nums sm:hidden">KES {fmt(lineTotal(line))}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => removeLine(line.key)}
                  disabled={lines.length <= 1}
                  aria-label={`Remove line ${index + 1}`}
                  className={cn('text-muted-foreground hover:text-destructive')}
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </div>
            </li>
          )
        })}
      </ol>
      <p className="text-right text-sm font-semibold text-primary tabular-nums" aria-live="polite">
        Total: KES {fmt(total)}
      </p>
    </fieldset>
  )
}
