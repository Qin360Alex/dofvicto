'use server'

import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { leads } from '@/lib/db/schema'
import { sendNewLeadNotification } from '@/lib/email'
import { getCatalogProducts } from '@/lib/products'
import { quoteSegmentToCampaignSegment } from '@/lib/campaign-types'
import {
  BASKET_LIMITS,
  buildOrderMessage,
  buyerTypeLabel,
  clampQty,
  isBasketBuyerType,
  isValidPhone,
} from '@/lib/basket'

export type BasketOrderInput = {
  name: string
  phone: string
  buyerType: string
  area?: string
  notes?: string
  items: { slug: string; qty: number }[]
  /** Honeypot — real visitors never fill this. */
  website?: string
}

export type BasketOrderResult = { success: true; leadId: number | null } | { success: false; message: string }

export async function submitBasketOrder(input: BasketOrderInput): Promise<BasketOrderResult> {
  // Bots fill every field; pretend success so they move on.
  if (input.website?.trim()) return { success: true, leadId: null }

  const name = String(input.name ?? '').trim().slice(0, BASKET_LIMITS.nameMax)
  const phone = String(input.phone ?? '').trim().slice(0, BASKET_LIMITS.phoneMax)
  const buyerType = String(input.buyerType ?? '').trim()
  const area = String(input.area ?? '').trim().slice(0, BASKET_LIMITS.areaMax)
  const notes = String(input.notes ?? '').trim().slice(0, BASKET_LIMITS.notesMax)

  if (!name) return { success: false, message: 'Please add your name.' }
  if (!isValidPhone(phone)) return { success: false, message: 'Please add a valid phone number.' }
  if (!isBasketBuyerType(buyerType)) return { success: false, message: 'Please choose who you are buying for.' }

  const rawItems = Array.isArray(input.items) ? input.items.slice(0, BASKET_LIMITS.maxLines) : []
  if (rawItems.length === 0) return { success: false, message: 'Your basket is empty.' }

  // Resolve names/units from the catalog — never trust client-supplied product text.
  const catalog = await getCatalogProducts()
  const bySlug = new Map(catalog.map((p) => [p.slug, p]))
  const merged = new Map<string, number>()
  for (const raw of rawItems) {
    const slug = String(raw?.slug ?? '')
    if (!bySlug.has(slug)) continue
    merged.set(slug, clampQty((merged.get(slug) ?? 0) + Number(raw?.qty)))
  }

  const items = Array.from(merged.entries()).map(([slug, qty]) => {
    const product = bySlug.get(slug)!
    return { name: product.name, unit: product.unit, qty }
  })

  if (items.length === 0) {
    return { success: false, message: 'Those items are no longer in our catalog. Please refresh and try again.' }
  }

  const productInterest = items.map((i) => i.name).join(', ').slice(0, 500)
  const message = `[${buyerTypeLabel(buyerType)}] Basket order\n${buildOrderMessage({ items, area, notes })}`

  try {
    const [lead] = await db
      .insert(leads)
      .values({
        name,
        phone,
        email: null,
        productInterest,
        message,
        source: 'website',
        status: 'new',
        buyerSegment: quoteSegmentToCampaignSegment(buyerType),
      })
      .returning({ id: leads.id })

    if (lead) {
      revalidatePath('/dashboard/leads')
      revalidatePath('/dashboard')
      sendNewLeadNotification({
        leadId: lead.id,
        name,
        phone,
        productInterest,
        message,
      })
    }

    return { success: true, leadId: lead?.id ?? null }
  } catch {
    return {
      success: false,
      message: 'We could not save your order online. Your WhatsApp message still reaches our sales team.',
    }
  }
}
