import {
  getHeroVideoSource,
  resolveMediaUrl,
} from '@/lib/marketing-media-store'
import { FarmMediaBlock } from '@/components/marketing/farm-media-block'

export async function FarmMediaSection() {
  const [{ videoUrl, posterUrl, posterAlt, videoCacheKey }, harvest, packhouse] = await Promise.all([
    getHeroVideoSource(),
    resolveMediaUrl('harvest', { width: 600, height: 600, crop: 'fill' }),
    resolveMediaUrl('packhouse', { width: 600, height: 400, crop: 'fill' }),
  ])

  return (
    <FarmMediaBlock
      videoUrl={videoUrl}
      videoCacheKey={videoCacheKey}
      poster={{ src: posterUrl, alt: posterAlt }}
      harvest={harvest}
      packhouse={packhouse}
    />
  )
}
