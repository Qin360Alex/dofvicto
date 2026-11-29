'use client'

import { useMemo, useState } from 'react'
import { LayoutGrid, List, Plus, X } from 'lucide-react'
import type { LeadRow, LeadStatus } from '@/lib/lead-types'
import { LEAD_STATUSES, LEAD_STATUS_LABELS } from '@/lib/lead-types'
import { LeadPipeline } from '@/components/dashboard/lead-pipeline'
import { LeadsList } from '@/components/dashboard/leads-list'
import { AddLeadForm } from '@/components/dashboard/add-lead-form'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type View = 'pipeline' | 'list'
type StageFilter = 'open' | 'all' | LeadStatus

export function LeadsPageClient({ leads }: { leads: LeadRow[] }) {
  const [view, setView] = useState<View>('pipeline')
  const [showAdd, setShowAdd] = useState(false)
  const [stage, setStage] = useState<StageFilter>('open')

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: leads.length, open: 0 }
    for (const s of LEAD_STATUSES) c[s] = 0
    for (const l of leads) {
      c[l.status] += 1
      if (l.status !== 'won' && l.status !== 'lost') c.open += 1
    }
    return c
  }, [leads])

  const filtered = useMemo(() => {
    if (stage === 'all') return leads
    if (stage === 'open') return leads.filter((l) => l.status !== 'won' && l.status !== 'lost')
    return leads.filter((l) => l.status === stage)
  }, [leads, stage])

  const stages: { key: StageFilter; label: string }[] = [
    { key: 'open', label: 'Open' },
    ...LEAD_STATUSES.map((s) => ({ key: s as StageFilter, label: LEAD_STATUS_LABELS[s] })),
    { key: 'all', label: 'All' },
  ]

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Desktop view switch */}
        <div className="hidden rounded-xl border border-border bg-muted/30 p-1 lg:inline-flex" role="group" aria-label="Lead view">
          {(
            [
              { key: 'pipeline', label: 'Pipeline', icon: LayoutGrid },
              { key: 'list', label: 'List', icon: List },
            ] as const
          ).map((v) => (
            <button
              key={v.key}
              type="button"
              onClick={() => setView(v.key)}
              aria-pressed={view === v.key}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50',
                view === v.key ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <v.icon className="h-4 w-4" aria-hidden="true" />
              {v.label}
            </button>
          ))}
        </div>
        <Button
          variant={showAdd ? 'ghost' : 'default'}
          onClick={() => setShowAdd((v) => !v)}
          aria-expanded={showAdd}
          className="w-full sm:w-auto lg:ml-auto"
        >
          {showAdd ? <X aria-hidden="true" /> : <Plus aria-hidden="true" />}
          {showAdd ? 'Close form' : 'Add lead'}
        </Button>
      </div>

      {showAdd && <AddLeadForm onDone={() => setShowAdd(false)} />}

      {/* Phones & tablets: stage chips + cards */}
      <div className="space-y-3 lg:hidden">
        <div
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:-mx-6 sm:px-6 [&::-webkit-scrollbar]:hidden"
          role="tablist"
          aria-label="Filter by stage"
        >
          {stages.map((s) => {
            const active = stage === s.key
            return (
              <button
                key={s.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStage(s.key)}
                className={cn(
                  'inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50',
                  active ? 'sec-tile sec-border' : 'border-border bg-card text-muted-foreground',
                )}
              >
                {s.label}
                <span className={cn('rounded-full px-1.5 text-xs tabular-nums', active ? 'bg-background/70' : 'bg-muted')}>
                  {counts[s.key] ?? 0}
                </span>
              </button>
            )
          })}
        </div>
        <LeadsList leads={filtered} emptyLabel={stage === 'all' ? undefined : 'No leads in this stage'} />
      </div>

      {/* Desktop */}
      <div className="hidden lg:block">
        {view === 'pipeline' ? <LeadPipeline leads={leads} /> : <LeadsList leads={leads} />}
      </div>
    </div>
  )
}
