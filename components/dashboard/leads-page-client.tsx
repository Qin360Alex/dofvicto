'use client'

import { useState } from 'react'
import { LayoutGrid, List } from 'lucide-react'
import type { LeadRow } from '@/lib/lead-types'
import { LeadPipeline } from '@/components/dashboard/lead-pipeline'
import { LeadsList } from '@/components/dashboard/leads-list'
import { AddLeadForm } from '@/components/dashboard/add-lead-form'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type View = 'pipeline' | 'list'

export function LeadsPageClient({ leads }: { leads: LeadRow[] }) {
  const [view, setView] = useState<View>('pipeline')
  const [showAdd, setShowAdd] = useState(false)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-border bg-muted/30 p-1">
          <button
            type="button"
            onClick={() => setView('pipeline')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
              view === 'pipeline'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            Pipeline
          </button>
          <button
            type="button"
            onClick={() => setView('list')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
              view === 'list'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <List className="h-4 w-4" aria-hidden="true" />
            List
          </button>
        </div>
        <Button variant="outline" size="sm" onClick={() => setShowAdd((v) => !v)}>
          {showAdd ? 'Hide form' : 'Add lead'}
        </Button>
      </div>

      {showAdd && <AddLeadForm />}

      {view === 'pipeline' ? <LeadPipeline leads={leads} /> : <LeadsList leads={leads} />}
    </div>
  )
}
