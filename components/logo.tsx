'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { cn } from '@/lib/utils'

const FALLBACK_LOGO = '/brand/logo.png'

type LogoProps = {
  className?: string
  /** Light text for dark backgrounds (footer, sidebar). */
  inverted?: boolean
  logoUrl?: string
  logoCacheKey?: string
  priority?: boolean
}

/**
 * Brand lock-up: a square crop of the uploaded brand image plus a text wordmark.
 * The current brand image is a wide poster (fruit cluster on a gradient), which is
 * unreadable at header size — the wordmark keeps the name legible on phones.
 */
export function Logo({ className, inverted = false, logoUrl, logoCacheKey, priority }: LogoProps) {
  const [src, setSrc] = useState(logoUrl || FALLBACK_LOGO)

  useEffect(() => {
    setSrc(logoUrl || FALLBACK_LOGO)
  }, [logoUrl, logoCacheKey])

  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <span
        className={cn(
          'relative h-10 w-10 shrink-0 overflow-hidden rounded-xl',
          inverted ? 'ring-1 ring-white/20' : 'ring-1 ring-primary/10',
        )}
      >
        <Image
          key={logoCacheKey ? `${logoCacheKey}-${src}` : src}
          src={src}
          alt=""
          fill
          sizes="40px"
          priority={priority}
          onError={() => {
            if (src !== FALLBACK_LOGO) setSrc(FALLBACK_LOGO)
          }}
          className="scale-[1.6] object-cover object-[50%_42%]"
        />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-heading text-lg font-semibold tracking-tight',
            inverted ? 'text-white' : 'text-primary',
          )}
        >
          DOFVICTO
        </span>
        <span
          className={cn(
            'mt-0.5 text-[9px] font-semibold uppercase tracking-[0.28em]',
            inverted ? 'text-white/60' : 'text-muted-foreground',
          )}
        >
          Fresh produce
        </span>
      </span>
      <span className="sr-only">DOFVICTO Limited</span>
    </div>
  )
}
