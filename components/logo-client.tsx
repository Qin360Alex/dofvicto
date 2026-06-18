'use client'

import { Logo } from '@/components/logo'
import { useBrand } from '@/components/brand/brand-provider'

export function LogoClient({
  className,
  inverted,
  priority,
}: {
  className?: string
  inverted?: boolean
  priority?: boolean
}) {
  const { logoUrl, logoCacheKey } = useBrand()
  return (
    <Logo
      className={className}
      inverted={inverted}
      logoUrl={logoUrl}
      logoCacheKey={logoCacheKey}
      priority={priority}
    />
  )
}
