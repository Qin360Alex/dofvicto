'use client'

import Link from 'next/link'
import { Menu, Bell, Home } from 'lucide-react'
import { UserMenu } from '@/components/dashboard/user-menu'
import { Button } from '@/components/ui/button'
import type { Role } from '@/lib/roles'

type DashboardHeaderProps = {
  title: string
  subtitle?: string
  user: { name: string; email: string; role: Role }
  onMenuClick: () => void
}

export function DashboardHeader({ title, subtitle, user, onMenuClick }: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border bg-background/95 px-4 backdrop-blur-md supports-[backdrop-filter]:bg-background/80 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          className="inline-flex shrink-0 items-center justify-center rounded-lg p-2 text-foreground hover:bg-muted lg:hidden"
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate font-heading text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            {title}
          </h1>
          {subtitle && (
            <p className="hidden truncate text-xs text-muted-foreground sm:block">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Button
          nativeButton={false}
          render={<Link href="/" />}
          variant="outline"
          size="sm"
          className="hidden gap-1.5 sm:inline-flex"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          Website
        </Button>
        <button
          type="button"
          className="relative hidden rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:inline-flex"
          aria-label="Notifications (coming soon)"
          disabled
        >
          <Bell className="h-5 w-5" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-accent" />
        </button>
        <UserMenu name={user.name} email={user.email} role={user.role} />
      </div>
    </header>
  )
}
