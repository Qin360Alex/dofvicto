export type Testimonial = {
  quote: string
  author: string
  role: string
  segment: 'wholesale' | 'retail' | 'export'
}

export const testimonials: Testimonial[] = [
  {
    quote:
      'Consistent grades week after week — our kitchen team stopped chasing suppliers. DOFVICTO delivers what they promise.',
    author: 'Head Chef',
    role: 'Nairobi hotel group',
    segment: 'wholesale',
  },
  {
    quote:
      'Shelf presentation matters for us. The passion fruit and berries arrive well sorted and our wastage dropped noticeably.',
    author: 'Produce buyer',
    role: 'Retail supermarket',
    segment: 'wholesale',
  },
  {
    quote:
      'Quick responses on WhatsApp and honest availability updates. That is rare in fresh produce.',
    author: 'Procurement manager',
    role: 'Restaurant chain',
    segment: 'wholesale',
  },
  {
    quote:
      'We started with a small trial order and scaled to weekly volumes. The portal makes repeat ordering simple.',
    author: 'Operations lead',
    role: 'Catering company',
    segment: 'retail',
  },
]

export const trustStats = [
  { value: '12+', label: 'Produce lines' },
  { value: '100%', label: 'Farm-fresh focus' },
  { value: 'B2B', label: 'Wholesale ready' },
  { value: '24h', label: 'Typical quote response' },
] as const
