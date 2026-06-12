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
  const { logoUrl } = useBrand()
  return <Logo className={className} inverted={inverted} logoUrl={logoUrl} priority={priority} />
}
