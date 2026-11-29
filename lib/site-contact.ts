/**
 * Public site contact & presence — single source for address, hours, delivery zones.
 */
import { contact as baseContact } from '@/lib/produce'

export const siteContact = {
  ...baseContact,
  /** Service / packhouse area (update when you have a public street address). */
  serviceArea: 'Nairobi & environs',
  addressLine: 'Fresh produce packhouse — Kenya',
  addressDetail: 'Exact location shared when you place an order or visit by appointment.',
  businessHours: 'Monday – Saturday, 7:00 AM – 6:00 PM EAT',
  responseTime: 'Typical quote response within one business day',
  mapQuery: 'Nairobi, Kenya',
  mapEmbedUrl:
    'https://www.google.com/maps?q=Nairobi%2C%20Kenya&output=embed',
  deliveryZones: [
    { label: 'Nairobi & metro', detail: 'Scheduled B2B and retail deliveries' },
    { label: 'Central Kenya', detail: 'Wholesale volumes by arrangement' },
    { label: 'Coast & upcountry', detail: 'Export and bulk orders — quote required' },
    { label: 'International', detail: 'Export buyers — grades, packing & logistics on quote' },
  ],
} as const

export type BuyerSegment = 'retail' | 'wholesale' | 'export' | 'other'

export const buyerSegmentOptions: { value: BuyerSegment; label: string; description: string }[] = [
  { value: 'wholesale', label: 'Supermarket / wholesale', description: 'Supermarkets, hotels, restaurants' },
  { value: 'retail', label: 'Home / small retail', description: 'Households & small shops' },
  { value: 'export', label: 'Export buyer', description: 'International volumes & grades' },
  { value: 'other', label: 'Other', description: 'General enquiry' },
]
