'use client'

import { Suspense, useCallback, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Sidebar } from '@/components/dashboard/sidebar'
import { DashboardHeader } from '@/components/dashboard/header'
import { MobileTabBar } from '@/components/dashboard/mobile-tab-bar'
import { AccessNotice } from '@/components/dashboard/access-notice'
import { GuideSpotlight } from '@/components/dashboard/guide-spotlight'
import { getDashboardPageMeta } from '@/lib/dashboard-page-meta'
import type { Role } from '@/lib/roles'

type DashboardShellProps = {
  role: Role
  user: { name: string; email: string }
  logoUrl?: string
  logoCacheKey?: string
  children: React.ReactNode
}

export function DashboardShell({ role, user, logoUrl, logoCacheKey, children }: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()
  const meta = getDashboardPageMeta(pathname)

  const openSidebar = useCallback(() => setSidebarOpen(true), [])
  const closeSidebar = useCallback(() => setSidebarOpen(false), [])

  return (
    <div data-dashboard className="min-h-svh bg-muted/25">
      <a
        href="#dashboard-main"
        className="sr-only z-[60] rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      <Sidebar
        role={role}
        userName={user.name}
        open={sidebarOpen}
        onClose={closeSidebar}
        logoUrl={logoUrl}
        logoCacheKey={logoCacheKey}
      />

      <div className="flex min-h-svh flex-col lg:pl-72" data-section={meta.section}>
        <DashboardHeader
          pathname={pathname}
          title={meta.title}
          subtitle={meta.subtitle}
          sectionLabel={meta.sectionLabel}
          user={{ ...user, role }}
          onMenuClick={openSidebar}
          menuOpen={sidebarOpen}
        />
        <main
          id="dashboard-main"
          tabIndex={-1}
          className="flex-1 px-4 pt-4 pb-[calc(9rem+env(safe-area-inset-bottom))] outline-none sm:px-6 sm:pt-6 sm:pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-10"
        >
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>

      <MobileTabBar role={role} onMore={openSidebar} moreOpen={sidebarOpen} />

      <Suspense fallback={null}>
        <AccessNotice />
      </Suspense>
      <Suspense fallback={null}>
        <GuideSpotlight />
      </Suspense>
    </div>
  )
}
