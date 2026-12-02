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
  productId: number | null
  description: string
  quantity: string
  unit: string
  unitPrice: string
  lineTotal: string
  taxCode: string | null
  taxRate: string
  taxAmount: string
}

/** KRA eTIMS workflow for each invoice. */
export const ETIMS_STATUSES = ['pending', 'downloaded', 'signed', 'sent'] as const
export type EtimsStatus = (typeof ETIMS_STATUSES)[number]

export const ETIMS_STATUS_LABELS: Record<EtimsStatus, string> = {
  pending: 'Not in eTIMS yet',
  downloaded: 'Downloaded · awaiting signed copy',
  signed: 'Signed copy uploaded',
  sent: 'Sent to customer',
}

export const ETIMS_STATUS_SHORT: Record<EtimsStatus, string> = {
  pending: 'To submit',
  downloaded: 'Awaiting signed copy',
  signed: 'Signed',
  sent: 'Sent',
}

export const ETIMS_STATUS_TONE: Record<EtimsStatus, StatusTone> = {
  pending: 'neutral',
  downloaded: 'progress',
  signed: 'info',
  sent: 'success',
}

export function isEtimsStatus(v: string): v is EtimsStatus {
  return (ETIMS_STATUSES as readonly string[]).includes(v)
}

export type InvoiceRow = {
  id: number
  invoiceNumber: string
  orderId: number | null
  orderNumber: string
  orderIds: number[]
  isConsolidated: boolean
  lpoReference: string | null
  grnReference: string | null
  customerId: number
  customerName: string
  customerBusinessName: string | null
  customerEmail: string | null
  customerPhone: string | null
  customerLocation: string | null
  customerKraPin: string | null
  status: InvoiceStatus
  subtotal: string
  taxTotal: string
  total: string
  amountPaid: string
  dueDate: Date | null
  notes: string | null
  etimsStatus: EtimsStatus
  etimsInvoiceNumber: string | null
  etimsCuSerial: string | null
  etimsDownloadedAt: Date | null
  etimsSignedAt: Date | null
  sentToCustomerAt: Date | null
  sentToCustomerTo: string | null
  createdAt: Date
  updatedAt: Date
  items?: InvoiceItemRow[]
}

/** Display name for a buyer: business name first (e.g. "Naivas Ltd"), contact name otherwise. */
export function invoiceBuyerName(inv: Pick<InvoiceRow, 'customerName' | 'customerBusinessName'>): string {
  return inv.customerBusinessName?.trim() || inv.customerName
}
