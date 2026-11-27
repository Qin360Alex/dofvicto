'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { Sidebar } from '@/components/dashboard/sidebar'
import { DashboardHeader } from '@/components/dashboard/header'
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

  return (
    <div className="min-h-svh bg-muted/25">
      <Sidebar
        role={role}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        logoUrl={logoUrl}
        logoCacheKey={logoCacheKey}
      />

      <div className="flex min-h-svh flex-col lg:pl-72">
        <DashboardHeader
          title={meta.title}
          subtitle={meta.subtitle}
          user={{ ...user, role }}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="flex-1 px-4 py-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-6">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  )
}