/**
 * Central site / business constants — single source for contact details.
 * Import from here instead of hardcoding emails or phone numbers in UI.
 */
import { contact } from '@/lib/produce'

export const site = {
  name: 'DOFVICTO',
  tagline: 'Fresh produce · Kenya & export',
  contact,
} as const

export function contactEmail(): string {
  return (
    process.env.SALES_NOTIFICATION_EMAIL?.trim() ||
    process.env.GMAIL_USER?.trim() ||
    contact.email
  )
}
