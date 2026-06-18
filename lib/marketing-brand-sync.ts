import { mkdirSync, writeFileSync } from 'fs'
import { join } from 'path'
import { getSlotDefinition, type MarketingSlotId } from '@/lib/marketing-media-slots'

/** Mirror uploaded marketing images to public/brand for offline / OG fallbacks. */
export function syncMarketingAssetToPublic(slot: MarketingSlotId, buffer: Buffer): string | null {
  const def = getSlotDefinition(slot)
  if (def.mediaType !== 'image' || !def.defaultLocal.startsWith('/brand/')) {
    return null
  }

  const relative = def.defaultLocal.replace(/^\//, '')
  const dest = join(process.cwd(), 'public', relative)
  mkdirSync(join(dest, '..'), { recursive: true })
  writeFileSync(dest, buffer)
  return def.defaultLocal
}
