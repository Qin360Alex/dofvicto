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
import {
  extractCloudinaryVersion,
  resolveDeliveryUrl,
  type TransformOpts,
} from '@/lib/media'
import { MARKETING_MEDIA_CACHE_TAG } from '@/lib/marketing-revalidate'

export type ResolvedMediaSlot = {
  slot: MarketingSlotId
  label: string
  description: string
  usageHint: string
  mediaType: 'image' | 'video'
  /** Raw secure_url from Cloudinary (versioned). */
  url: string
  /** Optimized, version-busted URL for `<img>` / `<video>`. */
  displayUrl: string
  /** Changes on every upload — use as React `key` to force remount. */
  cacheKey: string
  cloudinaryPublicId: string | null
  alt: string
  updatedAt: string | null
}

export type MarketingMediaMap = Record<MarketingSlotId, ResolvedMediaSlot>

function cacheKeyForSlot(
  slot: MarketingSlotId,
  url: string,
  updatedAt: string | null,
  cloudinaryPublicId: string | null,
): string {
  const version = extractCloudinaryVersion(url)
  if (version) return version
  if (updatedAt) return updatedAt
  return cloudinaryPublicId ?? slot
}

function definitionToResolved(def: SlotDefinition, url?: string): ResolvedMediaSlot {
  const resolvedUrl = url ?? def.defaultLocal
  const updatedAt = null
  const base = {
    slot: def.slot,
    label: def.label,
    description: def.description,
    usageHint: def.usageHint,
    mediaType: def.mediaType,
    url: resolvedUrl,
    cloudinaryPublicId: def.cloudinaryId,
    alt: def.defaultAlt,
    updatedAt,
  }
  const displayUrl = buildSlotDisplayUrl(base, def.defaultLocal)
  return {
    ...base,
    displayUrl,
    cacheKey: cacheKeyForSlot(def.slot, resolvedUrl, updatedAt, def.cloudinaryId),
  }
}

function buildSlotDisplayUrl(
  slot: Pick<
    ResolvedMediaSlot,
    'mediaType' | 'url' | 'cloudinaryPublicId' | 'updatedAt' | 'slot'
  >,
  localFallback: string,
  opts?: TransformOpts,
): string {
  return resolveDeliveryUrl({
    publicId: slot.cloudinaryPublicId,
    secureUrl: slot.url.startsWith('http') ? slot.url : null,
    localFallback: slot.url.startsWith('/') ? slot.url : localFallback,
    opts: opts ?? displayOptsForSlot(slot.slot),
    cacheToken: slot.updatedAt ?? cacheKeyForSlot(slot.slot, slot.url, slot.updatedAt, slot.cloudinaryPublicId),
    resourceType: slot.mediaType,
  })
}

function displayOptsForSlot(slot: MarketingSlotId): TransformOpts {
  if (slot === 'logo') return { width: 280, crop: 'scale', quality: 'auto:good' }
  if (slot === 'hero') return { width: 1600, height: 900, crop: 'fill' }
  if (slot === 'heroVideo') return {}
  return { width: 1200, height: 800, crop: 'fill', gravity: 'auto' }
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
      const def = getSlotDefinition(slot)
      if (!(slot in map)) continue

      const updatedAt = row.updatedAt?.toISOString() ?? null
      const base = {
        slot,
        label: row.label,
        description: row.description ?? map[slot].description,
        usageHint: row.usageHint ?? map[slot].usageHint,
        mediaType: row.mediaType as 'image' | 'video',
        url: row.url,
        cloudinaryPublicId: row.cloudinaryPublicId,
        alt: row.alt ?? map[slot].alt,
        updatedAt,
      }
      const displayUrl = buildSlotDisplayUrl(base, def.defaultLocal)
      map[slot] = {
        ...base,
        displayUrl,
        cacheKey: cacheKeyForSlot(slot, row.url, updatedAt, row.cloudinaryPublicId),
      }
    }
  } catch {
    // DB unavailable — defaults only
  }

  for (const def of MARKETING_SLOT_DEFINITIONS) {
    const current = map[def.slot]
    map[def.slot] = {
      ...current,
      displayUrl: buildSlotDisplayUrl(current, def.defaultLocal),
      cacheKey: cacheKeyForSlot(
        def.slot,
        current.url,
        current.updatedAt,
        current.cloudinaryPublicId,
      ),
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
  const logo = await getBrandLogo()
  return logo.url
}

export async function getBrandLogo(): Promise<{ url: string; cacheKey: string }> {
  const media = await loadMarketingMedia()
  return {
    url: media.logo.displayUrl || media.logo.url || '/brand/logo.png',
    cacheKey: media.logo.cacheKey,
  }
}

export async function getDefaultHeroImageUrl(): Promise<string> {
  const media = await loadMarketingMedia()
  return media.hero.displayUrl || media.hero.url || '/brand/hero.png'
}

export async function getHeroVideoSource(): Promise<{
  videoUrl: string | null
  posterUrl: string
  posterAlt: string
  videoCacheKey: string
}> {
  const media = await loadMarketingMedia()
  const videoSlot = media.heroVideo
  const poster = media.farmField

  return {
    videoUrl: videoSlot.displayUrl || videoSlot.url || null,
    posterUrl: poster.displayUrl || poster.url,
    posterAlt: poster.alt,
    videoCacheKey: videoSlot.cacheKey,
  }
}

export async function resolveMediaUrl(
  key: HeroMediaKey,
  opts?: TransformOpts,
): Promise<{ src: string; alt: string; cacheKey: string }> {
  const media = await loadMarketingMedia()
  const slot = media[key]
  const def = getSlotDefinition(key)
  const src = buildSlotDisplayUrl(slot, def.defaultLocal, opts)
  return { src, alt: slot.alt, cacheKey: slot.cacheKey }
}

export async function resolveMarketingSlot(
  slotId: MarketingSlotId,
  opts?: TransformOpts,
): Promise<{ src: string; alt: string; cacheKey: string; label: string; description: string }> {
  const media = await loadMarketingMedia()
  const slot = media[slotId]
  const def = getSlotDefinition(slotId)
  return {
    src: buildSlotDisplayUrl(slot, def.defaultLocal, opts),
    alt: slot.alt,
    cacheKey: slot.cacheKey,
    label: slot.label,
    description: slot.description,
  }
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
