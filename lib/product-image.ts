/** Branded fallback when a product has no Cloudinary image yet. */
export const PRODUCT_PLACEHOLDER = '/placeholder-produce.svg'

export function resolveProductImageUrl(imageUrl: string | null | undefined): string | null {
  const url = imageUrl?.trim()
  return url || null
}
