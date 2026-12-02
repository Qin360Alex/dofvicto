'use client'

import { useActionState, useEffect, useMemo, useState } from 'react'
import { useFormStatus } from 'react-dom'
import { AlertTriangle, Banknote, Building2, CircleDollarSign, Loader2, Smartphone, Wallet } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { recordPaymentFromForm, type PaymentActionState } from '@/app/actions/payments'
import { PAYMENT_METHODS, PAYMENT_METHOD_LABELS, type PaymentMethod } from '@/lib/books-types'
import { Button } from '@/components/ui/button'
import { Combobox, type ComboOption } from '@/components/ui/combobox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { FormActions } from '@/components/dashboard/form-actions'
import { cn } from '@/lib/utils'

const initial: PaymentActionState = { success: false, message: '' }

type Option = { id: number; label: string; balance?: number }

const METHOD_ICON: Record<string, React.ElementType> = { mpesa: Smartphone, cash: Banknote, bank: Building2, other: CircleDollarSign }
const fmt = (n: number) => n.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

function SubmitButton({ amount }: { amount: number }) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={pending || !(amount > 0)} className="h-11 sm:h-10">
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wallet className="h-4 w-4" />}
      Record payment{amount > 0 ? ` · KES ${fmt(amount)}` : ''}
    </Button>
  )
}

export function PaymentRecordForm({
  type,
  invoices,
  purchaseOrders,
  defaultInvoiceId,
  defaultPoId,
}: {
  type: 'invoice' | 'purchase_order'
  invoices?: Option[]
  purchaseOrders?: Option[]
  defaultInvoiceId?: number
  defaultPoId?: number
}) {
  const router = useRouter()
  const [state, action] = useActionState(recordPaymentFromForm, initial)
  const list = (type === 'invoice' ? invoices : purchaseOrders) ?? []
  const defaultId = type === 'invoice' ? defaultInvoiceId : defaultPoId
  const [refId, setRefId] = useState(defaultId ? String(defaultId) : '')
  const selected = list.find((o) => String(o.id) === refId)
  const [amount, setAmount] = useState(selected?.balance ? String(selected.balance) : '')
  const [method, setMethod] = useState<PaymentMethod>('mpesa')

  useEffect(() => {
    if (!state.message) return
    if (state.success) {
      toast.success(state.message)
      router.push('/dashboard/books/payments')
      router.refresh()
    } else toast.error(state.message)
  }, [state, router])

  const options: ComboOption[] = useMemo(
    () =>
      list.map((o) => ({
        value: String(o.id),
        label: o.label,
        meta: o.balance != null ? `KES ${fmt(o.balance)} due` : undefined,
      })),
    [list],
  )

  function choose(v: string) {
    setRefId(v)
    const o = list.find((x) => String(x.id) === v)
    if (o?.balance) setAmount(String(Math.round(o.balance * 100) / 100))
  }

  const today = new Date().toISOString().slice(0, 10)
  const amt = parseFloat(amount) || 0
  const over = selected?.balance != null && amt > selected.balance + 0.005

  return (
    <form data-guide="payment-form" action={action} className="mx-auto max-w-xl space-y-5 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
      <input type="hidden" name="referenceType" value={type} />
      <input type="hidden" name="method" value={method} />

      <div className="space-y-1.5">
        <Label htmlFor="ref-picker">{type === 'invoice' ? 'Invoice *' : 'Purchase order *'}</Label>
        <Combobox
          id="ref-picker"
          name={type === 'invoice' ? 'invoiceId' : 'purchaseOrderId'}
          options={options}
          value={refId}
          onChange={choose}
          required
          placeholder={type === 'invoice' ? 'Search invoice number or customer…' : 'Search PO number or supplier…'}
          emptyText={type === 'invoice' ? 'No open invoices' : 'No open purchase orders'}
        />
        {list.length === 0 && <p className="text-xs text-muted-foreground">Nothing is waiting for payment.</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="amount">Amount (KES) *</Label>
          <Input
            id="amount"
            name="amount"
            type="text"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))}
            onFocus={(e) => e.target.select()}
            required
            className="h-11 text-base font-semibold tabular-nums sm:h-10"
            aria-invalid={over || undefined}
          />
          {selected?.balance != null && (
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setAmount(String(Math.round(selected.balance! * 100) / 100))}
                className="inline-flex h-8 items-center rounded-full border border-border px-2.5 text-xs font-medium hover:bg-muted"
              >
                Full balance · {fmt(selected.balance)}
              </button>
              <button
                type="button"
                onClick={() => setAmount(String(Math.round((selected.balance! / 2) * 100) / 100))}
                className="inline-flex h-8 items-center rounded-full border border-border px-2.5 text-xs font-medium hover:bg-muted"
              >
                Half
              </button>
            </div>
          )}
          {over && (
            <p className="flex items-center gap-1 text-xs text-amber-800">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              More than the KES {fmt(selected!.balance!)} balance.
            </p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="paidAt">Payment date *</Label>
          <Input id="paidAt" name="paidAt" type="date" defaultValue={today} max={today} required className="h-11 sm:h-10" />
        </div>
      </div>

      <fieldset className="space-y-1.5">
        <legend className="text-sm font-medium">Method *</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {PAYMENT_METHODS.map((m) => {
            const Icon = METHOD_ICON[m] ?? CircleDollarSign
            const on = method === m
            return (
              <button
                key={m}
                type="button"
                aria-pressed={on}
                onClick={() => setMethod(m)}
                className={cn(
                  'flex h-12 items-center justify-center gap-2 rounded-xl border text-sm font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50',
                  on ? 'border-primary bg-primary/5 text-primary' : 'border-border hover:bg-muted',
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {PAYMENT_METHOD_LABELS[m]}
              </button>
            )
          })}
        </div>
      </fieldset>

      <div className="space-y-1.5">
        <Label htmlFor="notes">{method === 'mpesa' ? 'M-Pesa code' : method === 'bank' ? 'Bank reference' : 'Notes'}</Label>
        <Textarea
          id="notes"
          name="notes"
          rows={2}
          placeholder={method === 'mpesa' ? 'e.g. SLK4XY12AB' : method === 'bank' ? 'Transfer reference' : 'Receipt number or note'}
          className={method === 'mpesa' ? 'font-mono uppercase' : undefined}
        />
      </div>

      <FormActions>
        <SubmitButton amount={amt} />
      </FormActions>
    </form>
  )
}
