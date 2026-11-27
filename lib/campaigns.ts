import { desc, eq, notInArray, sql } from 'drizzle-orm'
import { alias } from 'drizzle-orm/pg-core'
import { db } from '@/lib/db'
import { campaigns, customers, leads, user } from '@/lib/db/schema'
import {
  CAMPAIGN_SEGMENT_LABELS,
  customerSegmentMatchesTarget,
  type CampaignChannel,
  type CampaignRow,
  type CampaignSegment,
  type CampaignStatus,
  type OutreachContact,
} from '@/lib/campaign-types'
import type { CustomerSegment } from '@/lib/customer-types'

const creator = alias(user, 'campaign_creator')

const campaignSelect = {
  id: campaigns.id,
  name: campaigns.name,
  segment: campaigns.segment,
  channel: campaigns.channel,
  status: campaigns.status,
  subject: campaigns.subject,
  messageTemplate: campaigns.messageTemplate,
  startsAt: campaigns.startsAt,
  endsAt: campaigns.endsAt,
  notes: campaigns.notes,
  createdBy: campaigns.createdBy,
  createdByName: creator.name,
  createdAt: campaigns.createdAt,
  updatedAt: campaigns.updatedAt,
}

type CampaignSelectRow = {
  id: number
  name: string
  segment: string
  channel: string
  status: string
  subject: string | null
  messageTemplate: string
  startsAt: Date | null
  endsAt: Date | null
  notes: string | null
  createdBy: string
  createdByName: string | null
  createdAt: Date
  updatedAt: Date
}

function mapCampaign(row: CampaignSelectRow): CampaignRow {
  return {
    ...row,
    status: row.status as CampaignStatus,
    segment: row.segment as CampaignSegment,
    channel: row.channel as CampaignChannel,
  }
}

export async function getAllCampaigns(): Promise<CampaignRow[]> {
  const rows = await db
    .select(campaignSelect)
    .from(campaigns)
    .leftJoin(creator, eq(campaigns.createdBy, creator.id))
    .orderBy(desc(campaigns.updatedAt))

  return rows.map((r) => mapCampaign(r as CampaignSelectRow))
}

export async function getCampaignById(id: number): Promise<CampaignRow | null> {
  const rows = await db
    .select(campaignSelect)
    .from(campaigns)
    .leftJoin(creator, eq(campaigns.createdBy, creator.id))
    .where(eq(campaigns.id, id))
    .limit(1)

  const row = rows[0]
  if (!row) return null
  return mapCampaign(row as CampaignSelectRow)
}

const openLeadStatuses = notInArray(leads.status, ['won', 'lost'])

export async function getCampaignAudience(segment: CampaignSegment): Promise<OutreachContact[]> {
  const customerRows = await db
    .select({
      id: customers.id,
      name: customers.name,
      phone: customers.phone,
      email: customers.email,
      segment: customers.segment,
    })
    .from(customers)
    .orderBy(customers.name)

  const filteredCustomers = customerRows.filter((c) =>
    segment === 'all' || customerSegmentMatchesTarget(c.segment as CustomerSegment, segment),
  )

  const leadRows = await db
    .select({
      id: leads.id,
      name: leads.name,
      phone: leads.phone,
      email: leads.email,
      buyerSegment: leads.buyerSegment,
    })
    .from(leads)
    .where(openLeadStatuses)
    .orderBy(desc(leads.createdAt))

  const customerContacts: OutreachContact[] = filteredCustomers.map((c) => ({
    kind: 'customer',
    id: c.id,
    name: c.name,
    phone: c.phone,
    email: c.email,
    segmentLabel: CAMPAIGN_SEGMENT_LABELS[c.segment as CampaignSegment] ?? c.segment,
  }))

  const leadContacts: OutreachContact[] = leadRows
    .filter((l) => {
      if (segment === 'all') return true
      const bs = l.buyerSegment ?? 'other'
      return bs === segment || (segment === 'wholesale' && bs === 'wholesale')
    })
    .map((l) => ({
      kind: 'lead',
      id: l.id,
      name: l.name,
      phone: l.phone,
      email: l.email,
      segmentLabel: l.buyerSegment
        ? (CAMPAIGN_SEGMENT_LABELS[l.buyerSegment as CampaignSegment] ?? l.buyerSegment)
        : 'Lead',
    }))

  return [...customerContacts, ...leadContacts]
}

export async function getCampaignStats() {
  const [row] = await db
    .select({
      total: sql<number>`count(*)::int`,
      active: sql<number>`count(*) filter (where ${campaigns.status} = 'active')::int`,
    })
    .from(campaigns)
  return row ?? { total: 0, active: 0 }
}