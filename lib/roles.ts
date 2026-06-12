export const ROLES = [
  'super_admin',
  'inventory',
  'procurement',
  'sales',
  'delivery',
  'customer',
] as const

export type Role = (typeof ROLES)[number]

export const STAFF_ROLES = [
  'super_admin',
  'inventory',
  'procurement',
  'sales',
  'delivery',
] as const satisfies readonly Role[]

export type StaffRole = (typeof STAFF_ROLES)[number]

export const ROLE_LABELS: Record<Role, string> = {
  super_admin: 'Super Admin',
  inventory: 'Inventory Officer',
  procurement: 'Procurement Officer',
  sales: 'Sales Officer',
  delivery: 'Delivery Officer',
  customer: 'Customer',
}

export const ROLE_DESCRIPTIONS: Record<StaffRole, string> = {
  super_admin: 'Full access — users, reports, approvals',
  inventory: 'Stock levels, movements, expiry tracking',
  procurement: 'Suppliers, purchase orders, receiving',
  sales: 'Leads, customers, quotes & orders',
  delivery: 'Assigned deliveries & proof of delivery',
}

export function isRole(value: string): value is Role {
  return (ROLES as readonly string[]).includes(value)
}

export function isStaffRole(role: Role): role is StaffRole {
  return (STAFF_ROLES as readonly string[]).includes(role)
}
