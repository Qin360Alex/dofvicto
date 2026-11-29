import { toneClasses, type StatusTone } from '@/lib/status-tone'

export const QUOTATION_STATUSES = ['draft', 'sent', 'accepted', 'rejected', 'expired'] as const

export type QuotationStatus = (typeof QUOTATION_STATUSES)[number]

export const QUOTATION_STATUS_LABELS: Record<QuotationStatus, string> = {
  draft: 'Draft',
  sent: 'Sent',
  accepted: 'Accepted',
  rejected: 'Rejected',
  expired: 'Expired',
}

export const QUOTATION_STATUS_TONE: Record<QuotationStatus, StatusTone> = {
  draft: 'neutral',
  sent: 'info',
  accepted: 'success',
  rejected: 'danger',
  expired: 'neutral',
}

export const QUOTATION_STATUS_COLORS: Record<QuotationStatus, string> = toneClasses(QUOTATION_STATUS_TONE)

export type QuotationItemRow = {
  id: number
  quotationId: number
  productId: number | null
  description: string
  quantity: string
  unit: string
  unitPrice: string
  lineTotal: string
}

export type QuotationRow = {
  id: number
  quoteNumber: string
  customerId: number
  customerName: string
  customerEmail: string | null
  leadId: number | null
  status: QuotationStatus
  subtotal: string
  total: string
  notes: string | null
  validUntil: Date | null
  createdBy: string
  createdByName: string | null
  createdAt: Date
  updatedAt: Date
  items?: QuotationItemRow[]
}
