'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { X, Home, ExternalLink } from 'lucide-react'
import { Logo } from '@/components/logo'
import { Badge } from '@/components/ui/badge'
import {
  getNavGroupsForRole,
  NAV_GROUP_LABELS,
  type NavItem,
} from '@/lib/dashboard-nav'
import type { Role } from '@/lib/roles'
import { ROLE_LABELS } from '@/lib/roles'
import { cn } from '@/lib/utils'

type SidebarProps = {
  role: Role
  open: boolean
  onClose: () => void
  logoUrl?: string
  logoCacheKey?: string
}

function NavLink({ item, active, onNavigate }: { item: NavItem; active: boolean; onNavigate?: () => void }) {
  const Icon = item.icon
  const isDisabled = Boolean(item.badge)

  const className = cn(
    'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
    active && !isDisabled
      ? 'bg-sidebar-accent text-sidebar-accent-foreground shadow-sm'
      : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/55 hover:text-sidebar-accent-foreground',
    isDisabled && 'cursor-default opacity-60 hover:bg-transparent',
  )

  const content = (
    <>
      {active && !isDisabled && (
        <span
          className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-sidebar-primary"
          aria-hidden="true"
        />
      )}
      <Icon
        className={cn('h-4 w-4 shrink-0', active && !isDisabled ? 'text-sidebar-primary' : 'opacity-75')}
        aria-hidden="true"
      />
      <span className="flex-1 truncate">{item.label}</span>
      {item.badge && (
        <Badge
          variant="secondary"
          className="h-5 border-0 bg-sidebar-primary/20 px-1.5 text-[10px] font-semibold text-sidebar-primary"
        >
          {item.badge}
        </Badge>
      )}
    </>
  )

  if (isDisabled) {
    return (
      <span className={className} aria-disabled="true">
        {content}
      </span>
    )
  }

  return (
    <Link href={item.href} className={className} onClick={onNavigate}>
      {content}
    </Link>
  )
}

export function Sidebar({ role, open, onClose, logoUrl, logoCacheKey }: SidebarProps) {
  const pathname = usePathname()
  const groups = getNavGroupsForRole(role)

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  return (
    <>
      {open && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-foreground/50 backdrop-blur-[2px] lg:hidden"
          onClick={onClose}
          aria-label="Close sidebar"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex h-svh w-[min(100vw-3rem,18.5rem)] flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground shadow-2xl transition-transform duration-300 ease-out lg:w-72 lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
        aria-label="Dashboard sidebar"
      >
        <div className="flex h-[4.25rem] shrink-0 items-center justify-between gap-2 border-b border-sidebar-border px-4 pt-[env(safe-area-inset-top)]">
          <Link
            href="/dashboard"
            className="min-w-0 rounded-lg outline-none ring-sidebar-ring focus-visible:ring-2"
            onClick={onClose}
          >
            <Logo inverted logoUrl={logoUrl} logoCacheKey={logoCacheKey} />
          </Link>
          <button
            type="button"
            className="rounded-lg p-2 text-sidebar-foreground/70 hover:bg-sidebar-accent lg:hidden"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-sidebar-border/80 px-4 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/45">Signed in as</p>
          <p className="mt-0.5 truncate text-sm font-medium text-sidebar-foreground">{ROLE_LABELS[role]}</p>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-3 py-4" aria-label="Dashboard navigation">
          {groups.map(({ group, items }) => (
            <div key={group}>
              <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/40">
                {NAV_GROUP_LABELS[group]}
              </p>
              <div className="space-y-0.5">
                {items.map((item) => (
                  <NavLink
                    key={item.href}
                    item={item}
                    active={
                      pathname === item.href ||
                      (item.href !== '/dashboard' && pathname.startsWith(item.href))
                    }
                    onNavigate={onClose}
                  />
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="shrink-0 space-y-2 border-t border-sidebar-border p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl border border-sidebar-border/80 bg-sidebar-accent/30 px-3 py-2.5 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            onClick={onClose}
          >
            <Home className="h-4 w-4 shrink-0 text-sidebar-primary" aria-hidden="true" />
            <span className="flex-1">Back to website</span>
            <ExternalLink className="h-3.5 w-3.5 opacity-50" aria-hidden="true" />
          </Link>
        </div>
      </aside>
    </>
  )
}