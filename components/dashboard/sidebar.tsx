'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { X, Home, ExternalLink } from 'lucide-react'
import { Logo } from '@/components/logo'
import {
  getNavGroupsForRole,
  isNavItemActive,
  NAV_GROUP_LABELS,
  type NavItem,
} from '@/lib/dashboard-nav'
import type { Role } from '@/lib/roles'
import { ROLE_LABELS } from '@/lib/roles'
import { cn } from '@/lib/utils'

type SidebarProps = {
  role: Role
  userName: string
  open: boolean
  onClose: () => void
  logoUrl?: string
  logoCacheKey?: string
}

function initials(name: string) {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || '?'
  )
}

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const update = () => setIsDesktop(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  return isDesktop
}

function NavLink({ item, active, onNavigate }: { item: NavItem; active: boolean; onNavigate?: () => void }) {
  const Icon = item.icon

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'group relative flex min-h-11 items-center gap-3 rounded-xl px-2.5 py-1.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sidebar-ring lg:min-h-10',
        active
          ? 'bg-sidebar-accent text-sidebar-accent-foreground'
          : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground',
      )}
    >
      {active && (
        <span className="sec-bg-dark absolute top-1/2 -left-3 h-6 w-1 -translate-y-1/2 rounded-r-full" aria-hidden="true" />
      )}
      <span
        className={cn(
          'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors',
          active ? 'sec-bg-dark text-sidebar' : 'sec-tile-dark',
        )}
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <span className="flex-1 truncate">{item.label}</span>
    </Link>
  )
}

export function Sidebar({ role, userName, open, onClose, logoUrl, logoCacheKey }: SidebarProps) {
  const pathname = usePathname()
  const groups = getNavGroupsForRole(role)
  const isDesktop = useIsDesktop()
  const asideRef = useRef<HTMLElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  // Drawer behaviour (phones/tablets only): lock scroll, Esc to close, trap focus, restore focus.
  useEffect(() => {
    if (!open || isDesktop) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key !== 'Tab' || !asideRef.current) return
      const focusable = asideRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      previouslyFocused?.focus?.()
    }
  }, [open, isDesktop, onClose])

  // Close the drawer if the viewport grows to desktop while open.
  useEffect(() => {
    if (isDesktop && open) onClose()
  }, [isDesktop, open, onClose])

  const hiddenOffCanvas = !open && !isDesktop

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-40 bg-foreground/50 backdrop-blur-[2px] transition-opacity duration-300 lg:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        ref={asideRef}
        id="dashboard-sidebar"
        inert={hiddenOffCanvas}
        role={!isDesktop ? 'dialog' : undefined}
        aria-modal={!isDesktop && open ? true : undefined}
        aria-label="Dashboard navigation"
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex h-svh w-[min(100vw-3rem,18.5rem)] flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground shadow-2xl transition-transform duration-300 ease-out lg:w-72 lg:translate-x-0 lg:shadow-none',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-sidebar-border px-4 pt-[env(safe-area-inset-top)] box-content">
          <Link
            href="/dashboard"
            className="min-w-0 rounded-lg outline-none ring-sidebar-ring focus-visible:ring-2"
            onClick={onClose}
          >
            <Logo inverted logoUrl={logoUrl} logoCacheKey={logoCacheKey} />
          </Link>
          <button
            ref={closeRef}
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-sidebar-foreground/70 outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring lg:hidden"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center gap-3 border-b border-sidebar-border/80 px-4 py-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sidebar-primary/15 text-sm font-semibold text-sidebar-primary">
            {initials(userName)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-sidebar-foreground">{userName}</p>
            <p className="truncate text-xs text-sidebar-foreground/55">{ROLE_LABELS[role]}</p>
          </div>
        </div>

        <nav className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-3 py-4" aria-label="Sections">
          {groups.map(({ group, items }) => (
            <div key={group} data-section={group} role="group" aria-labelledby={`nav-group-${group}`}>
              <p
                id={`nav-group-${group}`}
                className="mb-1 flex items-center gap-2 px-2.5 text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/45"
              >
                <span className="sec-bg-dark h-1.5 w-1.5 rounded-full opacity-80" aria-hidden="true" />
                {NAV_GROUP_LABELS[group]}
              </p>
              <div className="space-y-0.5">
                {items.map((item) => (
                  <NavLink
                    key={item.href}
                    item={item}
                    active={isNavItemActive(item, pathname)}
                    onNavigate={onClose}
                  />
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="shrink-0 border-t border-sidebar-border p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <Link
            href="/"
            className="flex min-h-11 items-center gap-3 rounded-xl px-2.5 text-sm font-medium text-sidebar-foreground/80 outline-none transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring"
            onClick={onClose}
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sidebar-accent/60">
              <Home className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="flex-1">Back to website</span>
            <ExternalLink className="h-3.5 w-3.5 opacity-50" aria-hidden="true" />
          </Link>
        </div>
      </aside>
    </>
  )
}
