import { toneClasses, type StatusTone } from '@/lib/status-tone'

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

export const DELIVERY_STATUS_TONE: Record<DeliveryStatus, StatusTone> = {
  scheduled: 'info',
  in_transit: 'progress',
  delivered: 'success',
  failed: 'danger',
  cancelled: 'neutral',
}

export const DELIVERY_STATUS_COLORS: Record<DeliveryStatus, string> = toneClasses(DELIVERY_STATUS_TONE)

/** Driver-friendly action wording for each target status. */
export const DELIVERY_ACTION_LABELS: Record<DeliveryStatus, string> = {
  scheduled: 'Back to scheduled',
  in_transit: 'Start run',
  delivered: 'Mark delivered',
  failed: 'Delivery failed',
  cancelled: 'Cancel run',
}

/** Statuses that need an explicit confirm before applying. */
export const DELIVERY_CONFIRM_STATUSES: readonly DeliveryStatus[] = ['failed', 'cancelled', 'scheduled']

/**
 * Allowed next statuses. Drivers follow the run forward (scheduled → in transit → delivered/failed,
 * failed → retry); admins can correct anything except closed runs.
 */
export function getAllowedDeliveryTransitions(status: DeliveryStatus, role: string): DeliveryStatus[] {
  if (status === 'delivered' || status === 'cancelled') return []
  if (role === 'delivery') {
    if (status === 'scheduled') return ['in_transit']
    if (status === 'in_transit') return ['delivered', 'failed']
    if (status === 'failed') return ['in_transit']
    return []
  }
  if (role === 'super_admin') return DELIVERY_STATUSES.filter((s) => s !== status)
  return []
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