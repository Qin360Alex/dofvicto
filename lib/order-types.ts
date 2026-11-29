export const ORDER_STATUSES = [
  'draft',
  'confirmed',
  'packed',
  'dispatched',
  'delivered',
  'completed',
  'cancelled',
] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  draft: 'Draft',
  confirmed: 'Confirmed',
  packed: 'Packed',
  dispatched: 'Dispatched',
  delivered: 'Delivered',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  draft: 'bg-muted text-muted-foreground border-border',
  confirmed: 'bg-sky-500/15 text-sky-800 border-sky-200 dark:text-sky-200',
  packed: 'bg-violet-500/15 text-violet-800 border-violet-200 dark:text-violet-200',
  dispatched: 'bg-amber-500/15 text-amber-900 border-amber-200 dark:text-amber-100',
  delivered: 'bg-orange-500/15 text-orange-900 border-orange-200 dark:text-orange-100',
  completed: 'bg-accent/20 text-foreground border-accent/40',
  cancelled: 'bg-destructive/10 text-destructive border-destructive/20',
}

export type OrderItemRow = {
  id: number
  orderId: number
  productId: number | null
  description: string
  quantity: string
  unit: string
  unitPrice: string
  lineTotal: string
}

export type OrderRow = {
  id: number
  orderNumber: string
  customerId: number
  customerName: string
  customerEmail: string | null
  quotationId: number | null
  status: OrderStatus
  subtotal: string
  total: string
  notes: string | null
  deliveryAddress: string | null
  awaitingStockConfirm: boolean
  stockDeductedAt: Date | null
  createdBy: string
  createdByName: string | null
  createdAt: Date
  updatedAt: Date
  items?: OrderItemRow[]
}
