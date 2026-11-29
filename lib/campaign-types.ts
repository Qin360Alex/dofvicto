import type { StatusTone } from '@/lib/status-tone'
import { CUSTOMER_SEGMENT_LABELS, type CustomerSegment } from '@/lib/customer-types'

export const CAMPAIGN_SEGMENTS = [
  'all',
  'retail',
  'wholesale',
  'hotel',
  'restaurant',
  'supermarket',
  'export',
  'other',
] as const

export type CampaignSegment = (typeof CAMPAIGN_SEGMENTS)[number]

export const CAMPAIGN_SEGMENT_LABELS: Record<CampaignSegment, string> = {
  all: 'All audiences',
  ...CUSTOMER_SEGMENT_LABELS,
  other: 'Other / general',
}

export const CAMPAIGN_CHANNELS = ['whatsapp', 'email'] as const
export type CampaignChannel = (typeof CAMPAIGN_CHANNELS)[number]

export const CAMPAIGN_CHANNEL_LABELS: Record<CampaignChannel, string> = {
  whatsapp: 'WhatsApp',
  email: 'Email',
}

export const CAMPAIGN_STATUSES = ['draft', 'active', 'paused', 'completed'] as const
export type CampaignStatus = (typeof CAMPAIGN_STATUSES)[number]

export const CAMPAIGN_STATUS_LABELS: Record<CampaignStatus, string> = {
  draft: 'Draft',
  active: 'Active',
  paused: 'Paused',
  completed: 'Completed',
}

export const CAMPAIGN_STATUS_TONE: Record<CampaignStatus, StatusTone> = {
  draft: 'neutral',
  active: 'success',
  paused: 'progress',
  completed: 'info',
}

export type CampaignRow = {
  id: number
  name: string
  segment: CampaignSegment
  channel: CampaignChannel
  status: CampaignStatus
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

export type OutreachContact = {
  kind: 'customer' | 'lead'
  id: number
  name: string
  phone: string
  email: string | null
  segmentLabel: string
}

/** Map quote-form buyer segment to campaign audience keys. */
export function quoteSegmentToCampaignSegment(segment: string): CampaignSegment {
  if (segment === 'wholesale') return 'wholesale'
  if (segment === 'export') return 'export'
  if (segment === 'retail') return 'retail'
  return 'other'
}

export function customerSegmentMatchesTarget(
  customerSegment: CustomerSegment,
  target: CampaignSegment,
): boolean {
  if (target === 'all') return true
  if (target === customerSegment) return true
  if (target === 'wholesale' && ['hotel', 'restaurant', 'supermarket', 'wholesale'].includes(customerSegment)) {
    return true
  }
  return false
}