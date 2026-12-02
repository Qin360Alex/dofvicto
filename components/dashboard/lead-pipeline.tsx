'use client'

import type { LeadRow, LeadStatus } from '@/lib/lead-types'
import { LEAD_STATUSES, LEAD_STATUS_LABELS, LEAD_STATUS_TONE } from '@/lib/lead-types'
import { STATUS_TONE_DOT } from '@/lib/status-tone'
import { LeadCard } from '@/components/dashboard/lead-card'
import { cn } from '@/lib/utils'

/** Desktop board (lg+). Phones use the stage chips + list in LeadsPageClient. */
export function LeadPipeline({ leads }: { leads: LeadRow[] }) {
  const byStatus = LEAD_STATUSES.reduce(
    (acc, status) => {
      acc[status] = leads.filter((l) => l.status === status)
      return acc
    },
    {} as Record<LeadStatus, LeadRow[]>,
  )

  return (
    <div data-guide="lead-pipeline" className="grid grid-cols-3 gap-4 2xl:grid-cols-6">
      {LEAD_STATUSES.map((status) => {
        const columnLeads = byStatus[status]
        return (
          <section key={status} className="flex min-w-0 flex-col" aria-label={`${LEAD_STATUS_LABELS[status]} leads`}>
            <div className="mb-2 flex items-center justify-between rounded-xl border border-border bg-card px-3 py-2">
              <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-foreground">
                <span className={cn('h-2 w-2 rounded-full', STATUS_TONE_DOT[LEAD_STATUS_TONE[status]])} aria-hidden="true" />
                {LEAD_STATUS_LABELS[status]}
              </span>
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-bold tabular-nums">{columnLeads.length}</span>
            </div>
            <div className="flex min-h-30 flex-1 flex-col gap-2.5 rounded-xl bg-muted/30 p-2">
              {columnLeads.length === 0 ? (
                <p className="px-2 py-6 text-center text-xs text-muted-foreground">No leads</p>
              ) : (
                columnLeads.map((lead) => <LeadCard key={lead.id} lead={lead} />)
              )}
            </div>
          </section>
        )
      })}
    </div>
  )
}
