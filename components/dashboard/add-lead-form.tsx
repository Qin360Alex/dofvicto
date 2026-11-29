'use client'

import { useActionState, useEffect, useRef } from 'react'
import { Loader2, UserPlus } from 'lucide-react'
import { toast } from 'sonner'
import { createManualLead, type LeadActionState } from '@/app/actions/leads'
import { LEAD_SOURCES, LEAD_SOURCE_LABELS } from '@/lib/lead-types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { SELECT_CLASS } from '@/components/dashboard/form-styles'

const initial: LeadActionState = { success: false, message: '' }

export function AddLeadForm({ onDone }: { onDone?: () => void } = {}) {
  const [state, action, pending] = useActionState(createManualLead, initial)
  const formRef = useRef<HTMLFormElement>(null)
  const onDoneRef = useRef(onDone)
  useEffect(() => {
    onDoneRef.current = onDone
  }, [onDone])

  useEffect(() => {
    if (!state.message) return
    if (state.success) {
      toast.success(state.message)
      formRef.current?.reset()
      onDoneRef.current?.()
    } else {
      toast.error(state.message)
    }
  }, [state])

  return (
    <Card className="border-dashed border-primary/20 bg-primary/2">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <UserPlus className="h-4 w-4 text-primary" aria-hidden="true" />
          Add lead manually
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={action} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <Label htmlFor="lead-name">Name *</Label>
            <Input id="lead-name" name="name" required disabled={pending} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lead-phone">Phone *</Label>
            <Input id="lead-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required disabled={pending} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lead-email">Email</Label>
            <Input id="lead-email" name="email" type="email" disabled={pending} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lead-source">Source</Label>
            <select
              id="lead-source"
              name="source"
              defaultValue="whatsapp"
              className={SELECT_CLASS}
              disabled={pending}
            >
              {LEAD_SOURCES.map((s) => (
                <option key={s} value={s}>
                  {LEAD_SOURCE_LABELS[s]}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="lead-product">Produce interest</Label>
            <Input id="lead-product" name="productInterest" disabled={pending} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="lead-message">Message</Label>
            <Textarea id="lead-message" name="message" rows={2} disabled={pending} />
          </div>
          <div className="flex items-end sm:col-span-2 lg:col-span-4">
            <Button type="submit" disabled={pending} className="w-full sm:w-auto">
              {pending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Adding…
                </>
              ) : (
                'Add to pipeline'
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
