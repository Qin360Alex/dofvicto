export const PO_STATUSES = ['draft', 'approved', 'sent', 'received', 'cancelled'] as const

export type POStatus = (typeof PO_STATUSES)[number]

export const PO_STATUS_LABELS: Record<POStatus, string> = {
  draft: 'Draft',
  approved: 'Approved',
  sent: 'Sent to supplier',
  received: 'Received',
  cancelled: 'Cancelled',
}

export const PO_STATUS_COLORS: Record<POStatus, string> = {
  draft: 'bg-muted text-muted-foreground border-border',
  approved: 'bg-sky-500/15 text-sky-800 border-sky-200 dark:text-sky-200',
  sent: 'bg-violet-500/15 text-violet-800 border-violet-200 dark:text-violet-200',
  received: 'bg-accent/20 text-foreground border-accent/40',
  cancelled: 'bg-destructive/10 text-destructive border-destructive/20',
}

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
