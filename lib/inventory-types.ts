export const MOVEMENT_TYPES = [
  'purchase',
  'sale',
  'adjustment',
  'waste',
  'transfer',
] as const

export type MovementType = (typeof MOVEMENT_TYPES)[number]

export const MOVEMENT_LABELS: Record<MovementType, string> = {
  purchase: 'Purchase received',
  sale: 'Sale / dispatch',
  adjustment: 'Stock adjustment',
  waste: 'Waste / loss',
  transfer: 'Transfer',
}

export const OUTBOUND_TYPES: MovementType[] = ['sale', 'waste']
