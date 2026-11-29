import { toneClasses, type StatusTone } from '@/lib/status-tone'

export const PO_STATUSES = ['draft', 'approved', 'sent', 'received', 'cancelled'] as const

export type POStatus = (typeof PO_STATUSES)[number]

export const PO_STATUS_LABELS: Record<POStatus, string> = {
  draft: 'Draft',
  approved: 'Approved',
  sent: 'Sent to supplier',
  received: 'Received',
  cancelled: 'Cancelled',
}

export const PO_STATUS_TONE: Record<POStatus, StatusTone> = {
  draft: 'neutral',
  approved: 'info',
  sent: 'progress',
  received: 'success',
  cancelled: 'neutral',
}

export const PO_STATUS_COLORS: Record<POStatus, string> = toneClasses(PO_STATUS_TONE)

export type POItemRow = {
  id: number
  purchaseOrderId: number
  productId: number | null
  description: string
  quantity: string
  unit: string
  unitCost: string
  lineTotal: string
  quantityReceived: string
}

export type PurchaseOrderRow = {
  id: number
  poNumber: string
  supplierId: number
  supplierName: string
  status: POStatus
  subtotal: string
  total: string
  amountPaid: string
  notes: string | null
  expectedDate: Date | null
  receivedAt: Date | null
  createdBy: string
  createdByName: string | null
  createdAt: Date
  updatedAt: Date
  items?: POItemRow[]
}
