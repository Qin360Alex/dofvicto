import { Megaphone, Sparkles } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getAllLeads, getLeadStats } from '@/lib/leads'
import { LEAD_STATUS_LABELS } from '@/lib/lead-types'
import { LeadsPageClient } from '@/components/dashboard/leads-page-client'
import { StatCard } from '@/components/dashboard/stat-card'
import { Badge } from '@/components/ui/badge'

export default async function LeadsPage() {
  await requireRole(['super_admin', 'sales'])

  const [leads, stats] = await Promise.all([getAllLeads(), getLeadStats()])

  return (
    <div className="mx-auto max-w-[1400px] space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-accent">
            <Megaphone className="h-5 w-5" aria-hidden="true" />
            <span className="text-sm font-semibold uppercase tracking-wider">Sales CRM</span>
          </div>
          <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            Lead pipeline
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Website quotes and manual leads — drag through stages from new to won.
          </p>
        </div>
        <Badge variant="outline" className="w-fit gap-1.5 font-normal">
          <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          Quote form syncs live
        </Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total leads" value={String(stats.total)} hint="All time" icon={Megaphone} />
        <StatCard
          label="New"
          value={String(stats.newCount)}
          hint={LEAD_STATUS_LABELS.new}
          icon={Megaphone}
        />
        <StatCard
          label="Active pipeline"
          value={String(stats.active)}
          hint="Not won or lost"
          icon={Megaphone}
        />
        <StatCard
          label="Won"
          value={String(stats.won)}
          hint="Converted to customers"
          icon={Megaphone}
        />
      </div>

      <LeadsPageClient leads={leads} />
    </div>
  )
}
