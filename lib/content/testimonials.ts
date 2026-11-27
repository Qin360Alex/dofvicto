export type Testimonial = {
  quote: string
  author: string
  role: string
  segment: 'wholesale' | 'retail' | 'export'
}

export const testimonials: Testimonial[] = [
  {
    quote:
      'We switched our weekly passion fruit and berry supply to DOFVICTO six months ago. Grades are consistent, wastage dropped, and our kitchen team stopped chasing suppliers.',
    author: 'James M.',
    role: 'Executive Chef — Nairobi hotel group',
    segment: 'wholesale',
  },
  {
    quote:
      'Shelf presentation matters. Their berries and granadilla arrive well sorted — our produce section looks premium and customers notice the difference.',
    author: 'Grace W.',
    role: 'Produce buyer — supermarket chain',
    segment: 'wholesale',
  },
  {
    quote:
      'Export paperwork and grade specs can be painful. DOFVICTO gives honest availability updates and packs to the standard we need for Middle East programmes.',
    author: 'Ahmed K.',
    role: 'Export procurement — UAE distributor',
    segment: 'export',
  },
  {
    quote:
      'I order for my family and a small neighbourhood shop. WhatsApp replies are fast, delivery is reliable, and the quality matches what bigger retailers get.',
    author: 'Faith N.',
    role: 'Home buyer & small retailer — Nairobi',
    segment: 'retail',
  },
]
