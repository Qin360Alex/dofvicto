'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const LINKS = [
  { href: '/dashboard/settings', label: 'Business, tax & payments', short: 'Business & tax', exact: true },
  { href: '/dashboard/settings/email', label: 'Email & log', short: 'Email', exact: false },
]

export function SettingsSubnav() {
  const pathname = usePathname()
  return (
    <nav
      className="sticky top-[calc(4rem+env(safe-area-inset-top))] z-20 -mx-4 border-b border-border bg-background/95 px-4 py-2 backdrop-blur-md sm:-mx-6 sm:px-6 lg:mx-0 lg:rounded-xl lg:border lg:bg-card/95 lg:p-1 lg:shadow-sm"
      aria-label="Settings sections"
    >
      <div className="flex gap-1">
        {LINKS.map((l) => {
          const active = l.exact ? pathname === l.href : pathname.startsWith(l.href)
          return (
            <Link
              key={l.href}
              href={l.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'inline-flex min-h-10 flex-1 items-center justify-center rounded-lg px-3.5 text-sm font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 sm:flex-none lg:min-h-9',
                active ? 'sec-tile font-semibold' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              <span className="sm:hidden">{l.short}</span>
              <span className="hidden sm:inline">{l.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
