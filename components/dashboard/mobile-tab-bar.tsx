'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu } from 'lucide-react'
import { getMobileTabsForRole, isNavItemActive } from '@/lib/dashboard-nav'
import type { Role } from '@/lib/roles'
import { cn } from '@/lib/utils'

/** Role-aware bottom navigation for phones/tablets. "More" opens the full sidebar. */
export function MobileTabBar({
  role,
  onMore,
  moreOpen,
}: {
  role: Role
  onMore: () => void
  moreOpen: boolean
}) {
  const pathname = usePathname()
  const tabs = getMobileTabsForRole(role)
  const anyTabActive = tabs.some((t) => isNavItemActive(t, pathname))

  return (
    <nav
      aria-label="Quick navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_-12px_rgb(0_0_0/0.25)] backdrop-blur-md lg:hidden"
    >
      <ul className="mx-auto flex h-16 max-w-xl items-stretch px-1">
        {tabs.map((item) => {
          const active = isNavItemActive(item, pathname)
          const Icon = item.icon
          return (
            <li key={item.href} className="flex-1" data-section={item.group}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex h-full flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/60',
                  active ? 'text-foreground' : 'text-muted-foreground active:text-foreground',
                )}
              >
                <span
                  className={cn(
                    'flex h-7 w-12 items-center justify-center rounded-full transition-colors',
                    active && 'sec-tile',
                  )}
                >
                  <Icon className={cn('h-5 w-5', active && 'sec-text')} aria-hidden="true" />
                </span>
                <span className="max-w-full truncate px-1">{item.shortLabel ?? item.label}</span>
              </Link>
            </li>
          )
        })}
        <li className="flex-1">
          <button
            type="button"
            onClick={onMore}
            aria-expanded={moreOpen}
            aria-controls="dashboard-sidebar"
            className={cn(
              'flex h-full w-full flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/60',
              !anyTabActive ? 'text-foreground' : 'text-muted-foreground',
            )}
          >
            <span className={cn('flex h-7 w-12 items-center justify-center rounded-full', !anyTabActive && 'bg-muted')}>
              <Menu className="h-5 w-5" aria-hidden="true" />
            </span>
            More
          </button>
        </li>
      </ul>
    </nav>
  )
}
