import { redirect } from 'next/navigation'
import type { Role, StaffRole } from '@/lib/roles'
import { isRole, isStaffRole } from '@/lib/roles'
import { roleHasAccess } from '@/lib/dashboard-nav'
import { getServerSession } from '@/lib/session'

export { roleHasAccess, getNavForRole, DASHBOARD_NAV } from '@/lib/dashboard-nav'
export type { NavItem } from '@/lib/dashboard-nav'

export async function requireSession() {
  const session = await getServerSession()
  if (!session) redirect('/login')
  return session
}

export async function requireStaffSession() {
  const session = await requireSession()
  const roleRaw = (session.user as { role?: string }).role

  if (!roleRaw || !isRole(roleRaw) || !isStaffRole(roleRaw)) {
    redirect('/login?error=staff_only')
  }

  if ((session.user as { mustChangePassword?: boolean }).mustChangePassword) {
    redirect('/change-password')
  }

  const role = roleRaw

  return { ...session, role }
}

export async function requireRole(allowed: readonly Role[]) {
  if (allowed.length === 1 && allowed[0] === 'customer') {
    return requireCustomerSession()
  }

  const session = await requireStaffSession()

  if (!roleHasAccess(session.role, allowed)) {
    redirect('/dashboard?error=forbidden')
  }

  return session
}

export async function requireCustomerSession() {
  const session = await requireSession()
  const role = (session.user as { role?: string }).role

  if (role !== 'customer') {
    redirect('/login?callbackUrl=/portal&error=customer_only')
  }

  return { ...session, role: 'customer' as const }
}

export function getRoleGreeting(role: StaffRole): string {
  switch (role) {
    case 'super_admin':
      return 'Full operations overview'
    case 'inventory':
      return 'Stock health & movement control'
    case 'procurement':
      return 'Supplier & purchase workflows'
    case 'sales':
      return 'Leads, customers & revenue'
    case 'delivery':
      return 'Your delivery assignments'
    default:
      return 'Welcome back'
  }
}
