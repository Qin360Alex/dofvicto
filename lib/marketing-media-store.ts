import { cache } from 'react'
import { unstable_cache } from 'next/cache'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { marketingMediaSlots } from '@/lib/db/schema'
import {
  MARKETING_SLOT_DEFINITIONS,
  getSlotDefinition,
  type HeroMediaKey,
  type MarketingSlotId,
  type SlotDefinition,
} from '@/lib/marketing-media-slots'
import { cloudinaryImageUrl, cloudinaryVideoUrl, type TransformOpts } from '@/lib/media'
import { MARKETING_MEDIA_CACHE_TAG } from '@/lib/marketing-revalidate'

export type ResolvedMediaSlot = {
  slot: MarketingSlotId
  label: string
  description: string
  usageHint: string
  mediaType: 'image' | 'video'
  url: string
  /** CDN-optimized URL for display (images). */
  displayUrl: string
  cloudinaryPublicId: string | null
  alt: string
  updatedAt: string | null
}

export type MarketingMediaMap = Record<MarketingSlotId, ResolvedMediaSlot>

function definitionToResolved(def: SlotDefinition, url?: string): ResolvedMediaSlot {
  const resolvedUrl = url ?? def.defaultLocal
  return {
    slot: def.slot,
    label: def.label,
    description: def.description,
    usageHint: def.usageHint,
    mediaType: def.mediaType,
    url: resolvedUrl,
    displayUrl: resolvedUrl,
    cloudinaryPublicId: def.cloudinaryId,
    alt: def.defaultAlt,
    updatedAt: null,
  }
}

function buildDisplayUrl(
  slot: Pick<ResolvedMediaSlot, 'mediaType' | 'url' | 'cloudinaryPublicId'>,
  opts?: TransformOpts,
): string {
  if (slot.mediaType === 'video') {
    if (slot.cloudinaryPublicId) {
      return cloudinaryVideoUrl(slot.cloudinaryPublicId) ?? slot.url
    }
    return slot.url
  }
  if (slot.cloudinaryPublicId) {
    const optimized = cloudinaryImageUrl(slot.cloudinaryPublicId, opts)
    if (optimized) return optimized
  }
  return slot.url
}

function displayOptsForSlot(slot: MarketingSlotId): TransformOpts {
  if (slot === 'logo') return { width: 280, crop: 'scale', quality: 'auto:good' }
  if (slot === 'hero') return { width: 1600, height: 900, crop: 'fill' }
  return { width: 1200, height: 800, crop: 'fill' }
}

async function fetchMarketingMediaMap(): Promise<MarketingMediaMap> {
  const map = {} as MarketingMediaMap

  for (const def of MARKETING_SLOT_DEFINITIONS) {
    map[def.slot] = definitionToResolved(def)
  }

  try {
    const rows = await db.select().from(marketingMediaSlots)
    for (const row of rows) {
      const slot = row.slot as MarketingSlotId
      if (!(slot in map)) continue
      const base = {
        ...map[slot],
        label: row.label,
        description: row.description ?? map[slot].description,
        usageHint: row.usageHint ?? map[slot].usageHint,
        mediaType: row.mediaType as 'image' | 'video',
        url: row.url,
        cloudinaryPublicId: row.cloudinaryPublicId,
        alt: row.alt ?? map[slot].alt,
        updatedAt: row.updatedAt?.toISOString() ?? null,
      }
      map[slot] = {
        ...base,
        displayUrl: buildDisplayUrl(base, displayOptsForSlot(slot)),
      }
    }
  } catch {
    // DB unavailable — defaults only
  }

  for (const def of MARKETING_SLOT_DEFINITIONS) {
    map[def.slot] = {
      ...map[def.slot],
      displayUrl: buildDisplayUrl(map[def.slot], displayOptsForSlot(def.slot)),
    }
  }

  return map
}

const getCachedMarketingMediaMap = unstable_cache(
  fetchMarketingMediaMap,
  ['marketing-media-map'],
  { tags: [MARKETING_MEDIA_CACHE_TAG] },
)

export { getSlotDefinition } from '@/lib/marketing-media-slots'

export const loadMarketingMedia = cache(async (): Promise<MarketingMediaMap> => {
  return getCachedMarketingMediaMap()
})

export async function getBrandLogoUrl(): Promise<string> {
  const media = await loadMarketingMedia()
  return media.logo.displayUrl || media.logo.url || '/brand/logo.png'
}

export async function getHeroVideoSource(): Promise<{
  videoUrl: string | null
  posterUrl: string
  posterAlt: string
}> {
  const media = await loadMarketingMedia()
  const videoSlot = media.heroVideo
  const poster = media.farmField

  let videoUrl: string | null = null
  if (videoSlot.url && videoSlot.mediaType === 'video') {
    videoUrl = videoSlot.displayUrl || videoSlot.url
  } else if (videoSlot.cloudinaryPublicId) {
    videoUrl = cloudinaryVideoUrl(videoSlot.cloudinaryPublicId)
  }

  return {
    videoUrl,
    posterUrl: poster.displayUrl || poster.url,
    posterAlt: poster.alt,
  }
}

export async function resolveMediaUrl(
  key: HeroMediaKey,
  opts?: TransformOpts,
): Promise<{ src: string; alt: string }> {
  const media = await loadMarketingMedia()
  const slot = media[key]
  if (slot.cloudinaryPublicId) {
    const optimized = cloudinaryImageUrl(slot.cloudinaryPublicId, opts)
    if (optimized) return { src: optimized, alt: slot.alt }
  }
  return { src: slot.displayUrl || slot.url, alt: slot.alt }
}

export async function getOperationsGallery() {
  const media = await loadMarketingMedia()
  const { OPERATIONS_GALLERY_SLOTS } = await import('@/lib/marketing-media-slots')
  return OPERATIONS_GALLERY_SLOTS.map((id) => media[id]).filter((s) => s.url)
}

export async function upsertMarketingSlot(
  slot: MarketingSlotId,
  data: {
    url: string
    cloudinaryPublicId?: string | null
    alt?: string
  },
) {
  const def = getSlotDefinition(slot)
  await db
    .insert(marketingMediaSlots)
    .values({
      slot,
      label: def.label,
      description: def.description,
      usageHint: def.usageHint,
      mediaType: def.mediaType,
      url: data.url,
      cloudinaryPublicId: data.cloudinaryPublicId ?? def.cloudinaryId,
      alt: data.alt ?? def.defaultAlt,
      sortOrder: def.sortOrder,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: marketingMediaSlots.slot,
      set: {
        url: data.url,
        cloudinaryPublicId: data.cloudinaryPublicId ?? def.cloudinaryId,
        alt: data.alt ?? def.defaultAlt,
        updatedAt: new Date(),
      },
    })
}

export async function updateMarketingSlotMeta(
  slot: MarketingSlotId,
  data: { alt?: string; label?: string; description?: string },
) {
  const def = getSlotDefinition(slot)
  const rows = await db.select().from(marketingMediaSlots).where(eq(marketingMediaSlots.slot, slot)).limit(1)
  const current = rows[0]
  const fallback = definitionToResolved(def)

  await db
    .insert(marketingMediaSlots)
    .values({
      slot,
      label: data.label ?? current?.label ?? fallback.label,
      description: data.description ?? current?.description ?? fallback.description,
      usageHint: def.usageHint,
      mediaType: def.mediaType,
      url: current?.url ?? fallback.url,
      cloudinaryPublicId: current?.cloudinaryPublicId ?? def.cloudinaryId,
      alt: data.alt ?? current?.alt ?? fallback.alt,
      sortOrder: def.sortOrder,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: marketingMediaSlots.slot,
      set: {
        ...(data.alt !== undefined ? { alt: data.alt } : {}),
        ...(data.label !== undefined ? { label: data.label } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        updatedAt: new Date(),
      },
    })
}
