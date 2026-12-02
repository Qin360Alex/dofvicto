'use client'

import { useActionState, useCallback, useEffect, useMemo, useState, useTransition } from 'react'
import { CalendarClock, ClipboardList, Loader2, Repeat2, Save } from 'lucide-react'
import { toast } from 'sonner'
import { createPurchaseOrder, type POActionState } from '@/app/actions/purchase-orders'
import { getSupplierBuyingContext, type SupplierBuyingContext } from '@/app/actions/sales-helpers'
import { LineItemsEditor, newLine, type LineItemDraft, type ProductOption } from '@/components/dashboard/line-items-editor'
import { QuickSupplierDialog } from '@/components/dashboard/quick-create-dialogs'
import { FormActions } from '@/components/dashboard/form-actions'
import { Combobox, type ComboOption } from '@/components/ui/combobox'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

type SupplierOption = { id: number; name: string; farmName?: string | null; location?: string | null; phone?: string | null; productsSupplied?: string | null }

const initial: POActionState = { success: false, message: '' }
const fmt = (n: number) => n.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const plusDays = (n: number) => {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return d.toISOString().slice(0, 10)
}

export function POForm({ suppliers: initialSuppliers, products }: { suppliers: SupplierOption[]; products: ProductOption[] }) {
  const [state, formAction, pending] = useActionState(createPurchaseOrder, initial)
  const [suppliers, setSuppliers] = useState(initialSuppliers)
  const [supplierId, setSupplierId] = useState('')
  const [ctx, setCtx] = useState<SupplierBuyingContext | null>(null)
  const [loading, start] = useTransition()
  const [lines, setLines] = useState<LineItemDraft[]>([])
  const [editorKey, setEditorKey] = useState(0)
  const [total, setTotal] = useState(0)
  const [count, setCount] = useState(0)
  const [expected, setExpected] = useState(plusDays(1))
  const [creating, setCreating] = useState<string | null>(null)

  useEffect(() => {
    if (state.message && !state.success) toast.error(state.message)
  }, [state])

  const options: ComboOption[] = useMemo(
    () =>
      suppliers.map((s) => ({
        value: String(s.id),
        label: s.name,
        hint: [s.farmName, s.location, s.productsSupplied].filter(Boolean).join(' · '),
        keywords: s.phone ?? '',
      })),
    [suppliers],
  )

  function onSupplier(v: string) {
    setSupplierId(v)
    setCtx(null)
    if (v) start(async () => setCtx(await getSupplierBuyingContext(Number(v))))
  }

  function repeat() {
    if (!ctx?.lastPo) return
    if (count > 0 && !window.confirm('Replace the items you have entered with the last PO?')) return
    setLines(ctx.lastPo.lines.map((l) => newLine({ productId: l.productId, description: l.description, quantity: String(parseFloat(l.quantity)), unit: l.unit, unitPrice: String(parseFloat(l.unitPrice)) })))
    setEditorKey((k) => k + 1)
  }

  const onTotal = useCallback((t: number, n: number) => {
    setTotal(t)
    setCount(n)
  }, [])

  return (
    <>
      <form action={formAction} className="space-y-4 sm:space-y-5">
        <section className="space-y-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
          <h3 className="flex items-center gap-2 font-semibold">
            <span className="sec-tile flex h-8 w-8 items-center justify-center rounded-lg">
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
            </span>
            Supplier & timing
          </h3>
          <div className="space-y-1.5">
            <Label htmlFor="supplier-picker">Supplier *</Label>
            <Combobox
              id="supplier-picker"
              name="supplierId"
              options={options}
              value={supplierId}
              onChange={onSupplier}
              placeholder="Search supplier, farm or produce…"
              required
              disabled={pending}
              createLabel="Add a new supplier"
              onCreate={(t) => setCreating(t)}
            />
            {loading && <p className="text-xs text-muted-foreground">Loading past purchases…</p>}
          </div>
          {ctx?.lastPo && (
            <div className="flex flex-col gap-2 rounded-xl border border-sky-200 bg-sky-50/70 p-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-sky-950">
                Last PO <strong>{ctx.lastPo.poNumber}</strong> · {ctx.lastPo.lines.length} item{ctx.lastPo.lines.length === 1 ? '' : 's'}
              </p>
              <Button type="button" variant="outline" className="h-10 bg-card sm:h-8" onClick={repeat}>
                <Repeat2 aria-hidden="true" />
                Repeat last PO
              </Button>
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="expectedDate" className="flex items-center gap-1.5">
              <CalendarClock className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              Expected delivery
            </Label>
            <div className="flex flex-wrap items-center gap-2">
              <Input id="expectedDate" name="expectedDate" type="date" value={expected} onChange={(e) => setExpected(e.target.value)} disabled={pending} className="h-10 w-auto" />
              {[
                { d: 0, l: 'Today' },
                { d: 1, l: 'Tomorrow' },
                { d: 3, l: 'In 3 days' },
              ].map(({ d, l }) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setExpected(plusDays(d))}
                  className={cn(
                    'inline-flex h-9 items-center rounded-full border px-3 text-xs font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                    expected === plusDays(d) ? 'border-primary bg-primary/5 text-primary' : 'border-border hover:bg-muted',
                  )}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" name="notes" rows={2} disabled={pending} placeholder="Grade, packaging, pickup instructions…" />
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
          <LineItemsEditor
            key={editorKey}
            products={products}
            initial={lines}
            priceLabel="Unit cost"
            priceKey="unitCost"
            memory={ctx?.lastCosts}
            memoryLabel="Last paid"
            onTotalChange={onTotal}
          />
        </section>

        <FormActions>
          <Button type="submit" className="h-11 sm:h-10" disabled={pending || !supplierId || count === 0}>
            {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Save aria-hidden="true" />}
            Create purchase order
            {total > 0 && <span className="ml-1 font-normal opacity-85">· KES {fmt(total)}</span>}
          </Button>
        </FormActions>
      </form>
      <QuickSupplierDialog
        open={creating !== null}
        onOpenChange={(o) => !o && setCreating(null)}
        initialName={creating ?? ''}
        onCreated={(s) => {
          setSuppliers((prev) => [{ id: s.id, name: s.name }, ...prev])
          onSupplier(String(s.id))
        }}
      />
    </>
  )
}
