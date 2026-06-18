'use client'

import { useState } from 'react'
import { Sidebar } from '@/components/dashboard/sidebar'
import { DashboardHeader } from '@/components/dashboard/header'
import type { Role } from '@/lib/roles'

type DashboardShellProps = {
  role: Role
  user: { name: string; email: string }
  title: string
  subtitle?: string
  logoUrl?: string
  logoCacheKey?: string
  children: React.ReactNode
}

export function DashboardShell({ role, user, title, subtitle, logoUrl, logoCacheKey, children }: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-svh bg-muted/30">
      <Sidebar
        role={role}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        logoUrl={logoUrl}
        logoCacheKey={logoCacheKey}
      />

      {/* Main column — offset on desktop so content never sits under the fixed sidebar */}
      <div className="flex min-h-svh flex-col lg:ml-72">
        <DashboardHeader
          title={title}
          subtitle={subtitle}
          user={{ ...user, role }}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  )
}
