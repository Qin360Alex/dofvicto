'use server'

import { revalidatePath } from 'next/cache'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { campaigns } from '@/lib/db/schema'
import { requireRole } from '@/lib/rbac'
import {
  CAMPAIGN_CHANNELS,
  CAMPAIGN_SEGMENTS,
  CAMPAIGN_STATUSES,
  type CampaignChannel,
  type CampaignSegment,
  type CampaignStatus,
} from '@/lib/campaign-types'

export type CampaignActionState = { success: boolean; message: string; campaignId?: number }

function parseDate(raw: string): Date | null {
  const v = raw.trim()
  if (!v) return null
  const d = new Date(v)
  return Number.isNaN(d.getTime()) ? null : d
}

export async function saveCampaign(
  _prev: CampaignActionState,
  formData: FormData,
): Promise<CampaignActionState> {
  const session = await requireRole(['super_admin', 'sales'])

  const idRaw = String(formData.get('id') ?? '').trim()
  const id = idRaw ? Number(idRaw) : null

  const name = String(formData.get('name') ?? '').trim()
  const segment = String(formData.get('segment') ?? 'all') as CampaignSegment
  const channel = String(formData.get('channel') ?? 'whatsapp') as CampaignChannel
  const status = String(formData.get('status') ?? 'draft') as CampaignStatus
  const subject = String(formData.get('subject') ?? '').trim() || null
  const messageTemplate = String(formData.get('messageTemplate') ?? '').trim()
  const notes = String(formData.get('notes') ?? '').trim() || null
  const startsAt = parseDate(String(formData.get('startsAt') ?? ''))
  const endsAt = parseDate(String(formData.get('endsAt') ?? ''))

  if (!name) return { success: false, message: 'Campaign name is required.' }
  if (!messageTemplate) return { success: false, message: 'Message template is required.' }
  if (!(CAMPAIGN_SEGMENTS as readonly string[]).includes(segment)) {
    return { success: false, message: 'Invalid audience segment.' }
  }
  if (!(CAMPAIGN_CHANNELS as readonly string[]).includes(channel)) {
    return { success: false, message: 'Invalid channel.' }
  }
  if (!(CAMPAIGN_STATUSES as readonly string[]).includes(status)) {
    return { success: false, message: 'Invalid status.' }
  }
  if (channel === 'email' && !subject) {
    return { success: false, message: 'Email campaigns need a subject line.' }
  }

  const now = new Date()

  if (id && Number.isFinite(id)) {
    const [existing] = await db.select().from(campaigns).where(eq(campaigns.id, id)).limit(1)
    if (!existing) return { success: false, message: 'Campaign not found.' }

    await db
      .update(campaigns)
      .set({
        name,
        segment,
        channel,
        status,
        subject,
        messageTemplate,
        notes,
        startsAt,
        endsAt,
        updatedAt: now,
      })
      .where(eq(campaigns.id, id))

    revalidatePath('/dashboard/campaigns')
    revalidatePath(`/dashboard/campaigns/${id}`)

    return { success: true, message: 'Campaign updated.', campaignId: id }
  }

  const [row] = await db
    .insert(campaigns)
    .values({
      name,
      segment,
      channel,
      status,
      subject,
      messageTemplate,
      notes,
      startsAt,
      endsAt,
      createdBy: session.user.id,
    })
    .returning({ id: campaigns.id })

  revalidatePath('/dashboard/campaigns')

  return {
    success: true,
    message: 'Campaign created.',
    campaignId: row?.id,
  }
}