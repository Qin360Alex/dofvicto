/** Titles for the sticky dashboard header (from pathname). The header owns the page <h1>. */

import { getSectionForPath, NAV_GROUP_LABELS, type NavGroup } from '@/lib/dashboard-nav'

export type DashboardPageMeta = {
  title: string
  subtitle?: string
  section: NavGroup
  sectionLabel: string
}

type MetaCopy = { title: string; subtitle?: string }

const EXACT: Record<string, MetaCopy> = {
  '/dashboard': { title: 'Overview', subtitle: 'Today at a glance' },
  '/dashboard/products': { title: 'Products', subtitle: 'Catalog & pricing' },
  '/dashboard/products/new': { title: 'New product' },
  '/dashboard/products/prices': { title: 'Price list', subtitle: 'Edit all prices' },
  '/dashboard/inventory': { title: 'Inventory', subtitle: 'Stock & movements' },
  '/dashboard/leads': { title: 'Leads', subtitle: 'Sales pipeline' },
  '/dashboard/campaigns': { title: 'Campaigns', subtitle: 'Segmented outreach' },
  '/dashboard/campaigns/new': { title: 'New campaign' },
  '/dashboard/customers': { title: 'Customers', subtitle: 'Buyer accounts' },
  '/dashboard/customers/new': { title: 'New customer' },
  '/dashboard/quotations': { title: 'Quotations', subtitle: 'Quotes to buyers' },
  '/dashboard/quotations/new': { title: 'New quotation' },
  '/dashboard/orders': { title: 'Orders', subtitle: 'Fulfilment workflow' },
  '/dashboard/orders/new': { title: 'New order' },
  '/dashboard/invoices': { title: 'Invoices', subtitle: 'Pay on delivery' },
  '/dashboard/invoices/consolidate': { title: 'Consolidated invoice', subtitle: 'Several orders · one LPO' },
  '/dashboard/books': { title: 'Books', subtitle: 'Finance · Nairobi' },
  '/dashboard/books/expenses': { title: 'Expenses', subtitle: 'Books' },
  '/dashboard/books/expenses/new': { title: 'Log expense', subtitle: 'Books' },
  '/dashboard/books/payments': { title: 'Payments', subtitle: 'Books' },
  '/dashboard/books/payments/new': { title: 'Record payment', subtitle: 'Books' },
  '/dashboard/books/ar': { title: 'Receivable', subtitle: 'Owed to us' },
  '/dashboard/books/ap': { title: 'Payable', subtitle: 'Owed to suppliers' },
  '/dashboard/books/reports': { title: 'Books exports', subtitle: 'CSV for your accountant' },
  '/dashboard/procurement': { title: 'Purchase orders', subtitle: 'Buying from farmers' },
  '/dashboard/procurement/new': { title: 'New purchase order' },
  '/dashboard/procurement/suppliers': { title: 'Suppliers', subtitle: 'Farmers & vendors' },
  '/dashboard/procurement/suppliers/new': { title: 'New supplier' },
  '/dashboard/deliveries': { title: 'Deliveries', subtitle: 'Drivers & proof of delivery' },
  '/dashboard/reports': { title: 'Ops reports', subtitle: 'Operations KPIs & exports' },
  '/dashboard/users': { title: 'Team', subtitle: 'Roles & access' },
  '/dashboard/website': { title: 'Website', subtitle: 'Brand media' },
  '/dashboard/etims': { title: 'eTIMS & sending', subtitle: 'Sign · upload · email' },
  '/dashboard/settings': { title: 'Settings', subtitle: 'Business, tax & payments' },
  '/dashboard/settings/email': { title: 'Email', subtitle: 'Delivery & log' },
  '/dashboard/help': { title: 'Help', subtitle: 'Guides for every page' },
}

const PATTERNS: { pattern: RegExp; meta: MetaCopy }[] = [
  { pattern: /^\/dashboard\/customers\/\d+\/billing$/, meta: { title: 'Invoice delivery', subtitle: 'Billing setup' } },
  { pattern: /^\/dashboard\/customers\/\d+\/edit$/, meta: { title: 'Edit customer' } },
  { pattern: /^\/dashboard\/help\/.+/, meta: { title: 'Help', subtitle: 'Guide' } },
]

const PREFIX: { prefix: string; meta: MetaCopy }[] = [
  { prefix: '/dashboard/products/', meta: { title: 'Edit product' } },
  { prefix: '/dashboard/leads/', meta: { title: 'Lead' } },
  { prefix: '/dashboard/campaigns/', meta: { title: 'Campaign' } },
  { prefix: '/dashboard/customers/', meta: { title: 'Customer', subtitle: 'Buyer hub & trail' } },
  { prefix: '/dashboard/quotations/', meta: { title: 'Quotation' } },
  { prefix: '/dashboard/orders/', meta: { title: 'Order' } },
  { prefix: '/dashboard/invoices/', meta: { title: 'Invoice' } },
  { prefix: '/dashboard/deliveries/', meta: { title: 'Delivery run' } },
  { prefix: '/dashboard/procurement/suppliers/', meta: { title: 'Supplier' } },
  { prefix: '/dashboard/procurement/', meta: { title: 'Purchase order' } },
]

export function getDashboardPageMeta(pathname: string): DashboardPageMeta {
  const section = getSectionForPath(pathname)
  const base = { section, sectionLabel: NAV_GROUP_LABELS[section] }

  if (EXACT[pathname]) return { ...EXACT[pathname], ...base }
  for (const { pattern, meta } of PATTERNS) {
    if (pattern.test(pathname)) return { ...meta, ...base }
  }
  for (const { prefix, meta } of PREFIX) {
    if (pathname.startsWith(prefix)) return { ...meta, ...base }
  }
  return { title: 'Operations', subtitle: 'DOFVICTO dashboard', ...base }
}
