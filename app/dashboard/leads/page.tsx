import { CheckCircle2, Inbox, Megaphone, TrendingUp } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getAllLeads, getLeadStats } from '@/lib/leads'
import { LeadsPageClient } from '@/components/dashboard/leads-page-client'
import { PageIntro } from '@/components/dashboard/page-intro'
import { StatCard, StatGrid } from '@/components/dashboard/stat-card'

export default async function LeadsPage() {
  await requireRole(['super_admin', 'sales'])

  const [leads, stats] = await Promise.all([getAllLeads(), getLeadStats()])
  const winRate = stats.total > 0 ? Math.round((stats.won / stats.total) * 100) : 0

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageIntro description="Website quote requests and manual leads. Move each one through the stages from new to won." />

      <StatGrid cols={4}>
        <StatCard
          label="New"
          value={String(stats.newCount)}
          hint="Not yet contacted"
          icon={Inbox}
          emphasis={stats.newCount > 0 ? 'attention' : undefined}
        />
        <StatCard label="In pipeline" value={String(stats.active)} hint="Not won or lost" icon={TrendingUp} />
        <StatCard label="Won" value={String(stats.won)} hint={`${winRate}% win rate`} icon={CheckCircle2} />
        <StatCard label="All leads" value={String(stats.total)} hint="All time" icon={Megaphone} />
      </StatGrid>

      <LeadsPageClient leads={leads} />
    </div>
  )
}
