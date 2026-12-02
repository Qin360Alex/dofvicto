'use client'

import { useActionState, useEffect } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import {
  createCustomer,
  updateCustomer,
  type CustomerActionState,
} from '@/app/actions/customers'
import {
  CUSTOMER_SEGMENTS,
  CUSTOMER_SEGMENT_LABELS,
  type CustomerRow,
} from '@/lib/customer-types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { SELECT_CLASS } from '@/components/dashboard/form-styles'
import { FormActions } from '@/components/dashboard/form-actions'
import { BackLink } from '@/components/dashboard/back-link'

const actionInitial: CustomerActionState = { success: false, message: '' }

type CustomerFormProps = {
  mode: 'create' | 'edit'
  customerId?: number
  initial?: Partial<CustomerRow>
}

export function CustomerForm({ mode, customerId, initial: customerInitial }: CustomerFormProps) {
  const action =
    mode === 'create'
      ? createCustomer
      : (prev: CustomerActionState | undefined, formData: FormData) =>
          updateCustomer(customerId!, prev, formData)

  const [state, formAction, pending] = useActionState(action, actionInitial)

  useEffect(() => {
    if (!state?.message || mode === 'create') return
    if (state.success) toast.success(state.message)
    else toast.error(state.message)
  }, [state, mode])

  return (
    <Card>
      <CardHeader>
        <BackLink href="/dashboard/customers" label="Back to customers" />
        <CardTitle>{mode === 'create' ? 'New customer' : 'Edit customer'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="name">Contact name *</Label>
            <Input
              id="name"
              name="name"
              required
              defaultValue={customerInitial?.name ?? ''}
              disabled={pending}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="businessName">Business name</Label>
            <Input
              id="businessName"
              name="businessName"
              defaultValue={customerInitial?.businessName ?? ''}
              disabled={pending}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone *</Label>
            <Input
              id="phone"
              name="phone"
              type="tel"
              required
              defaultValue={customerInitial?.phone ?? ''}
              disabled={pending}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              defaultValue={customerInitial?.email ?? ''}
              disabled={pending}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              name="location"
              placeholder="Nairobi, Westlands…"
              defaultValue={customerInitial?.location ?? ''}
              disabled={pending}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="segment">Segment</Label>
            <select
              id="segment"
              name="segment"
              defaultValue={customerInitial?.segment ?? 'retail'}
              disabled={pending}
              className={SELECT_CLASS}
            >
              {CUSTOMER_SEGMENTS.map((s) => (
                <option key={s} value={s}>
                  {CUSTOMER_SEGMENT_LABELS[s]}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="kraPin">KRA PIN</Label>
            <Input
              id="kraPin"
              name="kraPin"
              placeholder="P051234567X"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={14}
              pattern="[A-Za-z]\s*\d(\s*\d){8}\s*[A-Za-z]"
              title="Letter, 9 digits, letter — e.g. P051234567X"
              defaultValue={customerInitial?.kraPin ?? ''}
              disabled={pending}
              className="font-mono uppercase"
            />
            <p className="text-xs text-muted-foreground">Needed on eTIMS invoices for business buyers.</p>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              name="notes"
              rows={3}
              defaultValue={customerInitial?.notes ?? ''}
              disabled={pending}
            />
          </div>
          <FormActions className="sm:col-span-2">
            <Button type="submit" disabled={pending}>
              {pending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Saving…
                </>
              ) : mode === 'create' ? (
                'Create customer'
              ) : (
                'Save changes'
              )}
            </Button>
          </FormActions>
        </form>
      </CardContent>
    </Card>
  )
}
