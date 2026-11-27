import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getCampaignAudience, getCampaignById } from '@/lib/campaigns'
import { CampaignForm } from '@/components/dashboard/campaign-form'
import { CampaignAudienceTable } from '@/components/dashboard/campaign-audience-table'
import { Button } from '@/components/ui/button'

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
    <div className="mx-auto max-w-5xl space-y-8">
      <Button nativeButton={false} render={<Link href="/dashboard/campaigns" />} variant="ghost" size="sm" className="-ml-2 w-fit">
        <ArrowLeft className="h-4 w-4" />
        Campaigns
      </Button>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-4">
          <h2 className="font-heading text-2xl font-semibold">{campaign.name}</h2>
          <CampaignForm campaign={campaign} />
        </div>
        <div className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Audience ({audience.length})</h3>
          <CampaignAudienceTable campaign={campaign} audience={audience} />
        </div>
      </div>
    </div>
  )
}