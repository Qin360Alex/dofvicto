'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { cn } from '@/lib/utils'

const FALLBACK_LOGO = '/brand/logo.png'

type LogoProps = {
  className?: string
  inverted?: boolean
  logoUrl?: string
  logoCacheKey?: string
  priority?: boolean
}

export function Logo({ className, inverted = false, logoUrl, logoCacheKey, priority }: LogoProps) {
  const [src, setSrc] = useState(logoUrl || FALLBACK_LOGO)

  useEffect(() => {
    setSrc(logoUrl || FALLBACK_LOGO)
  }, [logoUrl, logoCacheKey])

  return (
    <div className={cn('flex items-center', className)}>
      <Image
        key={logoCacheKey ? `${logoCacheKey}-${src}` : src}
        src={src}
        alt="DOFVICTO Limited"
        width={200}
        height={56}
        priority={priority}
        onError={() => {
          if (src !== FALLBACK_LOGO) setSrc(FALLBACK_LOGO)
        }}
        className={cn(
          'h-11 w-auto max-w-[200px] object-contain object-left',
          inverted && 'brightness-0 invert',
        )}
        unoptimized={src.startsWith('http')}
      />
    </div>
  )
}
