'use client'

import Link from 'next/link'
import { Menu, Home } from 'lucide-react'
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
    <header className="sticky top-0 z-30 flex min-h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-background/95 px-4 pt-[env(safe-area-inset-top)] backdrop-blur-md supports-[backdrop-filter]:bg-background/85 sm:gap-4 sm:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <button
          type="button"
          className="inline-flex shrink-0 items-center justify-center rounded-xl border border-border bg-card p-2.5 text-foreground shadow-sm hover:bg-muted lg:hidden"
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate font-heading text-base font-semibold tracking-tight text-foreground sm:text-xl">
            {title}
          </h1>
          {subtitle && (
            <p className="truncate text-[11px] text-muted-foreground sm:text-xs">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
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