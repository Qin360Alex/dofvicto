'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { AlertTriangle, Copy, History, Minus, Package, Plus, Sparkles, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export type ProductOption = {
  id: number
  name: string
  unit: string
  unitPrice: string
  wholesalePrice: string
  stockQty?: string
}

export type LineItemDraft = {
  key: string
  productId: number | null
  description: string
  quantity: string
  unit: string
  unitPrice: string
  /** User ticked "save this price on the product". */
  learn?: boolean
}

export type PriceMemory = Record<number, { price: string; at: string; ref: string }>

let lineSeq = 0
function newKey() {
  lineSeq += 1
  return `line-${Date.now().toString(36)}-${lineSeq}`
}

export function newLine(partial: Partial<LineItemDraft> = {}): LineItemDraft {
  return { key: newKey(), productId: null, description: '', quantity: '1', unit: 'kg', unitPrice: '', ...partial }
}

const num = (v: string) => {
  const n = parseFloat(v)
  return Number.isFinite(n) ? n : 0
}
const fmt = (n: number) => n.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const shortDate = (iso: string) => new Intl.DateTimeFormat('en-KE', { day: 'numeric', month: 'short' }).format(new Date(iso))

/** Tier price from the catalogue, falling back to the other tier when one isn't set. */
export function catalogPrice(product: ProductOption, useWholesale: boolean): number {
  const wholesale = num(product.wholesalePrice)
  const retail = num(product.unitPrice)
  return useWholesale ? wholesale || retail : retail || wholesale
}

const UNITS = ['kg', 'crate', 'box', 'bunch', 'piece', 'punnet', 'bag', 'tray', 'litre']

/* ─────────────────────────── Product field (free text + suggestions) ─────────────────────────── */

function ProductField({
  id,
  line,
  products,
  useWholesale,
  memory,
  onPick,
  onText,
  autoFocus,
  invalid,
}: {
  id: string
  line: LineItemDraft
  products: ProductOption[]
  useWholesale: boolean
  memory?: PriceMemory
  onPick: (p: ProductOption) => void
  onText: (text: string) => void
  autoFocus?: boolean
  invalid?: boolean
}) {
  const listId = `${id}-list`
  const wrap = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)

  useEffect(() => {
    if (autoFocus) input.current?.focus()
  }, [autoFocus])

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  const q = line.description.trim().toLowerCase()
  const matches = useMemo(() => {
    const list = products.filter((p) => !q || line.productId === p.id || p.name.toLowerCase().includes(q))
    // Products this buyer had before float to the top, then alphabetical.
    return list
      .sort((a, b) => Number(Boolean(memory?.[b.id])) - Number(Boolean(memory?.[a.id])) || a.name.localeCompare(b.name))
      .slice(0, 40)
  }, [products, q, memory, line.productId])

  function pick(p: ProductOption) {
    onPick(p)
    setOpen(false)
  }

  return (
    <div ref={wrap} className="relative">
      <div className="relative">
        <Package className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <input
          ref={input}
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-invalid={invalid || undefined}
          aria-activedescendant={open && matches.length ? `${listId}-${active}` : undefined}
          autoComplete="off"
          spellCheck={false}
          value={line.description}
          placeholder="Type a product…"
          onFocus={() => {
            setOpen(true)
            setActive(0)
          }}
          onChange={(e) => {
            onText(e.target.value)
            setOpen(true)
            setActive(0)
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              setOpen(true)
              setActive((a) => Math.min(matches.length - 1, a + 1))
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              setActive((a) => Math.max(0, a - 1))
            } else if (e.key === 'Enter' && open && matches[active]) {
              e.preventDefault()
              pick(matches[active]!)
            } else if (e.key === 'Escape' || e.key === 'Tab') {
              setOpen(false)
            }
          }}
          className="flex h-11 w-full rounded-lg border border-input bg-background pr-20 pl-9 text-[15px] font-medium outline-none transition-colors placeholder:font-normal placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive sm:h-10 sm:text-sm"
        />
        {line.description && (
          <span
            className={cn(
              'pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
              line.productId ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800',
            )}
          >
            {line.productId ? 'Catalogue' : 'Custom'}
          </span>
        )}
      </div>
      {open && matches.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-40 mt-1.5 max-h-72 w-full min-w-[17rem] overflow-y-auto overscroll-contain rounded-xl border border-border bg-card p-1 shadow-xl"
        >
          {matches.map((p, i) => {
            const mem = memory?.[p.id]
            const price = mem ? num(mem.price) : catalogPrice(p, useWholesale)
            const stock = p.stockQty != null ? num(p.stockQty) : null
            return (
              <li
                key={p.id}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={line.productId === p.id}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => pick(p)}
                onMouseMove={() => setActive(i)}
                className={cn('flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm', i === active && 'bg-muted')}
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{p.name}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    per {p.unit}
                    {stock != null && ` · ${stock > 0 ? `${stock.toLocaleString('en-KE')} in stock` : 'out of stock'}`}
                    {mem && ` · bought before`}
                  </span>
                </span>
                <span className={cn('shrink-0 text-xs tabular-nums', price > 0 ? 'font-medium text-foreground' : 'text-amber-700')}>
                  {price > 0 ? `KES ${fmt(price)}` : 'No price'}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

/* ─────────────────────────── Quantity stepper ─────────────────────────── */

function QtyStepper({ id, value, onChange, onEnter }: { id: string; value: string; onChange: (v: string) => void; onEnter: () => void }) {
  const step = (d: number) => {
    const next = Math.max(0, Math.round((num(value) + d) * 100) / 100)
    onChange(String(next))
  }
  return (
    <div className="flex h-11 items-stretch overflow-hidden rounded-lg border border-input bg-background focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 sm:h-10">
      <button
        type="button"
        tabIndex={-1}
        onClick={() => step(-1)}
        className="flex w-10 shrink-0 items-center justify-center text-muted-foreground hover:bg-muted active:bg-muted sm:w-9"
        aria-label="Decrease quantity"
      >
        <Minus className="h-4 w-4" />
      </button>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/[^\d.]/g, ''))}
        onFocus={(e) => e.target.select()}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp') {
            e.preventDefault()
            step(1)
          } else if (e.key === 'ArrowDown') {
            e.preventDefault()
            step(-1)
          } else if (e.key === 'Enter') {
            e.preventDefault()
            onEnter()
          }
        }}
        className="w-full min-w-0 border-x border-input bg-transparent text-center text-[15px] font-semibold tabular-nums outline-none sm:text-sm"
      />
      <button
        type="button"
        tabIndex={-1}
        onClick={() => step(1)}
        className="flex w-10 shrink-0 items-center justify-center text-muted-foreground hover:bg-muted active:bg-muted sm:w-9"
        aria-label="Increase quantity"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  )
}

/* ─────────────────────────── Editor ─────────────────────────── */

export function LineItemsEditor({
  products,
  useWholesale = false,
  priceLabel = 'Unit price',
  priceKey = 'unitPrice',
  initial = [],
  memory,
  memoryLabel = 'Last charged',
  allowLearnPrices = false,
  learnTier = 'wholesale',
  onTotalChange,
  readOnlyPrices = false,
}: {
  products: ProductOption[]
  useWholesale?: boolean
  priceLabel?: string
  /** Form JSON key for unit price/cost. */
  priceKey?: 'unitPrice' | 'unitCost'
  initial?: LineItemDraft[]
  /** Last price per product for this customer/supplier. */
  memory?: PriceMemory
  memoryLabel?: string
  /** Offer "save this price on the product" when the catalogue price is 0. */
  allowLearnPrices?: boolean
  learnTier?: 'wholesale' | 'retail'
  onTotalChange?: (total: number, count: number) => void
  /** Customer portal: prices come from the catalogue only. */
  readOnlyPrices?: boolean
}) {
  const uid = useId()
  const [lines, setLines] = useState<LineItemDraft[]>(initial.length > 0 ? initial : [newLine()])
  const [focusKey, setFocusKey] = useState<string | null>(null)
  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products])

  const valid = lines.filter((l) => l.description.trim() && num(l.quantity) > 0)
  const serialized = JSON.stringify(
    valid.map(({ productId, description, quantity, unit, unitPrice }) => ({
      productId,
      description: description.trim(),
      quantity,
      unit,
      [priceKey]: unitPrice || '0',
    })),
  )
  const learn = JSON.stringify(
    lines
      .filter((l) => l.learn && l.productId && num(l.unitPrice) > 0)
      .map((l) => ({ productId: l.productId, price: num(l.unitPrice), tier: learnTier })),
  )

  const lineTotal = (l: LineItemDraft) => num(l.quantity) * num(l.unitPrice)
  const total = lines.reduce((a, l) => a + lineTotal(l), 0)
  const missingPrice = valid.filter((l) => !(num(l.unitPrice) > 0)).length

  useEffect(() => {
    onTotalChange?.(total, valid.length)
  }, [total, valid.length, onTotalChange])

  function update(key: string, patch: Partial<LineItemDraft>) {
    setLines((prev) => prev.map((l) => (l.key === key ? { ...l, ...patch } : l)))
  }

  function addLine(after?: string, partial?: Partial<LineItemDraft>) {
    const line = newLine(partial)
    setLines((prev) => {
      if (!after) return [...prev, line]
      const i = prev.findIndex((l) => l.key === after)
      return [...prev.slice(0, i + 1), line, ...prev.slice(i + 1)]
    })
    setFocusKey(line.key)
  }

  function removeLine(key: string) {
    setLines((prev) => (prev.length <= 1 ? [newLine()] : prev.filter((l) => l.key !== key)))
  }

  function duplicate(key: string) {
    const src = lines.find((l) => l.key === key)
    if (src) addLine(key, { productId: src.productId, description: src.description, quantity: src.quantity, unit: src.unit, unitPrice: src.unitPrice })
  }

  function priceFor(p: ProductOption): string {
    const mem = memory?.[p.id]
    if (mem && num(mem.price) > 0) return String(num(mem.price))
    const c = catalogPrice(p, useWholesale)
    return c > 0 ? String(c) : ''
  }

  function pick(key: string, p: ProductOption) {
    // Picking the same product twice merges into the existing line instead of duplicating it.
    const existing = lines.find((l) => l.key !== key && l.productId === p.id)
    if (existing) {
      update(existing.key, { quantity: String(num(existing.quantity) + 1) })
      setLines((prev) => (prev.length > 1 ? prev.filter((l) => l.key !== key) : prev))
      setFocusKey(existing.key)
      return
    }
    update(key, { productId: p.id, description: p.name, unit: p.unit, unitPrice: priceFor(p), learn: false })
  }

  function quickAdd(p: ProductOption) {
    const existing = lines.find((l) => l.productId === p.id)
    if (existing) {
      update(existing.key, { quantity: String(num(existing.quantity) + 1) })
      return
    }
    const blank = lines.find((l) => !l.description.trim())
    const patch = { productId: p.id, description: p.name, unit: p.unit, unitPrice: priceFor(p), quantity: '1' }
    if (blank) update(blank.key, patch)
    else setLines((prev) => [...prev, newLine(patch)])
  }

  const frequent = useMemo(
    () =>
      Object.keys(memory ?? {})
        .map((id) => byId.get(Number(id)))
        .filter((p): p is ProductOption => Boolean(p))
        .slice(0, 8),
    [memory, byId],
  )

  return (
    <fieldset className="space-y-3" data-guide="line-items">
      <input type="hidden" name="lineItems" value={serialized} readOnly />
      {allowLearnPrices && <input type="hidden" name="learnPrices" value={learn} readOnly />}
      <legend className="sr-only">Line items</legend>

      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-base font-semibold" aria-hidden="true">
            Items
          </p>
          <p className="text-xs text-muted-foreground">
            <span className="md:hidden">Type a product name to search</span>
            <span className="hidden md:inline">Type to search · ↑ ↓ adjusts quantity · Enter adds the next line</span>
          </p>
        </div>
      </div>

      {frequent.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5" aria-label="Usual products">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Usual:
          </span>
          {frequent.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => quickAdd(p)}
              className="inline-flex h-8 items-center gap-1 rounded-full border border-border bg-card px-3 text-xs font-medium text-foreground outline-none hover:border-primary/40 hover:bg-primary/5 focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Plus className="h-3 w-3" aria-hidden="true" />
              {p.name}
            </button>
          ))}
        </div>
      )}

      {/* Desktop column headings */}
      <div className="hidden grid-cols-[minmax(0,1fr)_8.5rem_6.5rem_8.5rem_7.5rem_4.5rem] gap-2 px-3 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase md:grid">
        <span>Product / description</span>
        <span className="text-center">Qty</span>
        <span>Unit</span>
        <span>{priceLabel}</span>
        <span className="text-right">Amount</span>
        <span className="sr-only">Actions</span>
      </div>

      <ol className="space-y-2.5">
        {lines.map((line, index) => {
          const id = (f: string) => `${uid}-${line.key}-${f}`
          const product = line.productId ? byId.get(line.productId) : undefined
          const mem = line.productId ? memory?.[line.productId] : undefined
          const catalog = product ? catalogPrice(product, useWholesale) : 0
          const price = num(line.unitPrice)
          const showNoPrice = line.description.trim() && !(price > 0)
          const canLearn = allowLearnPrices && product && !(catalog > 0) && price > 0
          const memDiffers = mem && num(mem.price) > 0 && Math.abs(num(mem.price) - price) > 0.001
          const isLast = index === lines.length - 1
          return (
            <li
              key={line.key}
              aria-label={`Line ${index + 1}`}
              className={cn(
                'rounded-xl border bg-card p-3 shadow-xs transition-colors md:p-2.5',
                showNoPrice && !readOnlyPrices ? 'border-amber-300/80' : 'border-border',
              )}
            >
              <div className="grid grid-cols-2 gap-2.5 md:grid-cols-[minmax(0,1fr)_8.5rem_6.5rem_8.5rem_7.5rem_4.5rem] md:items-center md:gap-2">
                <div className="col-span-2 md:col-span-1">
                  <label htmlFor={id('product')} className="mb-1 block text-xs font-medium text-muted-foreground md:sr-only">
                    Product
                  </label>
                  <ProductField
                    id={id('product')}
                    line={line}
                    products={products}
                    useWholesale={useWholesale}
                    memory={memory}
                    autoFocus={focusKey === line.key}
                    onPick={(p) => pick(line.key, p)}
                    onText={(text) => {
                      // Editing the text keeps the product link only while it still matches.
                      const keep = product && text.trim().toLowerCase() === product.name.toLowerCase()
                      update(line.key, { description: text, productId: keep ? product!.id : null })
                    }}
                  />
                </div>

                <div>
                  <label htmlFor={id('qty')} className="mb-1 block text-xs font-medium text-muted-foreground md:sr-only">
                    Quantity
                  </label>
                  <QtyStepper
                    id={id('qty')}
                    value={line.quantity}
                    onChange={(v) => update(line.key, { quantity: v })}
                    onEnter={() => (isLast ? addLine() : setFocusKey(lines[index + 1]!.key))}
                  />
                </div>

                <div>
                  <label htmlFor={id('unit')} className="mb-1 block text-xs font-medium text-muted-foreground md:sr-only">
                    Unit
                  </label>
                  <input
                    id={id('unit')}
                    list={`${uid}-units`}
                    value={line.unit}
                    onChange={(e) => update(line.key, { unit: e.target.value.slice(0, 16) })}
                    className="flex h-11 w-full rounded-lg border border-input bg-background px-3 text-[15px] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:h-10 sm:text-sm"
                  />
                </div>

                <div className="col-span-1">
                  <label htmlFor={id('price')} className="mb-1 block text-xs font-medium text-muted-foreground md:sr-only">
                    {priceLabel}
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-[11px] font-medium text-muted-foreground">KES</span>
                    <input
                      id={id('price')}
                      type="text"
                      inputMode="decimal"
                      value={line.unitPrice}
                      readOnly={readOnlyPrices}
                      placeholder="0.00"
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => update(line.key, { unitPrice: e.target.value.replace(/[^\d.]/g, '') })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          if (isLast) addLine()
                          else setFocusKey(lines[index + 1]!.key)
                        }
                      }}
                      aria-invalid={(showNoPrice && !readOnlyPrices) || undefined}
                      className="flex h-11 w-full rounded-lg border border-input bg-background pr-2.5 pl-10 text-right text-[15px] font-medium tabular-nums outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 read-only:bg-muted/40 aria-invalid:border-amber-400 sm:h-10 sm:text-sm"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 md:block md:text-right">
                  <span className="text-xs font-medium text-muted-foreground md:hidden">Amount</span>
                  <span className={cn('text-base font-semibold tabular-nums md:text-sm', lineTotal(line) > 0 ? 'text-foreground' : 'text-muted-foreground')}>
                    {fmt(lineTotal(line))}
                  </span>
                </div>

                <div className="col-span-2 flex justify-end gap-1 border-t border-border/60 pt-2 md:col-span-1 md:border-0 md:pt-0">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => duplicate(line.key)}
                    aria-label={`Duplicate line ${index + 1}`}
                    title="Duplicate"
                    className="h-9 w-9 text-muted-foreground md:h-8 md:w-8"
                  >
                    <Copy aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => removeLine(line.key)}
                    aria-label={`Remove line ${index + 1}`}
                    title="Remove"
                    className="h-9 w-9 text-muted-foreground hover:text-destructive md:h-8 md:w-8"
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              </div>

              {(memDiffers || showNoPrice || canLearn) && !readOnlyPrices && (
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
                  {memDiffers && (
                    <button
                      type="button"
                      onClick={() => update(line.key, { unitPrice: String(num(mem!.price)) })}
                      className="inline-flex min-h-8 items-center gap-1 rounded-md px-1 text-sky-800 hover:underline"
                    >
                      <History className="h-3.5 w-3.5" aria-hidden="true" />
                      {memoryLabel} KES {fmt(num(mem!.price))} on {shortDate(mem!.at)} ({mem!.ref}) — use it
                    </button>
                  )}
                  {showNoPrice && (
                    <span className="inline-flex items-center gap-1 text-amber-800">
                      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                      {product && !(catalog > 0) ? 'This product has no price yet — type one.' : 'Add a price.'}
                    </span>
                  )}
                  {canLearn && (
                    <label className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 text-foreground">
                      <input
                        type="checkbox"
                        className="h-4 w-4 accent-primary"
                        checked={Boolean(line.learn)}
                        onChange={(e) => update(line.key, { learn: e.target.checked })}
                      />
                      Save KES {fmt(price)} as {product!.name}’s {learnTier} price
                    </label>
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ol>
      <datalist id={`${uid}-units`}>
        {UNITS.map((u) => (
          <option key={u} value={u} />
        ))}
      </datalist>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button type="button" variant="outline" onClick={() => addLine()} className="h-11 w-full border-dashed sm:h-9 sm:w-auto" data-guide="line-add">
          <Plus aria-hidden="true" />
          Add another item
        </Button>
        <div className="rounded-xl bg-primary/5 px-4 py-2.5 text-right" aria-live="polite">
          <p className="text-xs text-muted-foreground">
            {valid.length} item{valid.length === 1 ? '' : 's'}
            {missingPrice > 0 && !readOnlyPrices && <span className="text-amber-700"> · {missingPrice} without a price</span>}
          </p>
          <p className="text-lg font-semibold text-primary tabular-nums">KES {fmt(total)}</p>
        </div>
      </div>
    </fieldset>
  )
}
