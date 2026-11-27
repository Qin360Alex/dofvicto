'use client'

import type { LeadRow, LeadStatus } from '@/lib/lead-types'
import { LEAD_STATUSES, LEAD_STATUS_LABELS, LEAD_STATUS_COLORS } from '@/lib/lead-types'
import { LeadCard } from '@/components/dashboard/lead-card'
import { cn } from '@/lib/utils'

export function LeadPipeline({ leads }: { leads: LeadRow[] }) {
  const byStatus = LEAD_STATUSES.reduce(
    (acc, status) => {
      acc[status] = leads.filter((l) => l.status === status)
      return acc
    },
    {} as Record<LeadStatus, LeadRow[]>,
  )

  return (
    <div className="space-y-2">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground lg:hidden">
        Swipe columns →
      </p>
      <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory lg:grid lg:grid-cols-3 xl:grid-cols-6 lg:overflow-visible">
      {LEAD_STATUSES.map((status) => {
        const columnLeads = byStatus[status]
        return (
          <div
            key={status}
            className="flex w-[280px] shrink-0 snap-start flex-col lg:w-auto"
          >
            <div
              className={cn(
                'mb-3 flex items-center justify-between rounded-xl border px-3 py-2',
                LEAD_STATUS_COLORS[status],
              )}
            >
              <span className="text-xs font-semibold uppercase tracking-wide">
                {LEAD_STATUS_LABELS[status]}
              </span>
              <span className="rounded-full bg-background/60 px-2 py-0.5 text-xs font-bold tabular-nums">
                {columnLeads.length}
              </span>
            </div>
            <div className="flex min-h-[120px] flex-1 flex-col gap-2.5 rounded-xl bg-muted/20 p-2">
              {columnLeads.length === 0 ? (
                <p className="px-2 py-6 text-center text-xs text-muted-foreground">
                  No leads
                </p>
              ) : (
                columnLeads.map((lead) => <LeadCard key={lead.id} lead={lead} />)
              )}
            </div>
          </div>
        )
      })}
      </div>
    </div>
  )
}
