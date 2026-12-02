'use client'

import { useActionState, useCallback, useEffect, useMemo, useState, useTransition } from 'react'
import Link from 'next/link'
import { CalendarClock, CheckCircle2, FileText, Loader2, MapPin, Repeat2, Send, ShoppingCart, Truck } from 'lucide-react'
import { toast } from 'sonner'
import type { QuotationActionState } from '@/app/actions/quotations'
import type { OrderActionState } from '@/app/actions/orders'
import { getCustomerSalesContext, type CustomerSalesContext } from '@/app/actions/sales-helpers'
import { LineItemsEditor, newLine, type LineItemDraft, type ProductOption } from '@/components/dashboard/line-items-editor'
import { QuickCustomerDialog, type CreatedCustomer } from '@/components/dashboard/quick-create-dialogs'
import { FormActions } from '@/components/dashboard/form-actions'
import { Combobox, type ComboOption } from '@/components/ui/combobox'
import { SwitchField } from '@/components/ui/switch-field'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { CUSTOMER_SEGMENT_LABELS, type CustomerSegment } from '@/lib/customer-types'
import { cn } from '@/lib/utils'

export type CustomerOption = {
  id: number
  name: string
  businessName?: string | null
  phone?: string | null
  email?: string | null
  segment: string
  location?: string | null
}

type Props = {
  mode: 'quotation' | 'order'
  customers: CustomerOption[]
  products: ProductOption[]
  defaultCustomerId?: number
  /** Pre-filled lines (e.g. "Repeat order" from an order page). */
  initialLines?: LineItemDraft[]
  action: (prev: QuotationActionState | OrderActionState, formData: FormData) => Promise<QuotationActionState | OrderActionState>
}

const initial = { success: false, message: '' }
const fmt = (n: number) => n.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const isoDay = (d: Date) => d.toISOString().slice(0, 10)
const plusDays = (n: number) => {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return isoDay(d)
}

function Section({ icon: Icon, title, children, aside }: { icon: React.ElementType; title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 font-semibold">
          <span className="sec-tile flex h-8 w-8 items-center justify-center rounded-lg">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
          {title}
        </h3>
        {aside}
      </div>
      {children}
    </section>
  )
}

export function SalesDocumentForm({ mode, customers: initialCustomers, products, defaultCustomerId, initialLines, action }: Props) {
  const [state, formAction, pending] = useActionState(action, initial)
  const [customers, setCustomers] = useState(initialCustomers)
  const preset = customers.find((c) => c.id === defaultCustomerId)
  const [customerId, setCustomerId] = useState<string>(preset ? String(preset.id) : '')
  const [address, setAddress] = useState(preset?.location ?? '')
  const [autoAddress, setAutoAddress] = useState(preset?.location ?? '')
  const [ctx, setCtx] = useState<CustomerSalesContext | null>(null)
  const [loadingCtx, startCtx] = useTransition()
  const [editorKey, setEditorKey] = useState(0)
  const [lines, setLines] = useState<LineItemDraft[]>(initialLines ?? [])
  const [total, setTotal] = useState(0)
  const [count, setCount] = useState(0)
  const [creating, setCreating] = useState<string | null>(null)
  const [validUntil, setValidUntil] = useState(plusDays(14))
  const [showNotes, setShowNotes] = useState(false)

  useEffect(() => {
    if (state.message && !state.success) toast.error(state.message)
  }, [state])

  const customer = customers.find((c) => String(c.id) === customerId)
  const useWholesale = customer ? customer.segment !== 'retail' : true

  const loadContext = useCallback((id: string) => {
    if (!id) {
      setCtx(null)
      return
    }
    startCtx(async () => {
      const res = await getCustomerSalesContext(Number(id))
      setCtx(res)
    })
  }, [])

  // Load context for a preset customer (e.g. /orders/new?customer=12).
  useEffect(() => {
    if (preset) loadContext(String(preset.id))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function onCustomer(value: string) {
    setCustomerId(value)
    const next = customers.find((c) => String(c.id) === value)
    // Replace the address only if the user hasn't typed their own.
    if (!address.trim() || address === autoAddress) {
      setAddress(next?.location ?? '')
      setAutoAddress(next?.location ?? '')
    }
    loadContext(value)
  }

  function repeatLast() {
    if (!ctx?.lastOrder) return
    const hasWork = count > 0
    if (hasWork && !window.confirm('Replace the items you have entered with the last order?')) return
    setLines(
      ctx.lastOrder.lines.map((l) =>
        newLine({ productId: l.productId, description: l.description, quantity: String(parseFloat(l.quantity)), unit: l.unit, unitPrice: String(parseFloat(l.unitPrice)) }),
      ),
    )
    setEditorKey((k) => k + 1)
    toast.success(`Loaded ${ctx.lastOrder.lines.length} items from ${ctx.lastOrder.orderNumber}`)
  }

  function onCreated(c: CreatedCustomer) {
    setCustomers((prev) => [{ id: c.id, name: c.name, segment: c.segment, location: c.location }, ...prev])
    onCustomer(String(c.id))
  }

  const options: ComboOption[] = useMemo(
    () =>
      customers.map((c) => ({
        value: String(c.id),
        label: c.businessName?.trim() ? `${c.businessName} (${c.name})` : c.name,
        hint: [CUSTOMER_SEGMENT_LABELS[c.segment as CustomerSegment] ?? c.segment, c.location].filter(Boolean).join(' · '),
        keywords: [c.phone, c.email].filter(Boolean).join(' '),
      })),
    [customers],
  )

  const onTotal = useCallback((t: number, n: number) => {
    setTotal(t)
    setCount(n)
  }, [])

  const isOrder = mode === 'order'

  return (
    <>
    <form action={formAction} className="space-y-4 sm:space-y-5" data-guide="sales-doc-form">
      <Section icon={isOrder ? ShoppingCart : FileText} title={isOrder ? 'Customer & delivery' : 'Customer'}>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="customer-picker">Customer *</Label>
            <Combobox
              id="customer-picker"
              name="customerId"
              options={options}
              value={customerId}
              onChange={onCustomer}
              placeholder="Search by name, phone or email…"
              required
              disabled={pending}
              createLabel="Add a new customer"
              onCreate={(typed) => setCreating(typed)}
            />
          </div>

          {customer && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs" aria-live="polite">
              <span className="inline-flex h-7 items-center rounded-full border border-border bg-muted/50 px-2.5 font-medium">
                {useWholesale ? 'Wholesale prices' : 'Retail prices'}
              </span>
              {loadingCtx && (
                <span className="inline-flex h-7 items-center gap-1 px-1 text-muted-foreground">
                  <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                  Loading history…
                </span>
              )}
              {ctx && (
                <>
                  <span className="inline-flex h-7 items-center rounded-full border border-border bg-muted/50 px-2.5 font-medium">
                    {ctx.paymentTermsDays ? `${ctx.paymentTermsDays}-day terms` : 'Pay on delivery'}
                  </span>
                  {ctx.requiredDocs.length > 0 && (
                    <span className="inline-flex h-7 items-center rounded-full border border-border bg-muted/50 px-2.5 font-medium">
                      Needs {ctx.requiredDocs.join(', ')}
                    </span>
                  )}
                  <span className="inline-flex h-7 items-center rounded-full border border-border bg-muted/50 px-2.5 text-muted-foreground">
                    {ctx.orderCount ? `${ctx.orderCount}${ctx.orderCount >= 25 ? '+' : ''} past order${ctx.orderCount === 1 ? '' : 's'}` : 'First order'}
                  </span>
                  <Link href={`/dashboard/customers/${customer.id}`} className="inline-flex h-7 items-center px-1 font-medium text-leaf hover:underline">
                    View customer
                  </Link>
                </>
              )}
            </div>
          )}

          {ctx?.lastOrder && (
            <div className="flex flex-col gap-2 rounded-xl border border-sky-200 bg-sky-50/70 p-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-sky-950">
                Last order <strong>{ctx.lastOrder.orderNumber}</strong> · {ctx.lastOrder.lines.length} item{ctx.lastOrder.lines.length === 1 ? '' : 's'} · KES{' '}
                {fmt(parseFloat(ctx.lastOrder.total))}
              </p>
              <Button type="button" variant="outline" className="h-10 bg-card sm:h-8" onClick={repeatLast} data-guide="repeat-last-order">
                <Repeat2 aria-hidden="true" />
                Repeat last order
              </Button>
            </div>
          )}

          {isOrder ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="deliveryAddress" className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                  Delivery address
                </Label>
                <Input
                  id="deliveryAddress"
                  name="deliveryAddress"
                  disabled={pending}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  autoComplete="street-address"
                  placeholder="Branch, street or landmark"
                  className="h-10"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lpoReference" className="flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                  Buyer’s LPO number
                </Label>
                <Input id="lpoReference" name="lpoReference" disabled={pending} placeholder="Optional — copied to the invoice" className="h-10" maxLength={80} />
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <Label htmlFor="validUntil" className="flex items-center gap-1.5">
                <CalendarClock className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                Valid until
              </Label>
              <div className="flex flex-wrap items-center gap-2">
                <Input
                  id="validUntil"
                  name="validUntil"
                  type="date"
                  value={validUntil}
                  min={isoDay(new Date())}
                  onChange={(e) => setValidUntil(e.target.value)}
                  disabled={pending}
                  className="h-10 w-auto"
                />
                {[7, 14, 30].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setValidUntil(plusDays(d))}
                    className={cn(
                      'inline-flex h-9 items-center rounded-full border px-3 text-xs font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                      validUntil === plusDays(d) ? 'border-primary bg-primary/5 text-primary' : 'border-border hover:bg-muted',
                    )}
                  >
                    {d} days
                  </button>
                ))}
              </div>
            </div>
          )}

          {showNotes ? (
            <div className="space-y-1.5">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" name="notes" rows={2} disabled={pending} autoFocus placeholder={isOrder ? 'Gate instructions, delivery window…' : 'Anything the buyer should know'} />
            </div>
          ) : (
            <button type="button" onClick={() => setShowNotes(true)} className="text-sm font-medium text-leaf hover:underline">
              + Add a note
            </button>
          )}
        </div>
      </Section>

      <section className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
        <LineItemsEditor
          key={editorKey}
          products={products}
          useWholesale={useWholesale}
          initial={lines}
          memory={ctx?.lastPrices}
          allowLearnPrices
          learnTier={useWholesale ? 'wholesale' : 'retail'}
          onTotalChange={onTotal}
        />
      </section>

      {isOrder && (
        <SwitchField
          name="confirmNow"
          defaultChecked
          label={
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
              Confirm now and schedule the delivery
            </span>
          }
          description="Off saves it as a draft you can confirm later from the order."
        />
      )}

      <FormActions>
        <Button type="submit" className="h-11 sm:h-10" disabled={pending || !customerId || count === 0}>
          {pending ? (
            <>
              <Loader2 className="animate-spin" aria-hidden="true" />
              Saving…
            </>
          ) : (
            <>
              {isOrder ? <CheckCircle2 aria-hidden="true" /> : <Send aria-hidden="true" />}
              {isOrder ? 'Create order' : 'Create quotation'}
              {total > 0 && <span className="ml-1 font-normal opacity-85">· KES {fmt(total)}</span>}
            </>
          )}
        </Button>
        {(!customerId || count === 0) && (
          <p className="text-xs text-muted-foreground">{!customerId ? 'Pick a customer to continue.' : 'Add at least one item.'}</p>
        )}
      </FormActions>
    </form>
    <QuickCustomerDialog open={creating !== null} onOpenChange={(o) => !o && setCreating(null)} initialName={creating ?? ''} onCreated={onCreated} />
    </>
  )
}
