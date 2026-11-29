import { requireRole } from '@/lib/rbac'
import { CampaignForm } from '@/components/dashboard/campaign-form'
import { BackLink } from '@/components/dashboard/back-link'

export default async function NewCampaignPage() {
  await requireRole(['super_admin', 'sales'])

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <BackLink href="/dashboard/campaigns" label="Back to campaigns" />
      <CampaignForm />
    </div>
  )
}
