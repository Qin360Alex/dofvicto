export const CUSTOMER_SEGMENTS = [
  'retail',
  'wholesale',
  'hotel',
  'restaurant',
  'supermarket',
  'export',
] as const

export type CustomerSegment = (typeof CUSTOMER_SEGMENTS)[number]

export const CUSTOMER_SEGMENT_LABELS: Record<CustomerSegment, string> = {
  retail: 'Retail',
  wholesale: 'Wholesale',
  hotel: 'Hotel',
  restaurant: 'Restaurant',
  supermarket: 'Supermarket',
  export: 'Export buyer',
}

export type CustomerRow = {
  id: number
  name: string
  businessName: string | null
  phone: string
  email: string | null
  location: string | null
  segment: CustomerSegment
  kraPin: string | null
  notes: string | null
  leadId: number | null
  userId: string | null
  createdAt: Date
  updatedAt: Date
}
