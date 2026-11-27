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
  Landmark,
  BarChart3,
  Send,
} from 'lucide-react'
import type { Role } from '@/lib/roles'
import { STAFF_ROLES } from '@/lib/roles'

export type NavGroup = 'core' | 'catalog' | 'sales' | 'finance' | 'operations' | 'admin'

export const NAV_GROUP_LABELS: Record<NavGroup, string> = {
  core: 'Home',
  catalog: 'Catalog',
  sales: 'Sales & CRM',
  finance: 'Finance',
  operations: 'Supply chain',
  admin: 'Administration',
}

export const NAV_GROUP_ORDER: NavGroup[] = [
  'core',
  'catalog',
  'sales',
  'finance',
  'operations',
  'admin',
]

export type NavItem = {
  label: string
  href: string
  icon: LucideIcon
  roles: readonly Role[]
  group: NavGroup
  badge?: string
}

export const DASHBOARD_NAV: NavItem[] = [
  {
    label: 'Overview',
    href: '/dashboard',
    icon: LayoutDashboard,
    roles: STAFF_ROLES,
    group: 'core',
  },
  {
    label: 'Products',
    href: '/dashboard/products',
    icon: Package,
    roles: ['super_admin', 'inventory', 'sales'],
    group: 'catalog',
  },
  {
    label: 'Inventory',
    href: '/dashboard/inventory',
    icon: Warehouse,
    roles: ['super_admin', 'inventory'],
    group: 'catalog',
  },
  {
    label: 'Leads',
    href: '/dashboard/leads',
    icon: Megaphone,
    roles: ['super_admin', 'sales'],
    group: 'sales',
  },
  {
    label: 'Campaigns',
    href: '/dashboard/campaigns',
    icon: Send,
    roles: ['super_admin', 'sales'],
    group: 'sales',
  },
  {
    label: 'Customers',
    href: '/dashboard/customers',
    icon: Users,
    roles: ['super_admin', 'sales'],
    group: 'sales',
  },
  {
    label: 'Quotations',
    href: '/dashboard/quotations',
    icon: FileText,
    roles: ['super_admin', 'sales'],
    group: 'sales',
  },
  {
    label: 'Orders',
    href: '/dashboard/orders',
    icon: ShoppingCart,
    roles: ['super_admin', 'sales', 'delivery'],
    group: 'sales',
  },
  {
    label: 'Invoices',
    href: '/dashboard/invoices',
    icon: Receipt,
    roles: ['super_admin', 'sales'],
    group: 'sales',
  },
  {
    label: 'Books',
    href: '/dashboard/books',
    icon: Landmark,
    roles: ['super_admin', 'sales', 'procurement', 'inventory'],
    group: 'finance',
  },
  {
    label: 'Reports',
    href: '/dashboard/reports',
    icon: BarChart3,
    roles: ['super_admin', 'sales', 'inventory', 'procurement'],
    group: 'finance',
  },
  {
    label: 'Procurement',
    href: '/dashboard/procurement',
    icon: ClipboardList,
    roles: ['super_admin', 'procurement'],
    group: 'operations',
  },
  {
    label: 'Deliveries',
    href: '/dashboard/deliveries',
    icon: Truck,
    roles: ['super_admin', 'delivery'],
    group: 'operations',
  },
  {
    label: 'Team',
    href: '/dashboard/users',
    icon: UserCog,
    roles: ['super_admin'],
    group: 'admin',
  },
  {
    label: 'Website',
    href: '/dashboard/website',
    icon: Globe,
    roles: ['super_admin'],
    group: 'admin',
  },
]

export function getNavForRole(role: Role): NavItem[] {
  return DASHBOARD_NAV.filter((item) => item.roles.includes(role))
}

export function getNavGroupsForRole(role: Role): { group: NavGroup; items: NavItem[] }[] {
  const items = getNavForRole(role)
  return NAV_GROUP_ORDER.map((group) => ({
    group,
    items: items.filter((i) => i.group === group),
  })).filter((g) => g.items.length > 0)
}

export function roleHasAccess(role: Role, allowed: readonly Role[]): boolean {
  if (role === 'super_admin') return true
  return allowed.includes(role)
}