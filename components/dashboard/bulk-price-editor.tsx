'use client'

import { useMemo, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { AlertTriangle, Loader2, Save, Search, Undo2 } from 'lucide-react'
import { toast } from 'sonner'
import { saveProductPrices } from '@/app/actions/products'
import { TAX_CODE_INFO, TAX_CODES } from '@/lib/tax'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export type PriceRow = { id: number; name: string; unit: string; category: string | null; unitPrice: string; wholesalePrice: string; taxCode: string | null }

type Draft = { unitPrice: string; wholesalePrice: string; taxCode: string }

const clean = (v: string) => v.replace(/[^\d.]/g, '')
const asNum = (v: string) => (Number.isFinite(parseFloat(v)) ? parseFloat(v) : 0)
const same = (a: string, b: string) => Math.abs(asNum(a) - asNum(b)) < 0.005

/**
 * Spreadsheet-style price list: type straight down the column, Enter moves to the next row.
 * Only changed rows are saved.
 */
export function BulkPriceEditor({ rows, defaultTaxLabel }: { rows: PriceRow[]; defaultTaxLabel: string }) {
  const router = useRouter()
  const original = useMemo(
    () => new Map(rows.map((r) => [r.id, { unitPrice: String(asNum(r.unitPrice) || ''), wholesalePrice: String(asNum(r.wholesalePrice) || ''), taxCode: r.taxCode ?? '' }])),
    [rows],
  )
  const [drafts, setDrafts] = useState<Map<number, Draft>>(() => new Map(original))
  const [q, setQ] = useState('')
  const [onlyMissing, setOnlyMissing] = useState(false)
  const [pending, start] = useTransition()

  const changed = rows.filter((r) => {
    const d = drafts.get(r.id)!
    const o = original.get(r.id)!
    return !same(d.unitPrice, o.unitPrice) || !same(d.wholesalePrice, o.wholesalePrice) || d.taxCode !== o.taxCode
  })
  const missing = rows.filter((r) => {
    const d = drafts.get(r.id)!
    return !(asNum(d.unitPrice) > 0) && !(asNum(d.wholesalePrice) > 0)
  }).length

  const visible = rows.filter((r) => {
    if (q && !`${r.name} ${r.category ?? ''}`.toLowerCase().includes(q.toLowerCase())) return false
    if (onlyMissing) {
      const d = drafts.get(r.id)!
      return !(asNum(d.unitPrice) > 0) || !(asNum(d.wholesalePrice) > 0)
    }
    return true
  })

  function set(id: number, patch: Partial<Draft>) {
    setDrafts((prev) => new Map(prev).set(id, { ...prev.get(id)!, ...patch }))
  }

  function onEnter(e: React.KeyboardEvent<HTMLInputElement>, col: string, index: number) {
    if (e.key !== 'Enter') return
    e.preventDefault()
    const next = document.getElementById(`price-${col}-${index + 1}`) as HTMLInputElement | null
    next?.focus()
    next?.select()
  }

  function save() {
    start(async () => {
      const res = await saveProductPrices(
        changed.map((r) => {
          const d = drafts.get(r.id)!
          return { id: r.id, unitPrice: String(asNum(d.unitPrice)), wholesalePrice: String(asNum(d.wholesalePrice)), taxCode: d.taxCode }
        }),
      )
      if (res.success) {
        toast.success(res.message)
        router.refresh()
      } else toast.error(res.message)
    })
  }

  const inputCls =
    'h-11 w-full rounded-lg border border-input bg-background px-2.5 text-right text-[15px] tabular-nums outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:h-9 sm:text-sm'

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative sm:w-80">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter products…"
            aria-label="Filter products"
            className="h-10 w-full rounded-lg border border-input bg-card pr-3 pl-9 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
        </div>
        <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" className="h-4 w-4 accent-primary" checked={onlyMissing} onChange={(e) => setOnlyMissing(e.target.checked)} />
          Only products missing a price
          {missing > 0 && <span className="rounded-full bg-amber-100 px-2 text-xs font-semibold text-amber-900">{missing}</span>}
        </label>
      </div>

      {missing > 0 && (
        <p className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {missing} product{missing === 1 ? ' has' : 's have'} no price. Orders and quotes fill prices from this list, so set them once here.
        </p>
      )}

      {/* Desktop grid header */}
      <div className="hidden grid-cols-[minmax(0,1fr)_9rem_9rem_11rem] gap-3 px-4 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase md:grid">
        <span>Product</span>
        <span className="text-right">Retail (KES)</span>
        <span className="text-right">Wholesale (KES)</span>
        <span>eTIMS tax type</span>
      </div>

      <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        {visible.map((r, i) => {
          const d = drafts.get(r.id)!
          const o = original.get(r.id)!
          const dirty = !same(d.unitPrice, o.unitPrice) || !same(d.wholesalePrice, o.wholesalePrice) || d.taxCode !== o.taxCode
          return (
            <li
              key={r.id}
              className={cn('grid grid-cols-2 gap-x-3 gap-y-2 px-4 py-3 md:grid-cols-[minmax(0,1fr)_9rem_9rem_11rem] md:items-center', dirty && 'bg-primary/[0.04]')}
            >
              <div className="col-span-2 min-w-0 md:col-span-1">
                <p className="flex items-center gap-2 truncate font-medium">
                  {r.name}
                  {dirty && <span className="h-2 w-2 shrink-0 rounded-full bg-primary" aria-label="changed" />}
                </p>
                <p className="text-xs text-muted-foreground">
                  per {r.unit}
                  {r.category ? ` · ${r.category}` : ''}
                </p>
              </div>
              <label className="space-y-1 md:space-y-0">
                <span className="text-xs text-muted-foreground md:sr-only">Retail (KES)</span>
                <input
                  id={`price-retail-${i}`}
                  inputMode="decimal"
                  value={d.unitPrice}
                  placeholder="0.00"
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => set(r.id, { unitPrice: clean(e.target.value) })}
                  onKeyDown={(e) => onEnter(e, 'retail', i)}
                  className={cn(inputCls, !(asNum(d.unitPrice) > 0) && 'border-amber-300')}
                />
              </label>
              <label className="space-y-1 md:space-y-0">
                <span className="text-xs text-muted-foreground md:sr-only">Wholesale (KES)</span>
                <input
                  id={`price-wholesale-${i}`}
                  inputMode="decimal"
                  value={d.wholesalePrice}
                  placeholder="0.00"
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => set(r.id, { wholesalePrice: clean(e.target.value) })}
                  onKeyDown={(e) => onEnter(e, 'wholesale', i)}
                  className={cn(inputCls, !(asNum(d.wholesalePrice) > 0) && 'border-amber-300')}
                />
              </label>
              <label className="col-span-2 space-y-1 md:col-span-1 md:space-y-0">
                <span className="text-xs text-muted-foreground md:sr-only">eTIMS tax type</span>
                <select
                  value={d.taxCode}
                  onChange={(e) => set(r.id, { taxCode: e.target.value })}
                  className="h-11 w-full rounded-lg border border-input bg-background px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:h-9"
                >
                  <option value="">Default ({defaultTaxLabel})</option>
                  {TAX_CODES.map((c) => (
                    <option key={c} value={c}>
                      {TAX_CODE_INFO[c].label}
                    </option>
                  ))}
                </select>
              </label>
            </li>
          )
        })}
        {visible.length === 0 && <li className="px-4 py-8 text-center text-sm text-muted-foreground">No products match.</li>}
      </ul>

      <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-20 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background/95 p-2.5 shadow-lg backdrop-blur-md lg:bottom-4">
        <p className="px-1 text-sm text-muted-foreground">
          {changed.length ? `${changed.length} change${changed.length === 1 ? '' : 's'} not saved` : 'No changes yet'}
        </p>
        <div className="flex gap-2">
          {changed.length > 0 && (
            <Button type="button" variant="ghost" className="h-10" onClick={() => setDrafts(new Map(original))} disabled={pending}>
              <Undo2 aria-hidden="true" />
              Undo
            </Button>
          )}
          <Button type="button" className="h-10" onClick={save} disabled={pending || changed.length === 0}>
            {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Save aria-hidden="true" />}
            Save {changed.length || ''} price{changed.length === 1 ? '' : 's'}
          </Button>
        </div>
      </div>
    </div>
  )
}
