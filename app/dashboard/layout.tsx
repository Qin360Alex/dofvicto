import { Toaster } from '@/components/ui/sonner'
import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { requireStaffSession } from '@/lib/rbac'
import { getBrandLogo } from '@/lib/marketing-media-store'

export const dynamic = 'force-dynamic'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await requireStaffSession()
  const logo = await getBrandLogo()

  return (
    <>
      <DashboardShell
        role={session.role}
        user={{ name: session.user.name, email: session.user.email }}
        title="Operations Centre"
        subtitle="DOFVICTO Fresh Produce Supply Chain"
        logoUrl={logo.url}
        logoCacheKey={logo.cacheKey}
      >
        {children}
      </DashboardShell>
      <Toaster richColors position="top-center" />
    </>
  )
}
