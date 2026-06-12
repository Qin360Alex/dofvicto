'use client'

import { useActionState, useEffect } from 'react'
import { useFormStatus } from 'react-dom'
import { toast } from 'sonner'
import { updateMyProfile, type PortalProfileState } from '@/app/actions/portal'
import type { CustomerRow } from '@/lib/customer-types'
import { CUSTOMER_SEGMENT_LABELS } from '@/lib/customer-types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const initialState: PortalProfileState = { success: false, message: '' }

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" disabled={pending}>
      {pending ? 'Saving…' : 'Save changes'}
    </Button>
  )
}

export function PortalAccountForm({ customer }: { customer: CustomerRow }) {
  const [state, formAction] = useActionState(updateMyProfile, initialState)

  useEffect(() => {
    if (!state.message) return
    if (state.success) toast.success(state.message)
    else toast.error(state.message)
  }, [state])

  return (
    <form action={formAction} className="space-y-6 rounded-2xl border border-border bg-card p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Account name</Label>
          <Input value={customer.name} disabled className="bg-muted/50" />
          <p className="text-xs text-muted-foreground">Contact sales to update your registered name.</p>
        </div>
        <div className="space-y-2">
          <Label>Business</Label>
          <Input value={customer.businessName ?? '—'} disabled className="bg-muted/50" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="phone">Phone *</Label>
          <Input id="phone" name="phone" type="tel" defaultValue={customer.phone} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" defaultValue={customer.email ?? ''} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="location">Delivery location / address</Label>
        <Input
          id="location"
          name="location"
          defaultValue={customer.location ?? ''}
          placeholder="e.g. Westlands, Nairobi"
        />
      </div>

      <div className="rounded-xl bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
        Segment:{' '}
        <span className="font-medium text-foreground">{CUSTOMER_SEGMENT_LABELS[customer.segment]}</span>
      </div>

      <SubmitButton />
    </form>
  )
}
