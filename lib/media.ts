/**
 * Cloudinary URL helpers — delivery transforms for images & video.
 * Slot content is managed in `lib/marketing-media-store.ts` (DB + admin UI).
 */
import { allProduce } from '@/lib/produce'

export type TransformOpts = {
  width?: number
  height?: number
  crop?: 'fill' | 'scale' | 'fit'
  gravity?: 'auto' | 'center'
  quality?: 'auto' | 'auto:good' | 'auto:best'
}

export function getCloudName(): string | undefined {
  return (
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() ||
    process.env.CLOUDINARY_CLOUD_NAME?.trim() ||
    undefined
  )
}

function buildTransform(opts: TransformOpts = {}): string {
  const parts: string[] = []
  if (opts.crop) parts.push(`c_${opts.crop}`)
  if (opts.width) parts.push(`w_${opts.width}`)
  if (opts.height) parts.push(`h_${opts.height}`)
  if (opts.gravity) parts.push(`g_${opts.gravity}`)
  parts.push(`f_auto`, `q_${opts.quality ?? 'auto'}`)
  return parts.join(',')
}

export function cloudinaryImageUrl(publicId: string, opts?: TransformOpts): string | null {
  const cloud = getCloudName()
  if (!cloud || !publicId) return null
  const transform = buildTransform(opts)
  return `https://res.cloudinary.com/${cloud}/image/upload/${transform}/${publicId}`
}

export function cloudinaryVideoUrl(publicId: string): string | null {
  const cloud = getCloudName()
  if (!cloud || !publicId) return null
  return `https://res.cloudinary.com/${cloud}/video/upload/f_auto,q_auto/${publicId}`
}

export function getProduceStripItems() {
  const picks = [
    'strawberries',
    'black-passion',
    'yellow-passion',
    'granadilla',
    'habanero-chillies',
    'broccoli',
    'bell-peppers',
    'cabbage',
  ]
  return picks
    .map((slug) => allProduce.find((p) => p.slug === slug))
    .filter((p): p is (typeof allProduce)[number] => Boolean(p))
}

export function getProduceMosaicItems(count = 4) {
  return allProduce.filter((p) => p.featured).slice(0, count)
}
