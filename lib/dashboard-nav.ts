import type { LucideIcon } from 'lucide-react'
import {
  LayoutDashboard,
  Package,
  Warehouse,
  Users,
  Truck,
  ShoppingCart,
  UserCog,
  Megaphone,
  ClipboardList,
  FileText,
  Receipt,
  Globe,
} from 'lucide-react'
import type { Role } from '@/lib/roles'
import { STAFF_ROLES } from '@/lib/roles'

export type NavItem = {
  label: string
  href: string
  icon: LucideIcon
  roles: readonly Role[]
  badge?: string
}

export const DASHBOARD_NAV: NavItem[] = [
  {
    label: 'Overview',
    href: '/dashboard',
    icon: LayoutDashboard,
    roles: STAFF_ROLES,
  },
  {
    label: 'Products',
    href: '/dashboard/products',
    icon: Package,
    roles: ['super_admin', 'inventory', 'sales'],
  },
  {
    label: 'Inventory',
    href: '/dashboard/inventory',
    icon: Warehouse,
    roles: ['super_admin', 'inventory'],
  },
  {
    label: 'Leads',
    href: '/dashboard/leads',
    icon: Megaphone,
    roles: ['super_admin', 'sales'],
  },
  {
    label: 'Customers',
    href: '/dashboard/customers',
    icon: Users,
    roles: ['super_admin', 'sales'],
  },
  {
    label: 'Quotations',
    href: '/dashboard/quotations',
    icon: FileText,
    roles: ['super_admin', 'sales'],
  },
  {
    label: 'Orders',
    href: '/dashboard/orders',
    icon: ShoppingCart,
    roles: ['super_admin', 'sales', 'delivery'],
  },
  {
    label: 'Invoices',
    href: '/dashboard/invoices',
    icon: Receipt,
    roles: ['super_admin', 'sales'],
  },
  {
    label: 'Procurement',
    href: '/dashboard/procurement',
    icon: ClipboardList,
    roles: ['super_admin', 'procurement'],
  },
  {
    label: 'Deliveries',
    href: '/dashboard/deliveries',
    icon: Truck,
    roles: ['super_admin', 'delivery'],
    badge: 'Soon',
  },
  {
    label: 'Team',
    href: '/dashboard/users',
    icon: UserCog,
    roles: ['super_admin'],
  },
  {
    label: 'Website',
    href: '/dashboard/website',
    icon: Globe,
    roles: ['super_admin'],
  },
]

export function getNavForRole(role: Role): NavItem[] {
  return DASHBOARD_NAV.filter((item) => item.roles.includes(role))
}

export function roleHasAccess(role: Role, allowed: readonly Role[]): boolean {
  if (role === 'super_admin') return true
  return allowed.includes(role)
}
