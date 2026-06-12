'use server'

import { mkdirSync, writeFileSync } from 'fs'
import { join } from 'path'
import { requireRole } from '@/lib/rbac'
import type { MarketingSlotId } from '@/lib/marketing-media-slots'
import { upsertMarketingSlot, updateMarketingSlotMeta } from '@/lib/marketing-media-store'
import { isCloudinaryConfigured, uploadMarketingAsset } from '@/lib/cloudinary'
import { getSlotDefinition } from '@/lib/marketing-media-slots'
import { revalidateMarketingMedia } from '@/lib/marketing-revalidate'

export type MarketingMediaActionState = {
  success: boolean
  message: string
}

export async function uploadMarketingSlotMedia(
  slot: MarketingSlotId,
  formData: FormData,
): Promise<MarketingMediaActionState> {
  await requireRole(['super_admin'])

  const file = formData.get('file')
  if (!file || !(file instanceof File)) {
    return { success: false, message: 'Choose a file to upload.' }
  }

  const def = getSlotDefinition(slot)
  const isVideo = def.mediaType === 'video'
  const maxSize = isVideo ? 25 * 1024 * 1024 : 8 * 1024 * 1024
  if (file.size > maxSize) {
    return {
      success: false,
      message: isVideo ? 'Video must be under 25 MB.' : 'Image must be under 8 MB.',
    }
  }

  if (!isCloudinaryConfigured()) {
    return { success: false, message: 'Cloudinary is not configured.' }
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer())
    const uploaded = await uploadMarketingAsset(
      buffer,
      def.cloudinaryId,
      def.mediaType,
      file.type || (isVideo ? 'video/mp4' : 'image/png'),
    )

    const alt = String(formData.get('alt') ?? '').trim() || def.defaultAlt

    await upsertMarketingSlot(slot, {
      url: uploaded.url,
      cloudinaryPublicId: uploaded.publicId,
      alt,
    })

    if (slot === 'logo' && def.mediaType === 'image') {
      const brandDir = join(process.cwd(), 'public', 'brand')
      mkdirSync(brandDir, { recursive: true })
      writeFileSync(join(brandDir, 'logo.png'), buffer)
    }

    revalidateMarketingMedia()
    return { success: true, message: `${def.label} updated — live on the website.` }
  } catch {
    return { success: false, message: 'Upload failed. Check Cloudinary credentials and try again.' }
  }
}

export async function saveMarketingSlotMeta(
  slot: MarketingSlotId,
  _prev: MarketingMediaActionState,
  formData: FormData,
): Promise<MarketingMediaActionState> {
  await requireRole(['super_admin'])

  const alt = String(formData.get('alt') ?? '').trim()
  const description = String(formData.get('description') ?? '').trim()

  try {
    await updateMarketingSlotMeta(slot, {
      alt: alt || undefined,
      description: description || undefined,
    })
    revalidateMarketingMedia()
    return { success: true, message: 'Details saved.' }
  } catch {
    return { success: false, message: 'Could not save changes.' }
  }
}
