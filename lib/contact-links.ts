import { contact } from '@/lib/produce'

/** Default greeting when opening WhatsApp from the site. */
export const WHATSAPP_GREETING =
  "Hello DOFVICTO, I'd like to enquire about fresh produce."

export function normalizeTel(phone: string): string {
  return phone.replace(/\s/g, '')
}

export function telHref(phone: string): string {
  return `tel:${normalizeTel(phone)}`
}

export function whatsappHref(message: string = WHATSAPP_GREETING): string {
  const base = `https://wa.me/${contact.whatsappPrimary}`
  const text = message.trim()
  if (!text) return base
  return `${base}?text=${encodeURIComponent(text)}`
}

export function hasSecondaryPhone(): boolean {
  return Boolean(contact.phoneSecondary?.trim())
}
