import Link from 'next/link'
import { Globe, ExternalLink } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { loadMarketingMedia } from '@/lib/marketing-media-store'
import { MARKETING_SLOT_DEFINITIONS } from '@/lib/marketing-media-slots'
import {
  MarketingMediaManager,
  MarketingMediaRefreshHint,
} from '@/components/dashboard/marketing-media-manager'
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
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-accent">
            <Globe className="h-4 w-4" aria-hidden="true" />
            Public website
          </div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            Website & brand media
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Control the visuals customers see — logo, hero imagery, packhouse photos, and the brand film. Upload once
            here; it updates across the marketing site and portal header.
          </p>
          <MarketingMediaRefreshHint />
        </div>
        <Button nativeButton={false} render={<Link href="/" target="_blank" />} variant="outline">
          <ExternalLink className="h-4 w-4" />
          Preview website
        </Button>
      </div>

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
