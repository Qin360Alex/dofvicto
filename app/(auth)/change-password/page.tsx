import type { Metadata } from 'next'
import { requireSession } from '@/lib/rbac'
import { ChangePasswordForm } from '@/components/auth/change-password-form'
import { getDefaultPathForRole } from '@/lib/auth-routing'

export const metadata: Metadata = {
  title: 'Choose your password — DOFVICTO',
  robots: { index: false },
}

type Props = { searchParams: Promise<{ callbackUrl?: string }> }

export default async function ChangePasswordPage({ searchParams }: Props) {
  const session = await requireSession()
  const { callbackUrl } = await searchParams
  const u = session.user as { name: string; email: string; role?: string; mustChangePassword?: boolean }

  return (
    <ChangePasswordForm
      forced={Boolean(u.mustChangePassword)}
      name={u.name}
      email={u.email}
      callbackUrl={callbackUrl ?? ''}
      backHref={getDefaultPathForRole(u.role)}
    />
  )
}
