import { getAuthBaseUrl } from '@/lib/auth-config'
import { site } from '@/lib/site'

export const BRAND = {
  name: 'DOFVICTO',
  tagline: 'Fresh produce · Kenya & export',
  primary: '#1e4d3a',
  accent: '#6bbf44',
  muted: '#5c6b63',
  background: '#f4f7f4',
  card: '#ffffff',
} as const

export function getAppUrl(): string {
  return getAuthBaseUrl()
}

export function getSalesNotificationEmail(): string {
  return (
    process.env.SALES_NOTIFICATION_EMAIL?.trim() ||
    process.env.GMAIL_USER?.trim() ||
    site.contact.email
  )
}

export function getInventoryNotificationEmail(): string {
  return (
    process.env.INVENTORY_NOTIFICATION_EMAIL?.trim() ||
    getSalesNotificationEmail()
  )
}

export function getFromAddress(): { name: string; email: string } {
  const name = process.env.EMAIL_FROM_NAME?.trim() || BRAND.name
  const email =
    process.env.EMAIL_FROM_ADDRESS?.trim() ||
    process.env.GMAIL_USER?.trim() ||
    site.contact.email
  return { name, email }
}

export function isGmailConfigured(): boolean {
  return Boolean(process.env.GMAIL_USER?.trim() && process.env.GMAIL_APP_PASSWORD?.trim())
}

export function isMailjetConfigured(): boolean {
  return Boolean(
    process.env.MJ_APIKEY_PUBLIC?.trim() && process.env.MJ_APIKEY_PRIVATE?.trim(),
  )
}

export function isEmailConfigured(): boolean {
  return isGmailConfigured() || isMailjetConfigured()
}
