/** Shared marketing navigation labels — buyers vs staff wording. */

export const buyerSignIn = {
  href: '/login?callbackUrl=/portal',
  label: 'Sign in',
  title: 'Sign in to track orders, invoices, and your buyer account',
  mobileHint: 'Orders & invoices',
} as const

export const footerSignIn = {
  buyer: { href: buyerSignIn.href, label: 'Buyer sign-in' },
  staff: { href: '/login', label: 'Team sign-in' },
} as const

export const whatsappChip = {
  label: 'Chat on WhatsApp',
  shortLabel: 'WhatsApp',
  ariaLabel: 'Open WhatsApp to message DOFVICTO',
} as const