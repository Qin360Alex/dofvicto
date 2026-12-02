import { toneClasses, type StatusTone } from '@/lib/status-tone'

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

export const ORDER_STATUS_TONE: Record<OrderStatus, StatusTone> = {
  draft: 'neutral',
  confirmed: 'info',
  packed: 'progress',
  dispatched: 'progress',
  delivered: 'success',
  completed: 'success',
  cancelled: 'neutral',
}

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = toneClasses(ORDER_STATUS_TONE)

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
  lpoReference: string | null
  awaitingStockConfirm: boolean
  stockDeductedAt: Date | null
  createdBy: string
  createdByName: string | null
  createdAt: Date
  updatedAt: Date
  items?: OrderItemRow[]
}
