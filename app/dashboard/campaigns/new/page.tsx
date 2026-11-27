import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { CampaignForm } from '@/components/dashboard/campaign-form'
import { Button } from '@/components/ui/button'

export default async function NewCampaignPage() {
  await requireRole(['super_admin', 'sales'])

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Button nativeButton={false} render={<Link href="/dashboard/campaigns" />} variant="ghost" size="sm" className="-ml-2 w-fit">
        <ArrowLeft className="h-4 w-4" />
        Campaigns
      </Button>
      <h2 className="font-heading text-2xl font-semibold">New campaign</h2>
      <CampaignForm />
    </div>
  )
}