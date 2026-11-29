import { ExternalLink } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { loadMarketingMedia } from '@/lib/marketing-media-store'
import { MARKETING_SLOT_DEFINITIONS } from '@/lib/marketing-media-slots'
import {
  MarketingMediaManager,
  MarketingMediaRefreshHint,
} from '@/components/dashboard/marketing-media-manager'
import { PageIntro } from '@/components/dashboard/page-intro'
import { Button } from '@/components/ui/button'
import { marketingImageMaxLabel, marketingVideoMaxLabel } from '@/lib/upload-config'

export const metadata = {
  title: 'Website & Brand Media — DOFVICTO',
  description: 'Manage logos, hero images, and brand film for the public website.',
}

export default async function WebsiteMediaPage() {
  await requireRole(['super_admin'])

  const media = await loadMarketingMedia()
  const slots = MARKETING_SLOT_DEFINITIONS.map((def) => media[def.slot])

  return (
    <div className="mx-auto max-w-6xl space-y-5 sm:space-y-6">
      <PageIntro
        description="The visuals customers see — logo, hero imagery, packhouse photos and the brand film. Upload once here and it updates across the website and portal."
        note={<MarketingMediaRefreshHint />}
        actions={
          <Button
            nativeButton={false}
            render={<a href="/" target="_blank" rel="noreferrer" />}
            variant="outline"
          >
            <ExternalLink aria-hidden="true" />
            Preview website
          </Button>
        }
      />

      <MarketingMediaManager
        slots={slots}
        uploadLimits={{
          image: marketingImageMaxLabel(),
          video: marketingVideoMaxLabel(),
        }}
      />
    </div>
  )
}
