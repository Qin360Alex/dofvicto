import { toneClasses, type StatusTone } from '@/lib/status-tone'

export const INVOICE_STATUSES = ['draft', 'sent', 'paid', 'overdue', 'cancelled'] as const

export type InvoiceStatus = (typeof INVOICE_STATUSES)[number]

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  draft: 'Draft',
  sent: 'Sent',
  paid: 'Paid',
  overdue: 'Overdue',
  cancelled: 'Cancelled',
}

export const INVOICE_STATUS_TONE: Record<InvoiceStatus, StatusTone> = {
  draft: 'neutral',
  sent: 'info',
  paid: 'success',
  overdue: 'danger',
  cancelled: 'neutral',
}

export const INVOICE_STATUS_COLORS: Record<InvoiceStatus, string> = toneClasses(INVOICE_STATUS_TONE)

export type InvoiceItemRow = {
  id: number
  invoiceId: number
  description: string
  quantity: string
  unit: string
  unitPrice: string
  lineTotal: string
}

export type InvoiceRow = {
  id: number
  invoiceNumber: string
  orderId: number | null
  orderNumber: string
  orderIds: number[]
  isConsolidated: boolean
  lpoReference: string | null
  customerId: number
  customerName: string
  customerEmail: string | null
  status: InvoiceStatus
  subtotal: string
  total: string
  amountPaid: string
  dueDate: Date | null
  notes: string | null
  createdAt: Date
  updatedAt: Date
  items?: InvoiceItemRow[]
}