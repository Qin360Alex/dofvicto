import { Plus, PlayCircle, Send } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getAllCampaigns, getCampaignStats } from '@/lib/campaigns'
import {
  CAMPAIGN_CHANNEL_LABELS,
  CAMPAIGN_SEGMENT_LABELS,
  CAMPAIGN_STATUS_LABELS,
  CAMPAIGN_STATUS_TONE,
} from '@/lib/campaign-types'
import { PageIntro } from '@/components/dashboard/page-intro'
import { StatCard, StatGrid } from '@/components/dashboard/stat-card'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { EmptyState, MobileListItem } from '@/components/dashboard/data-list'

export default async function CampaignsPage() {
  await requireRole(['super_admin', 'sales'])

  const [campaigns, stats] = await Promise.all([getAllCampaigns(), getCampaignStats()])

  return (
    <div className="mx-auto max-w-6xl space-y-5 sm:space-y-6">
      <PageIntro
        description="Pick a segment, then open a personalised WhatsApp or email for each contact — one at a time."
        primaryAction={{ href: '/dashboard/campaigns/new', label: 'New campaign', icon: Plus }}
      />

      <StatGrid cols={2} className="lg:grid-cols-2">
        <StatCard label="Campaigns" value={String(stats.total)} icon={Send} />
        <StatCard label="Active" value={String(stats.active)} icon={PlayCircle} />
      </StatGrid>

      {campaigns.length === 0 ? (
        <EmptyState icon={Send} title="No campaigns yet" description="Create one to message a wholesale or retail segment." />
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm" aria-label="Campaigns">
          {campaigns.map((c) => (
            <MobileListItem
              key={c.id}
              href={`/dashboard/campaigns/${c.id}`}
              title={c.name}
              subtitle={`${CAMPAIGN_SEGMENT_LABELS[c.segment]} · ${CAMPAIGN_CHANNEL_LABELS[c.channel]}`}
              badge={<StatusBadge tone={CAMPAIGN_STATUS_TONE[c.status]}>{CAMPAIGN_STATUS_LABELS[c.status]}</StatusBadge>}
            />
          ))}
        </ul>
      )}
    </div>
  )
}
