'use client'

import { useEffect } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { toast } from 'sonner'

const MESSAGES: Record<string, string> = {
  forbidden: 'Your role doesn’t have access to that page — you’ve been brought back here.',
}

/**
 * requireRole() redirects to `?error=forbidden`. Surface it once as a toast, then clean the URL
 * so a refresh or share doesn't repeat it.
 */
export function AccessNotice() {
  const params = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()
  const error = params.get('error')

  useEffect(() => {
    if (!error || !MESSAGES[error]) return
    toast.error(MESSAGES[error], { id: `access-${error}` })
    const next = new URLSearchParams(params.toString())
    next.delete('error')
    const qs = next.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }, [error, params, pathname, router])

  return null
}
