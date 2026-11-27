export const DELIVERY_STATUSES = [
  'scheduled',
  'in_transit',
  'delivered',
  'failed',
  'cancelled',
] as const

export type DeliveryStatus = (typeof DELIVERY_STATUSES)[number]

export const DELIVERY_STATUS_LABELS: Record<DeliveryStatus, string> = {
  scheduled: 'Scheduled',
  in_transit: 'In transit',
  delivered: 'Delivered',
  failed: 'Failed',
  cancelled: 'Cancelled',
}

export const DELIVERY_STATUS_COLORS: Record<DeliveryStatus, string> = {
  scheduled: 'bg-sky-500/15 text-sky-800 border-sky-200 dark:text-sky-200',
  in_transit: 'bg-amber-500/15 text-amber-900 border-amber-200 dark:text-amber-100',
  delivered: 'bg-emerald-500/15 text-emerald-900 border-emerald-200 dark:text-emerald-100',
  failed: 'bg-destructive/10 text-destructive border-destructive/20',
  cancelled: 'bg-muted text-muted-foreground border-border',
}

export type DeliveryRow = {
  id: number
  deliveryNumber: string
  orderId: number
  orderNumber: string
  customerName: string
  status: DeliveryStatus
  assignedTo: string | null
  assignedToName: string | null
  scheduledDate: Date | null
  dispatchedAt: Date | null
  deliveredAt: Date | null
  deliveryAddress: string | null
  recipientPhone: string | null
  driverNotes: string | null
  proofImageUrl: string | null
  proofNotes: string | null
  branch: string
  createdBy: string
  createdByName: string | null
  createdAt: Date
  updatedAt: Date
}