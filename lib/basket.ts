/**
 * Public "Ask & order" basket — shared by the client basket UI and the server action.
 * No prices or payments: the basket is a list that sales confirms on WhatsApp.
 */

export type BasketItem = {
  slug: string
  name: string
  unit: string
  qty: number
  imageUrl: string | null
}

export type BasketBuyerType = 'wholesale' | 'retail' | 'export'

/** Buyer types shown in the basket. Values map onto the existing lead `buyerSegment`. */
export const basketBuyerTypes: { value: BasketBuyerType; label: string; hint: string }[] = [
  { value: 'wholesale', label: 'Supermarket / business', hint: 'Supermarkets, hotels, restaurants' },
  { value: 'retail', label: 'Home / small shop', hint: 'Households & kiosks' },
  { value: 'export', label: 'Export', hint: 'International buyers' },
]

export const DEFAULT_BUYER_TYPE: BasketBuyerType = 'wholesale'

export const BASKET_LIMITS = {
  maxLines: 40,
  minQty: 1,
  maxQty: 100_000,
  nameMax: 120,
  phoneMax: 30,
  areaMax: 160,
  notesMax: 1000,
} as const

export function clampQty(value: number): number {
  if (!Number.isFinite(value)) return BASKET_LIMITS.minQty
  const rounded = Math.round(value)
  return Math.min(BASKET_LIMITS.maxQty, Math.max(BASKET_LIMITS.minQty, rounded))
}

export function buyerTypeLabel(value: string): string {
  return basketBuyerTypes.find((t) => t.value === value)?.label ?? 'Buyer'
}

export function isBasketBuyerType(value: string): value is BasketBuyerType {
  return basketBuyerTypes.some((t) => t.value === value)
}

/** Kenyan and international numbers: 7–15 digits, optional leading +, spaces/dashes allowed. */
export function isValidPhone(phone: string): boolean {
  const trimmed = phone.trim()
  if (!/^\+?[\d\s\-()]+$/.test(trimmed)) return false
  const digits = trimmed.replace(/\D/g, '')
  return digits.length >= 7 && digits.length <= 15
}

export function formatQty(qty: number, unit: string): string {
  return `${qty} ${unit}`
}

type OrderMessageInput = {
  items: Pick<BasketItem, 'name' | 'qty' | 'unit'>[]
  name?: string
  buyerType?: string
  area?: string
  notes?: string
}

/** The text pre-filled into WhatsApp and stored on the CRM lead. */
export function buildOrderMessage({ items, name, buyerType, area, notes }: OrderMessageInput): string {
  const lines = ['Hello DOFVICTO, I would like to order:', '']
  for (const item of items) {
    lines.push(`• ${item.name} — ${formatQty(item.qty, item.unit)}`)
  }
  lines.push('')
  if (name?.trim()) lines.push(`Name: ${name.trim()}`)
  if (buyerType && isBasketBuyerType(buyerType)) lines.push(`Buying for: ${buyerTypeLabel(buyerType)}`)
  if (area?.trim()) lines.push(`Delivery to: ${area.trim()}`)
  if (notes?.trim()) lines.push(`Notes: ${notes.trim()}`)
  lines.push('Please confirm price and delivery. Thank you!')
  return lines.join('\n')
}
