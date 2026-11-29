import { notFound } from 'next/navigation'
import { requireRole } from '@/lib/rbac'
import { getCampaignAudience, getCampaignById } from '@/lib/campaigns'
import { CAMPAIGN_CHANNEL_LABELS, CAMPAIGN_SEGMENT_LABELS, CAMPAIGN_STATUS_LABELS, CAMPAIGN_STATUS_TONE } from '@/lib/campaign-types'
import { CampaignForm } from '@/components/dashboard/campaign-form'
import { CampaignAudienceTable } from '@/components/dashboard/campaign-audience-table'
import { DetailHeader } from '@/components/dashboard/detail-header'
import { StatusBadge } from '@/components/dashboard/status-badge'

type Props = { params: Promise<{ id: string }> }

export default async function CampaignDetailPage({ params }: Props) {
  await requireRole(['super_admin', 'sales'])

  const { id } = await params
  const campaignId = Number(id)
  if (!Number.isFinite(campaignId)) notFound()

  const campaign = await getCampaignById(campaignId)
  if (!campaign) notFound()

  const audience = await getCampaignAudience(campaign.segment)

  return (
    <div className="mx-auto max-w-5xl space-y-5 sm:space-y-6">
      <DetailHeader
        backHref="/dashboard/campaigns"
        backLabel="Back to campaigns"
        badge={<StatusBadge tone={CAMPAIGN_STATUS_TONE[campaign.status]}>{CAMPAIGN_STATUS_LABELS[campaign.status]}</StatusBadge>}
        title={campaign.name}
      >
        <p>
          {CAMPAIGN_SEGMENT_LABELS[campaign.segment]} · {CAMPAIGN_CHANNEL_LABELS[campaign.channel]} · {audience.length} contact
          {audience.length === 1 ? '' : 's'}
        </p>
      </DetailHeader>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-3" aria-labelledby="audience-heading">
          <h3 id="audience-heading" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Audience · {audience.length}
          </h3>
          <CampaignAudienceTable campaign={campaign} audience={audience} />
        </section>
        <section className="space-y-3 lg:order-first" aria-labelledby="settings-heading">
          <h3 id="settings-heading" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Campaign settings
          </h3>
          <CampaignForm campaign={campaign} />
        </section>
      </div>
    </div>
  )
}
