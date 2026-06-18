'use server'

import { requireRole } from '@/lib/rbac'
import type { MarketingSlotId } from '@/lib/marketing-media-slots'
import { upsertMarketingSlot, updateMarketingSlotMeta } from '@/lib/marketing-media-store'
import { isCloudinaryConfigured, uploadMarketingAsset } from '@/lib/cloudinary'
import { getSlotDefinition } from '@/lib/marketing-media-slots'
import { syncMarketingAssetToPublic } from '@/lib/marketing-brand-sync'
import { revalidateMarketingMedia } from '@/lib/marketing-revalidate'
import {
  getMarketingImageMaxBytes,
  getMarketingVideoMaxBytes,
  marketingUploadLimitMessage,
} from '@/lib/upload-config'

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
  const maxSize = isVideo ? getMarketingVideoMaxBytes() : getMarketingImageMaxBytes()
  if (file.size > maxSize) {
    return {
      success: false,
      message: marketingUploadLimitMessage(isVideo),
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

    if (def.mediaType === 'image') {
      syncMarketingAssetToPublic(slot, buffer)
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
