import { isStaffRole, type Role } from '@/lib/roles'

const STAFF_ROLE_DEFAULTS: Record<Role, string> = {
  super_admin: '/dashboard/books',
  inventory: '/dashboard/inventory',
  procurement: '/dashboard/procurement',
  sales: '/dashboard/leads',
  delivery: '/dashboard/deliveries',
  customer: '/portal',
}

export function getDefaultPathForRole(role: string | undefined | null): string {
  if (!role) return '/login'
  if (role === 'customer') return '/portal'
  if (isStaffRole(role as Role)) return STAFF_ROLE_DEFAULTS[role as Role] ?? '/dashboard'
  return '/dashboard'
}

export function isPathAllowedForRole(role: string | undefined | null, path: string): boolean {
  if (!role || !path.startsWith('/')) return false
  if (role === 'customer') return path === '/portal' || path.startsWith('/portal/')
  if (!isStaffRole(role as Role)) return false
  if (path.startsWith('/portal')) return false
  return path === '/dashboard' || path.startsWith('/dashboard/')
}

export function resolvePostLoginPath(role: string | undefined | null, callbackUrl?: string | null): string {
  const callback = callbackUrl?.trim()
  if (callback && isPathAllowedForRole(role, callback)) return callback
  return getDefaultPathForRole(role)
}