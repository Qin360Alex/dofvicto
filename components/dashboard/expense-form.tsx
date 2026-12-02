'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { useFormStatus } from 'react-dom'
import Link from 'next/link'
import { Banknote, Building2, CircleDollarSign, Fuel, Loader2, Megaphone, Package, Plug, Receipt, Save, Smartphone, Truck, Users, Warehouse } from 'lucide-react'
import { toast } from 'sonner'
import { createExpense, type ExpenseActionState } from '@/app/actions/expenses'
import { EXPENSE_CATEGORIES, EXPENSE_CATEGORY_LABELS, PAYMENT_METHODS, PAYMENT_METHOD_LABELS, type ExpenseCategory, type PaymentMethod } from '@/lib/books-types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { FormActions } from '@/components/dashboard/form-actions'
import { cn } from '@/lib/utils'

const initial: ExpenseActionState = { success: false, message: '' }

const CATEGORY_ICON: Record<string, React.ElementType> = {
  transport: Truck,
  labour: Users,
  packaging: Package,
  utilities: Plug,
  fuel: Fuel,
  rent: Warehouse,
  marketing: Megaphone,
  other: Receipt,
}
const METHOD_ICON: Record<string, React.ElementType> = { mpesa: Smartphone, cash: Banknote, bank: Building2, other: CircleDollarSign }

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={pending} className="h-11 sm:h-10">
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
      Save expense
    </Button>
  )
}

export function ExpenseForm() {
  const [state, action] = useActionState(createExpense, initial)
  const [category, setCategory] = useState<ExpenseCategory>('transport')
  const [method, setMethod] = useState<PaymentMethod>('mpesa')
  const [savedCount, setSavedCount] = useState(0)
  const descRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!state.message) return
    if (state.success) {
      toast.success(state.message, { action: { label: 'View all', onClick: () => (window.location.href = '/dashboard/books/expenses') } })
      setSavedCount((n) => n + 1)
      // The form resets itself after the action; keep the same category/method for the next one.
      requestAnimationFrame(() => descRef.current?.focus())
    } else toast.error(state.message)
  }, [state])

  const today = new Date().toISOString().slice(0, 10)

  return (
    <form action={action} className="mx-auto max-w-xl space-y-5 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
      <input type="hidden" name="category" value={category} />
      <input type="hidden" name="method" value={method} />

      <fieldset className="space-y-1.5">
        <legend className="text-sm font-medium">Category *</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {EXPENSE_CATEGORIES.map((c) => {
            const Icon = CATEGORY_ICON[c] ?? Receipt
            const on = category === c
            return (
              <button
                key={c}
                type="button"
                aria-pressed={on}
                onClick={() => setCategory(c)}
                className={cn(
                  'flex h-14 flex-col items-center justify-center gap-0.5 rounded-xl border text-xs font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50',
                  on ? 'border-primary bg-primary/5 text-primary' : 'border-border hover:bg-muted',
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {EXPENSE_CATEGORY_LABELS[c]}
              </button>
            )
          })}
        </div>
      </fieldset>

      <div className="space-y-1.5">
        <Label htmlFor="description">What was it for? *</Label>
        <Input ref={descRef} id="description" name="description" required placeholder="e.g. Fuel for Naivas Westlands run" className="h-11 sm:h-10" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="amount">Amount (KES) *</Label>
          <Input id="amount" name="amount" type="text" inputMode="decimal" required placeholder="0.00" className="h-11 text-base font-semibold tabular-nums sm:h-10" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="expenseDate">Date *</Label>
          <Input id="expenseDate" name="expenseDate" type="date" defaultValue={today} max={today} required className="h-11 sm:h-10" />
        </div>
      </div>

      <fieldset className="space-y-1.5">
        <legend className="text-sm font-medium">Paid via *</legend>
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
                  'flex h-11 items-center justify-center gap-2 rounded-xl border text-sm font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50',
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

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="payee">Paid to</Label>
          <Input id="payee" name="payee" placeholder="Vendor or person (optional)" className="h-11 sm:h-10" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="notes">{method === 'mpesa' ? 'M-Pesa code / note' : 'Note'}</Label>
          <Textarea id="notes" name="notes" rows={1} className="min-h-11 sm:min-h-10" placeholder="Optional" />
        </div>
      </div>

      <FormActions>
        <SubmitButton />
        {savedCount > 0 && (
          <Link href="/dashboard/books/expenses" className="text-sm font-medium text-leaf hover:underline">
            {savedCount} saved — view expenses
          </Link>
        )}
      </FormActions>
    </form>
  )
}
