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

export const LEAD_STATUS_COLORS: Record<LeadStatus, string> = {
  new: 'bg-sky-500/15 text-sky-800 border-sky-200 dark:text-sky-200',
  interested: 'bg-violet-500/15 text-violet-800 border-violet-200 dark:text-violet-200',
  quoted: 'bg-amber-500/15 text-amber-900 border-amber-200 dark:text-amber-100',
  negotiating: 'bg-orange-500/15 text-orange-900 border-orange-200 dark:text-orange-100',
  won: 'bg-accent/20 text-foreground border-accent/40',
  lost: 'bg-muted text-muted-foreground border-border',
}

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
