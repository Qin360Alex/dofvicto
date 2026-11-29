/** Titles for the sticky dashboard header (from pathname). */

export type DashboardPageMeta = {
  title: string
  subtitle?: string
}

const EXACT: Record<string, DashboardPageMeta> = {
  '/dashboard': { title: 'Overview', subtitle: 'Today at a glance' },
  '/dashboard/products': { title: 'Products', subtitle: 'Catalog & pricing' },
  '/dashboard/products/new': { title: 'New product' },
  '/dashboard/inventory': { title: 'Inventory', subtitle: 'Stock & movements' },
  '/dashboard/leads': { title: 'Leads', subtitle: 'Sales pipeline' },
  '/dashboard/campaigns': { title: 'Campaigns', subtitle: 'Segmented outreach' },
  '/dashboard/campaigns/new': { title: 'New campaign' },
  '/dashboard/customers': { title: 'Customers', subtitle: 'Buyer accounts' },
  '/dashboard/customers/new': { title: 'New customer' },
  '/dashboard/quotations': { title: 'Quotations' },
  '/dashboard/quotations/new': { title: 'New quotation' },
  '/dashboard/orders': { title: 'Orders', subtitle: 'Fulfillment workflow' },
  '/dashboard/orders/new': { title: 'New order' },
  '/dashboard/invoices': { title: 'Invoices', subtitle: 'Pay on delivery' },
  '/dashboard/invoices/consolidate': { title: 'Consolidated invoice', subtitle: 'Multiple orders · one LPO' },
  '/dashboard/books': { title: 'Books', subtitle: 'Finance · Nairobi' },
  '/dashboard/books/expenses': { title: 'Expenses' },
  '/dashboard/books/expenses/new': { title: 'Log expense' },
  '/dashboard/books/payments': { title: 'Payments' },
  '/dashboard/books/payments/new': { title: 'Record payment' },
  '/dashboard/books/ar': { title: 'Receivable' },
  '/dashboard/books/ap': { title: 'Payable' },
  '/dashboard/books/reports': { title: 'Books reports' },
  '/dashboard/procurement': { title: 'Procurement', subtitle: 'Purchase orders' },
  '/dashboard/procurement/new': { title: 'New purchase order' },
  '/dashboard/procurement/suppliers': { title: 'Suppliers' },
  '/dashboard/procurement/suppliers/new': { title: 'New supplier' },
  '/dashboard/deliveries': { title: 'Deliveries', subtitle: 'Drivers & POD' },
  '/dashboard/reports': { title: 'Reports', subtitle: 'Operations KPIs' },
  '/dashboard/users': { title: 'Team', subtitle: 'Roles & access' },
  '/dashboard/website': { title: 'Website', subtitle: 'Marketing media' },
}

const PREFIX: { prefix: string; meta: DashboardPageMeta }[] = [
  { prefix: '/dashboard/products/', meta: { title: 'Edit product' } },
  { prefix: '/dashboard/leads/', meta: { title: 'Lead detail' } },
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
  if (EXACT[pathname]) return EXACT[pathname]
  for (const { prefix, meta } of PREFIX) {
    if (pathname.startsWith(prefix)) return meta
  }
  return { title: 'Operations', subtitle: 'DOFVICTO dashboard' }
}