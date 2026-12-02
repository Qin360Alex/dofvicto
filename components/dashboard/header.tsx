'use client'

import Link from 'next/link'
import { Menu, Home, CircleHelp } from 'lucide-react'
import { UserMenu } from '@/components/dashboard/user-menu'
import { Button } from '@/components/ui/button'
import { findNavItem } from '@/lib/dashboard-nav'
import { helpForPath } from '@/lib/help/content'
import type { Role } from '@/lib/roles'

type DashboardHeaderProps = {
  pathname: string
  title: string
  subtitle?: string
  sectionLabel: string
  user: { name: string; email: string; role: Role }
  onMenuClick: () => void
  menuOpen: boolean
}

export function DashboardHeader({
  pathname,
  title,
  subtitle,
  sectionLabel,
  user,
  onMenuClick,
  menuOpen,
}: DashboardHeaderProps) {
  const SectionIcon = findNavItem(pathname)?.icon
  const help = pathname.startsWith('/dashboard/help') ? undefined : helpForPath(pathname)
  const helpRoleOk = !help || help.roles.includes(user.role as (typeof help.roles)[number])

  return (
    <header className="sticky top-0 z-30 box-content flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-background/95 px-4 pt-[env(safe-area-inset-top)] backdrop-blur-md supports-backdrop-filter:bg-background/85 sm:gap-4 sm:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-foreground shadow-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 lg:hidden"
          onClick={onMenuClick}
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-controls="dashboard-sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>
        {SectionIcon && (
          <span className="sec-tile hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:flex" aria-hidden="true">
            <SectionIcon className="h-5 w-5" />
          </span>
        )}
        <div className="min-w-0">
          <p className="sec-text flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest">
            {sectionLabel}
            {subtitle && (
              <span className="hidden truncate font-medium normal-case tracking-normal text-muted-foreground sm:inline">
                · {subtitle}
              </span>
            )}
          </p>
          <h1 className="truncate font-heading text-lg font-semibold leading-tight tracking-tight text-foreground sm:text-xl">
            {title}
          </h1>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        {!pathname.startsWith('/dashboard/help') && (
          <Link
            href={help && helpRoleOk ? `/dashboard/help/${help.slug}` : '/dashboard/help'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground shadow-sm outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 lg:h-10 lg:w-auto lg:gap-1.5 lg:px-3 lg:text-sm lg:font-medium"
            aria-label={help && helpRoleOk ? `Help: how ${help.title} works` : 'Help & guides'}
            title={help && helpRoleOk ? `How “${help.title}” works` : 'Help & guides'}
          >
            <CircleHelp className="h-5 w-5 lg:h-4 lg:w-4" aria-hidden="true" />
            <span className="hidden lg:inline">Help</span>
          </Link>
        )}
        <Button
          nativeButton={false}
          render={<Link href="/" />}
          variant="outline"
          size="sm"
          className="hidden gap-1.5 md:inline-flex"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          Website
        </Button>
        <UserMenu name={user.name} email={user.email} role={user.role} />
      </div>
    </header>
  )
}
