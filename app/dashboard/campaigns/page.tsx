import Link from 'next/link'
import { Megaphone, Plus } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getAllCampaigns, getCampaignStats } from '@/lib/campaigns'
import {
  CAMPAIGN_CHANNEL_LABELS,
  CAMPAIGN_SEGMENT_LABELS,
  CAMPAIGN_STATUS_LABELS,
} from '@/lib/campaign-types'
import { StatCard } from '@/components/dashboard/stat-card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export default async function CampaignsPage() {
  await requireRole(['super_admin', 'sales'])

  const [campaigns, stats] = await Promise.all([getAllCampaigns(), getCampaignStats()])

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-accent">
            <Megaphone className="h-5 w-5" aria-hidden="true" />
            <span className="text-sm font-semibold uppercase tracking-wider">Marketing</span>
          </div>
          <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">Campaigns</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Segment audiences and open personalised WhatsApp or email — one contact at a time (no API yet).
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/dashboard/campaigns/new" />}>
          <Plus className="h-4 w-4" />
          New campaign
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard label="Campaigns" value={String(stats.total)} icon={Megaphone} />
        <StatCard label="Active" value={String(stats.active)} icon={Megaphone} />
      </div>

      {campaigns.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-6 py-14 text-center text-sm text-muted-foreground">
          No campaigns yet. Create one to message a wholesale or retail segment.
        </p>
      ) : (
        <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          {campaigns.map((c) => (
            <div key={c.id} className="flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/dashboard/campaigns/${c.id}`} className="font-medium hover:text-accent">
                    {c.name}
                  </Link>
                  <Badge variant="outline" className="font-normal">
                    {CAMPAIGN_STATUS_LABELS[c.status]}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {CAMPAIGN_SEGMENT_LABELS[c.segment]} · {CAMPAIGN_CHANNEL_LABELS[c.channel]}
                </p>
              </div>
              <Button nativeButton={false} render={<Link href={`/dashboard/campaigns/${c.id}`} />} size="sm" variant="outline">
                Open
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}