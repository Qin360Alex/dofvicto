import Image from 'next/image'
import { cn } from '@/lib/utils'

type MarketingImageProps = {
  src: string
  alt: string
  width?: number
  height?: number
  fill?: boolean
  priority?: boolean
  className?: string
  sizes?: string
  /** Force remount when media slot is replaced (pass slot cacheKey). */
  remountKey?: string
}

export function MarketingImage({
  src,
  alt,
  width,
  height,
  fill,
  priority,
  className,
  sizes,
  remountKey,
}: MarketingImageProps) {
  const isRemote = src.startsWith('http')
  const imageKey = remountKey ? `${remountKey}-${src}` : src

  if (fill) {
    return (
      <Image
        key={imageKey}
        src={src}
        alt={alt}
        fill
        priority={priority}
        className={cn('object-cover', className)}
        sizes={sizes ?? '(max-width: 768px) 100vw, 50vw'}
        unoptimized={isRemote}
      />
    )
  }

  return (
    <Image
      key={imageKey}
      src={src}
      alt={alt}
      width={width ?? 720}
      height={height ?? 480}
      priority={priority}
      className={className}
      unoptimized={isRemote}
    />
  )
}
