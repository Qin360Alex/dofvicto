import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/rbac'
import { isCloudinaryConfigured, uploadMarketingAsset } from '@/lib/cloudinary'
import { getSlotDefinition } from '@/lib/marketing-media-slots'
import type { MarketingSlotId } from '@/lib/marketing-media-slots'
import { upsertMarketingSlot } from '@/lib/marketing-media-store'
import { revalidateMarketingMedia } from '@/lib/marketing-revalidate'

export async function POST(request: NextRequest) {
  try {
    await requireRole(['super_admin'])

    if (!isCloudinaryConfigured()) {
      return NextResponse.json({ error: 'Cloudinary is not configured.' }, { status: 503 })
    }

    const formData = await request.formData()
    const slot = String(formData.get('slot') ?? '') as MarketingSlotId
    const file = formData.get('file')

    if (!slot || !file || !(file instanceof File)) {
      return NextResponse.json({ error: 'Slot and file are required.' }, { status: 400 })
    }

    const def = getSlotDefinition(slot)
    const isVideo = def.mediaType === 'video'
    const maxSize = isVideo ? 25 * 1024 * 1024 : 8 * 1024 * 1024

    if (file.size > maxSize) {
      return NextResponse.json({ error: 'File is too large.' }, { status: 400 })
    }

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

    revalidateMarketingMedia()

    return NextResponse.json({ url: uploaded.url, publicId: uploaded.publicId })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Upload failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
