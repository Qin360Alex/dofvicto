'use server'

import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { leads } from '@/lib/db/schema'
import { sendNewLeadNotification, sendQuoteConfirmationToCustomer } from '@/lib/email'
import { buyerSegmentOptions } from '@/lib/site-contact'
import { quoteSegmentToCampaignSegment } from '@/lib/campaign-types'

export type QuoteState = {
  success: boolean
  message: string
  redirectTo?: string
}

export async function submitQuote(_prev: QuoteState, formData: FormData): Promise<QuoteState> {
  const name = String(formData.get('name') ?? '').trim()
  const phone = String(formData.get('phone') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim()
  const product = String(formData.get('product') ?? '').trim()
  const rawMessage = String(formData.get('message') ?? '').trim()
  const segment = String(formData.get('segment') ?? '').trim()
  const segmentLabel = buyerSegmentOptions.find((o) => o.value === segment)?.label

  if (!name || !phone) {
    return { success: false, message: 'Please provide at least your name and phone number.' }
  }

  if (!segmentLabel) {
    return { success: false, message: 'Please tell us who you are buying for.' }
  }

  const messageParts = [`[${segmentLabel}]`, rawMessage].filter(Boolean)
  const message = messageParts.join(' ')

  try {
    const [lead] = await db
      .insert(leads)
      .values({
        name,
        phone,
        email: email || null,
        productInterest: product || null,
        message: message || null,
        source: 'website',
        status: 'new',
        buyerSegment: quoteSegmentToCampaignSegment(segment),
      })
      .returning({ id: leads.id })

    if (lead) {
      revalidatePath('/dashboard/leads')
      revalidatePath('/dashboard')
      sendNewLeadNotification({
        leadId: lead.id,
        name,
        phone,
        email: email || undefined,
        productInterest: product || undefined,
        message: message || undefined,
      })

      if (email) {
        sendQuoteConfirmationToCustomer({
          to: email,
          name,
          productInterest: product || undefined,
          message: message || undefined,
        })
      }
    }
  } catch {
    return {
      success: false,
      message: 'We could not save your request right now. Please call us or message on WhatsApp.',
    }
  }

  const params = new URLSearchParams({ name })
  if (product) params.set('product', product)
  if (email) params.set('email', email)
  if (segment) params.set('segment', segment)

  return {
    success: true,
    message: `Thanks ${name}! We've received your request and will be in touch shortly.`,
    redirectTo: `/contact/thank-you?${params.toString()}`,
  }
}
