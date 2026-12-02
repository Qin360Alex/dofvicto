import { requireRole } from '@/lib/rbac'
import { SettingsSubnav } from '@/components/dashboard/settings-subnav'

export default async function SettingsLayout({ children }: { children: React.ReactNode }) {
  await requireRole(['super_admin'])
  return (
    <div className="mx-auto max-w-4xl space-y-5 sm:space-y-6">
      <SettingsSubnav />
      {children}
    </div>
  )
}
