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
  Tractor,
  ShieldCheck,
  Settings,
  LifeBuoy,
} from 'lucide-react'
import type { Role } from '@/lib/roles'
import { STAFF_ROLES } from '@/lib/roles'

/**
 * Sidebar groups follow the business flow: lead → quote → order → deliver → invoice → collect,
 * with stock and admin alongside. Each group has a muted identity colour (see globals.css --sec-*).
 */
export type NavGroup = 'today' | 'sell' | 'fulfil' | 'money' | 'stock' | 'manage'

export const NAV_GROUP_LABELS: Record<NavGroup, string> = {
  today: 'Today',
  sell: 'Sell',
  fulfil: 'Fulfil',
  money: 'Money',
  stock: 'Stock',
  manage: 'Manage',
}

export const NAV_GROUP_ORDER: NavGroup[] = ['today', 'sell', 'fulfil', 'money', 'stock', 'manage']

export type NavItem = {
  label: string
  /** Shorter label for the mobile tab bar. */
  shortLabel?: string
  href: string
  icon: LucideIcon
  roles: readonly Role[]
  group: NavGroup
  badge?: string
}

export const DASHBOARD_NAV: NavItem[] = [
  { label: 'Overview', shortLabel: 'Today', href: '/dashboard', icon: LayoutDashboard, roles: STAFF_ROLES, group: 'today' },

  { label: 'Leads', href: '/dashboard/leads', icon: Megaphone, roles: ['super_admin', 'sales'], group: 'sell' },
  { label: 'Customers', href: '/dashboard/customers', icon: Users, roles: ['super_admin', 'sales'], group: 'sell' },
  { label: 'Quotations', shortLabel: 'Quotes', href: '/dashboard/quotations', icon: FileText, roles: ['super_admin', 'sales'], group: 'sell' },
  { label: 'Campaigns', href: '/dashboard/campaigns', icon: Send, roles: ['super_admin', 'sales'], group: 'sell' },

  { label: 'Orders', href: '/dashboard/orders', icon: ShoppingCart, roles: ['super_admin', 'sales', 'delivery'], group: 'fulfil' },
  { label: 'Deliveries', href: '/dashboard/deliveries', icon: Truck, roles: ['super_admin', 'sales', 'delivery'], group: 'fulfil' },

  { label: 'Invoices', href: '/dashboard/invoices', icon: Receipt, roles: ['super_admin', 'sales'], group: 'money' },
  { label: 'eTIMS & sending', shortLabel: 'eTIMS', href: '/dashboard/etims', icon: ShieldCheck, roles: ['super_admin', 'sales'], group: 'money' },
  { label: 'Books', href: '/dashboard/books', icon: Landmark, roles: ['super_admin', 'sales', 'procurement', 'inventory'], group: 'money' },

  { label: 'Products', href: '/dashboard/products', icon: Package, roles: ['super_admin', 'inventory', 'sales'], group: 'stock' },
  { label: 'Inventory', shortLabel: 'Stock', href: '/dashboard/inventory', icon: Warehouse, roles: ['super_admin', 'inventory'], group: 'stock' },
  { label: 'Purchase orders', shortLabel: 'POs', href: '/dashboard/procurement', icon: ClipboardList, roles: ['super_admin', 'procurement'], group: 'stock' },
  { label: 'Suppliers', href: '/dashboard/procurement/suppliers', icon: Tractor, roles: ['super_admin', 'procurement'], group: 'stock' },

  { label: 'Ops reports', shortLabel: 'Reports', href: '/dashboard/reports', icon: BarChart3, roles: ['super_admin', 'sales', 'inventory', 'procurement'], group: 'manage' },
  { label: 'Team', href: '/dashboard/users', icon: UserCog, roles: ['super_admin'], group: 'manage' },
  { label: 'Website', href: '/dashboard/website', icon: Globe, roles: ['super_admin'], group: 'manage' },
  { label: 'Settings', href: '/dashboard/settings', icon: Settings, roles: ['super_admin'], group: 'manage' },
  { label: 'Help & guides', shortLabel: 'Help', href: '/dashboard/help', icon: LifeBuoy, roles: STAFF_ROLES, group: 'manage' },
]

/** Four most-used destinations per role for the mobile bottom bar (a fifth "More" opens the sidebar). */
const MOBILE_TABS: Record<(typeof STAFF_ROLES)[number], string[]> = {
  super_admin: ['/dashboard', '/dashboard/orders', '/dashboard/deliveries', '/dashboard/books'],
  sales: ['/dashboard', '/dashboard/leads', '/dashboard/orders', '/dashboard/invoices'],
  inventory: ['/dashboard', '/dashboard/inventory', '/dashboard/products', '/dashboard/books'],
  procurement: ['/dashboard', '/dashboard/procurement', '/dashboard/procurement/suppliers', '/dashboard/books'],
  delivery: ['/dashboard', '/dashboard/deliveries', '/dashboard/orders'],
}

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

export function getMobileTabsForRole(role: Role): NavItem[] {
  if (role === 'customer') return []
  const hrefs = MOBILE_TABS[role] ?? ['/dashboard']
  return hrefs
    .map((href) => DASHBOARD_NAV.find((i) => i.href === href))
    .filter((i): i is NavItem => Boolean(i && i.roles.includes(role)))
}

/** The most specific nav item matching a pathname (so /procurement/suppliers beats /procurement). */
export function findNavItem(pathname: string): NavItem | undefined {
  let best: NavItem | undefined
  for (const item of DASHBOARD_NAV) {
    const match =
      item.href === '/dashboard'
        ? pathname === '/dashboard'
        : pathname === item.href || pathname.startsWith(`${item.href}/`)
    if (match && (!best || item.href.length > best.href.length)) best = item
  }
  return best
}

export function isNavItemActive(item: NavItem, pathname: string): boolean {
  return findNavItem(pathname)?.href === item.href
}

export function getSectionForPath(pathname: string): NavGroup {
  return findNavItem(pathname)?.group ?? 'today'
}

export function roleHasAccess(role: Role, allowed: readonly Role[]): boolean {
  if (role === 'super_admin') return true
  return allowed.includes(role)
}
