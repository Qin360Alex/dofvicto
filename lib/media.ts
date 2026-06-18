/**
 * Cloudinary URL helpers — delivery transforms for images & video.
 * Slot content is managed in `lib/marketing-media-store.ts` (DB + admin UI).
 */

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

/** Extract version segment from a Cloudinary secure_url, e.g. v1781279017 */
export function extractCloudinaryVersion(secureUrl: string | null | undefined): string | null {
  if (!secureUrl) return null
  const match = secureUrl.match(/\/upload\/(v\d+)\//)
  return match?.[1] ?? null
}

function buildTransform(opts: TransformOpts = {}): string {
  const parts: string[] = []
  if (opts.crop) parts.push(`c_${opts.crop}`)
  if (opts.width) parts.push(`w_${opts.width}`)
  if (opts.height) parts.push(`h_${opts.height}`)
  if (opts.gravity) parts.push(`g_${opts.gravity}`)
  parts.push('f_auto', `q_${opts.quality ?? 'auto'}`)
  return parts.join(',')
}

/** Append cache-bust query for local/static URLs. */
export function withCacheBust(url: string, token: string | null | undefined): string {
  if (!token || url.startsWith('http')) return url
  const sep = url.includes('?') ? '&' : '?'
  return `${url}${sep}v=${encodeURIComponent(token)}`
}

export function cloudinaryImageUrl(
  publicId: string,
  opts?: TransformOpts,
  version?: string | null,
): string | null {
  const cloud = getCloudName()
  if (!cloud || !publicId) return null
  const transform = buildTransform(opts)
  const versionSegment = version ? `${version}/` : ''
  return `https://res.cloudinary.com/${cloud}/image/upload/${transform}/${versionSegment}${publicId}`
}

export function cloudinaryVideoUrl(publicId: string, version?: string | null): string | null {
  const cloud = getCloudName()
  if (!cloud || !publicId) return null
  const versionSegment = version ? `${version}/` : ''
  return `https://res.cloudinary.com/${cloud}/video/upload/f_auto,q_auto/${versionSegment}${publicId}`
}

/** Prefer versioned Cloudinary URL; fall back to raw secure_url; bust cache on local paths. */
export function resolveDeliveryUrl(input: {
  publicId?: string | null
  secureUrl?: string | null
  localFallback?: string
  opts?: TransformOpts
  cacheToken?: string | null
  resourceType?: 'image' | 'video'
}): string {
  const version = extractCloudinaryVersion(input.secureUrl) ?? null
  const cacheToken = version ?? input.cacheToken ?? null
  const resourceType = input.resourceType ?? 'image'

  if (input.publicId && getCloudName()) {
    const built =
      resourceType === 'video'
        ? cloudinaryVideoUrl(input.publicId, cacheToken)
        : cloudinaryImageUrl(input.publicId, input.opts, cacheToken)
    if (built) return built
  }

  if (input.secureUrl?.startsWith('http')) return input.secureUrl

  const local = input.localFallback ?? input.secureUrl ?? ''
  return withCacheBust(local, input.cacheToken ?? null)
}

export type ProduceVisualItem = {
  slug: string
  name: string
  image: string
  tagline: string
}
