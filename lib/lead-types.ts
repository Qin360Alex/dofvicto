import { toneClasses, type StatusTone } from '@/lib/status-tone'

export const LEAD_STATUSES = [
  'new',
  'interested',
  'quoted',
  'negotiating',
  'won',
  'lost',
] as const

export type LeadStatus = (typeof LEAD_STATUSES)[number]

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  new: 'New',
  interested: 'Interested',
  quoted: 'Quoted',
  negotiating: 'Negotiating',
  won: 'Won',
  lost: 'Lost',
}

export const LEAD_STATUS_TONE: Record<LeadStatus, StatusTone> = {
  new: 'info',
  interested: 'info',
  quoted: 'progress',
  negotiating: 'progress',
  won: 'success',
  lost: 'neutral',
}

export const LEAD_STATUS_COLORS: Record<LeadStatus, string> = toneClasses(LEAD_STATUS_TONE)

export const LEAD_SOURCES = ['website', 'whatsapp', 'referral', 'trade_fair', 'other'] as const

export type LeadSource = (typeof LEAD_SOURCES)[number]

export const LEAD_SOURCE_LABELS: Record<LeadSource, string> = {
  website: 'Website',
  whatsapp: 'WhatsApp',
  referral: 'Referral',
  trade_fair: 'Trade fair',
  other: 'Other',
}

export type LeadRow = {
  id: number
  name: string
  phone: string
  email: string | null
  productInterest: string | null
  message: string | null
  source: string
  status: LeadStatus
  assignedTo: string | null
  assigneeName: string | null
  notes: string | null
  customerId: number | null
  buyerSegment: string | null
  createdAt: Date
  updatedAt: Date
}
