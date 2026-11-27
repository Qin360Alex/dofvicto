import { revalidatePath, revalidateTag } from 'next/cache'

export const MARKETING_MEDIA_CACHE_TAG = 'marketing-media'

/** Paths that render logo or marketing media from the DB. */
const MARKETING_PATHS = [
  '/',
  '/about',
  '/produce',
  '/retail',
  '/wholesale',
  '/export',
  '/contact',
  '/faq',
  '/login',
  '/portal',
  '/dashboard',
  '/dashboard/website',
] as const

export function revalidateMarketingMedia() {
  revalidateTag(MARKETING_MEDIA_CACHE_TAG, 'max')
  for (const path of MARKETING_PATHS) {
    revalidatePath(path, 'layout')
    revalidatePath(path)
  }
}
