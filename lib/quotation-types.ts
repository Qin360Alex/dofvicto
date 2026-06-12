export const QUOTATION_STATUSES = ['draft', 'sent', 'accepted', 'rejected', 'expired'] as const

export type QuotationStatus = (typeof QUOTATION_STATUSES)[number]

export const QUOTATION_STATUS_LABELS: Record<QuotationStatus, string> = {
  draft: 'Draft',
  sent: 'Sent',
  accepted: 'Accepted',
  rejected: 'Rejected',
  expired: 'Expired',
}

export const QUOTATION_STATUS_COLORS: Record<QuotationStatus, string> = {
  draft: 'bg-muted text-muted-foreground border-border',
  sent: 'bg-sky-500/15 text-sky-800 border-sky-200 dark:text-sky-200',
  accepted: 'bg-accent/20 text-foreground border-accent/40',
  rejected: 'bg-destructive/10 text-destructive border-destructive/20',
  expired: 'bg-muted text-muted-foreground border-border',
}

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
