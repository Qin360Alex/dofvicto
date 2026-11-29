'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { useEffect } from 'react'
import { createExpense, type ExpenseActionState } from '@/app/actions/expenses'
import {
  EXPENSE_CATEGORIES,
  EXPENSE_CATEGORY_LABELS,
  PAYMENT_METHODS,
  PAYMENT_METHOD_LABELS,
} from '@/lib/books-types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { SELECT_CLASS } from '@/components/dashboard/form-styles'
import { FormActions } from '@/components/dashboard/form-actions'

const initial: ExpenseActionState = { success: false, message: '' }

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={pending}>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      Save expense
    </Button>
  )
}

export function ExpenseForm() {
  const [state, action] = useActionState(createExpense, initial)

  useEffect(() => {
    if (!state.message) return
    if (state.success) toast.success(state.message)
    else toast.error(state.message)
  }, [state])

  const today = new Date().toISOString().slice(0, 10)

  return (
    <form action={action} className="mx-auto max-w-xl space-y-5 rounded-2xl border border-border bg-card p-6 shadow-sm">
      <div className="grid gap-2">
        <Label htmlFor="category">Category *</Label>
        <select
          id="category"
          name="category"
          required
          defaultValue="transport"
          className={SELECT_CLASS}
        >
          {EXPENSE_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {EXPENSE_CATEGORY_LABELS[c]}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="description">Description *</Label>
        <Input id="description" name="description" required placeholder="e.g. Nairobi delivery fuel run" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="amount">Amount (KES) *</Label>
          <Input id="amount" name="amount" type="number" min="0" step="0.01" required />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="expenseDate">Date *</Label>
          <Input id="expenseDate" name="expenseDate" type="date" defaultValue={today} required />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="payee">Paid to (vendor / name)</Label>
        <Input id="payee" name="payee" placeholder="Optional" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="method">Paid via *</Label>
        <select
          id="method"
          name="method"
          defaultValue="mpesa"
          className={SELECT_CLASS}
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
        <Textarea id="notes" name="notes" rows={3} />
      </div>
      <FormActions>
        <SubmitButton />
      </FormActions>
    </form>
  )
}