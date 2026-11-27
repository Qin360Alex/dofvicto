'use client'

import { useActionState, useEffect } from 'react'
import { useFormStatus } from 'react-dom'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { recordPaymentFromForm, type PaymentActionState } from '@/app/actions/payments'
import { PAYMENT_METHODS, PAYMENT_METHOD_LABELS } from '@/lib/books-types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

const initial: PaymentActionState = { success: false, message: '' }

type Option = { id: number; label: string; balance?: number }

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={pending}>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      Record payment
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

  useEffect(() => {
    if (!state.message) return
    if (state.success) {
      toast.success(state.message)
      router.push('/dashboard/books/payments')
      router.refresh()
    } else toast.error(state.message)
  }, [state, router])

  const today = new Date().toISOString().slice(0, 10)

  return (
    <form action={action} className="mx-auto max-w-xl space-y-5 rounded-2xl border border-border bg-card p-6 shadow-sm">
      <input type="hidden" name="referenceType" value={type} />

      {type === 'invoice' && (
        <div className="grid gap-2">
          <Label htmlFor="invoiceId">Invoice *</Label>
          <select
            id="invoiceId"
            name="invoiceId"
            required
            defaultValue={defaultInvoiceId ?? ''}
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm"
          >
            <option value="" disabled>
              Select invoice
            </option>
            {(invoices ?? []).map((inv) => (
              <option key={inv.id} value={inv.id}>
                {inv.label}
                {inv.balance != null ? ` — balance KES ${inv.balance.toFixed(2)}` : ''}
              </option>
            ))}
          </select>
        </div>
      )}

      {type === 'purchase_order' && (
        <div className="grid gap-2">
          <Label htmlFor="purchaseOrderId">Purchase order *</Label>
          <select
            id="purchaseOrderId"
            name="purchaseOrderId"
            required
            defaultValue={defaultPoId ?? ''}
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm"
          >
            <option value="" disabled>
              Select PO
            </option>
            {(purchaseOrders ?? []).map((po) => (
              <option key={po.id} value={po.id}>
                {po.label}
                {po.balance != null ? ` — balance KES ${po.balance.toFixed(2)}` : ''}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="amount">Amount (KES) *</Label>
          <Input id="amount" name="amount" type="number" min="0" step="0.01" required />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="paidAt">Payment date *</Label>
          <Input id="paidAt" name="paidAt" type="date" defaultValue={today} required />
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="method">Method *</Label>
        <select
          id="method"
          name="method"
          defaultValue="mpesa"
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm"
        >
          {PAYMENT_METHODS.map((m) => (
            <option key={m} value={m}>
              {PAYMENT_METHOD_LABELS[m]}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" name="notes" rows={2} placeholder="M-Pesa ref, receipt #…" />
      </div>

      <SubmitButton />
    </form>
  )
}