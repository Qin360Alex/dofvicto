import type { Role } from '@/lib/roles'
import type { TrailKind } from '@/lib/ops-trace'

/**
 * Which roles can open each record type's detail page. Mirrors the requireRole() guards in
 * app/dashboard/** so we never render a link that would bounce the user to ?error=forbidden.
 */
const TRAIL_ACCESS: Record<TrailKind, readonly Role[]> = {
  lead: ['super_admin', 'sales'],
  customer: ['super_admin', 'sales'],
  quotation: ['super_admin', 'sales'],
  order: ['super_admin', 'sales', 'delivery', 'inventory'],
  delivery: ['super_admin', 'sales', 'delivery'],
  invoice: ['super_admin', 'sales'],
  payment: ['super_admin', 'sales'],
  product: ['super_admin', 'inventory'],
}

export function canOpenTrail(kind: TrailKind, role: Role): boolean {
  return TRAIL_ACCESS[kind].includes(role)
}

export const ORDER_DETAIL_ROLES = TRAIL_ACCESS.order
