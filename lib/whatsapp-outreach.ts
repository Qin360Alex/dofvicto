import { BRAND } from '@/lib/email/config'
import { whatsappHref } from '@/lib/contact-links'

export type MessageVars = {
  name?: string
  product?: string
  company?: string
  campaign?: string
}

export function renderOutreachMessage(template: string, vars: MessageVars): string {
  let out = template
  const map: Record<string, string | undefined> = {
    name: vars.name,
    product: vars.product,
    company: vars.company ?? BRAND.name,
    campaign: vars.campaign,
  }
  for (const [key, value] of Object.entries(map)) {
    const token = new RegExp(`\\{\\{\\s*${key}\\s*\\}\\}`, 'gi')
    out = out.replace(token, value?.trim() || '')
  }
  return out.replace(/\n{3,}/g, '\n\n').trim()
}

export function normalizeWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.startsWith('0')) return `254${digits.slice(1)}`
  if (digits.startsWith('254')) return digits
  if (digits.length === 9) return `254${digits}`
  return digits
}

export function whatsappHrefForPhone(phone: string, message: string): string {
  const normalized = normalizeWhatsAppPhone(phone)
  const base = `https://wa.me/${normalized}`
  const text = message.trim()
  if (!text) return base
  return `${base}?text=${encodeURIComponent(text)}`
}

export function leadFollowUpMessage(payload: {
  name: string
  productInterest?: string | null
  assigneeName?: string | null
}): string {
  const greeting = renderOutreachMessage(
    'Hello {{name}}, this is {{company}} following up on your fresh produce enquiry{{product}}.',
    {
      name: payload.name.split(' ')[0] || payload.name,
      product: payload.productInterest ? ` about ${payload.productInterest}` : '',
    },
  )
  const agent = payload.assigneeName ? ` ${payload.assigneeName} here.` : '.'
  return `${greeting}${agent} How can we help you today?`
}

export function leadWhatsAppHref(lead: {
  phone: string
  name: string
  productInterest?: string | null
  assigneeName?: string | null
}): string {
  return whatsappHrefForPhone(lead.phone, leadFollowUpMessage(lead))
}

/** Staff-initiated chat using site WhatsApp line (customer calls in). */
export function staffWhatsAppOpen(message?: string): string {
  return whatsappHref(message)
}