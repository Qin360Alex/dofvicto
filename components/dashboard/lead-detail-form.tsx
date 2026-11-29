'use client'

import { useActionState, useEffect } from 'react'
import Link from 'next/link'
import { Loader2, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'
import { updateLeadDetails, type LeadActionState } from '@/app/actions/leads'
import {
  LEAD_STATUSES,
  LEAD_STATUS_LABELS,
  LEAD_SOURCES,
  LEAD_SOURCE_LABELS,
  type LeadRow,
} from '@/lib/lead-types'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { SELECT_CLASS } from '@/components/dashboard/form-styles'
import { FormActions } from '@/components/dashboard/form-actions'

type SalesMember = { id: string; name: string }

const initial: LeadActionState = { success: false, message: '' }

export function LeadDetailForm({
  lead,
  salesTeam,
}: {
  lead: LeadRow
  salesTeam: SalesMember[]
}) {
  const action = updateLeadDetails.bind(null, lead.id)
  const [state, formAction, pending] = useActionState(action, initial)

  useEffect(() => {
    if (!state.message) return
    if (state.success) toast.success(state.message)
    else toast.error(state.message)
  }, [state])

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div>
          <CardTitle className="text-lg">Manage lead</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Update status, assignment, and internal notes.
          </p>
        </div>
        {lead.customerId && (
          <Button
            nativeButton={false}
            render={<Link href={`/dashboard/customers/${lead.customerId}`} />}
            variant="outline"
            size="sm"
          >
            View customer
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <form action={formAction} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="status">Pipeline status</Label>
            <select
              id="status"
              name="status"
              defaultValue={lead.status}
              disabled={pending}
              className={SELECT_CLASS}
            >
              {LEAD_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {LEAD_STATUS_LABELS[s]}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="source">Source</Label>
            <select
              id="source"
              name="source"
              defaultValue={lead.source}
              disabled={pending}
              className={SELECT_CLASS}
            >
              {LEAD_SOURCES.map((s) => (
                <option key={s} value={s}>
                  {LEAD_SOURCE_LABELS[s]}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="assignedTo">Assigned to</Label>
            <select
              id="assignedTo"
              name="assignedTo"
              defaultValue={lead.assignedTo ?? ''}
              disabled={pending}
              className={SELECT_CLASS}
            >
              <option value="">Unassigned</option>
              {salesTeam.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="notes">Internal notes</Label>
            <Textarea
              id="notes"
              name="notes"
              rows={4}
              defaultValue={lead.notes ?? ''}
              disabled={pending}
              placeholder="Follow-up details, pricing discussed, next steps…"
            />
          </div>
          <FormActions className="sm:col-span-2">
            <Button type="submit" disabled={pending}>
              {pending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Saving…
                </>
              ) : (
                'Save changes'
              )}
            </Button>
            {lead.assigneeName && (
              <Badge variant="outline" className="font-normal">
                Currently: {lead.assigneeName}
              </Badge>
            )}
          </FormActions>
        </form>
      </CardContent>
    </Card>
  )
}
