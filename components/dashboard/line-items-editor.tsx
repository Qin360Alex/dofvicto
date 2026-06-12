'use client'

import { useMemo, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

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

function newLine(): LineItemDraft {
  return {
    key: crypto.randomUUID(),
    productId: null,
    description: '',
    quantity: '1',
    unit: 'kg',
    unitPrice: '0',
  }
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
    [lines],
  )

  const total = lines.reduce((acc, line) => {
    const q = parseFloat(line.quantity) || 0
    const p = parseFloat(line.unitPrice) || 0
    return acc + q * p
  }, 0)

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
    const product = products.find((p) => p.id === Number(productId))
    if (!product) return
    const price = useWholesale ? product.wholesalePrice : product.unitPrice
    updateLine(key, {
      productId: product.id,
      description: product.name,
      unit: product.unit,
      unitPrice: price,
    })
  }

  return (
    <div className="space-y-4">
      <input type="hidden" name="lineItems" value={serialized} readOnly />
      <div className="flex items-center justify-between">
        <Label className="text-base font-semibold">Line items</Label>
        <Button type="button" variant="outline" size="sm" onClick={addLine}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add row
        </Button>
      </div>
      <div className="space-y-3">
        {lines.map((line) => (
          <div
            key={line.key}
            className="grid gap-2 rounded-xl border border-border bg-muted/10 p-3 sm:grid-cols-12 sm:items-end"
          >
            <div className="sm:col-span-4 space-y-1">
              <Label className="text-xs text-muted-foreground">Product</Label>
              <select
                className="flex h-8 w-full rounded-lg border border-input bg-background px-2 text-sm"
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
            <div className="sm:col-span-3 space-y-1">
              <Label className="text-xs text-muted-foreground">Description</Label>
              <Input
                value={line.description}
                onChange={(e) => updateLine(line.key, { description: e.target.value })}
                placeholder="Item name"
              />
            </div>
            <div className="sm:col-span-1 space-y-1">
              <Label className="text-xs text-muted-foreground">Qty</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={line.quantity}
                onChange={(e) => updateLine(line.key, { quantity: e.target.value })}
              />
            </div>
            <div className="sm:col-span-1 space-y-1">
              <Label className="text-xs text-muted-foreground">Unit</Label>
              <Input
                value={line.unit}
                onChange={(e) => updateLine(line.key, { unit: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2 space-y-1">
              <Label className="text-xs text-muted-foreground">{priceLabel}</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={line.unitPrice}
                onChange={(e) => updateLine(line.key, { unitPrice: e.target.value })}
              />
            </div>
            <div className="flex sm:col-span-1 sm:justify-end">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => removeLine(line.key)}
                aria-label="Remove line"
              >
                <Trash2 className="h-4 w-4 text-muted-foreground" />
              </Button>
            </div>
          </div>
        ))}
      </div>
      <p className="text-right text-sm font-semibold text-primary tabular-nums">
        Total: KES {total.toLocaleString('en-KE', { minimumFractionDigits: 2 })}
      </p>
    </div>
  )
}
