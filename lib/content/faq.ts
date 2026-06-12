export type FaqItem = {
  question: string
  answer: string
}

export const faqItems: FaqItem[] = [
  {
    question: 'What is the minimum order quantity?',
    answer:
      'Retail orders can be small — even a single crate. Wholesale and B2B buyers typically order by the carton, sack or pallet depending on the product. Tell us your weekly volume and we will advise the most efficient pack size.',
  },
  {
    question: 'Do you deliver, and where?',
    answer:
      'Yes, delivery is available across our service areas in Kenya at a fee. Export orders are coordinated to port or your nominated freight forwarder. Share your location when requesting a quote and we will confirm options.',
  },
  {
    question: 'How fresh is the produce when it arrives?',
    answer:
      'We harvest or source close to dispatch, grade at the packhouse and move quickly through our cold-chain aware handling. Shelf life depends on the product — we will always communicate the expected window for your order.',
  },
  {
    question: 'Can I see prices before ordering?',
    answer:
      'Many items show retail and wholesale list prices on our catalog. Seasonal shifts, export grades and contract volumes may be quoted individually — use the quote form or WhatsApp for a firm price.',
  },
  {
    question: 'How do I become a registered customer?',
    answer:
      'Accounts are set up by our sales team after your first enquiry or order. Once linked, you can sign in to the customer portal to place repeat orders and track status. Contact sales if you need portal access.',
  },
  {
    question: 'What payment methods do you accept?',
    answer:
      'Payment terms depend on your account type. New customers often pay on confirmation or delivery; established wholesale accounts may qualify for invoiced terms. Our team will confirm when your quotation is sent.',
  },
  {
    question: 'Do you supply for export?',
    answer:
      'Yes — we supply export-grade produce with sorting and packing aligned to destination requirements. Phytosanitary and export documentation support is planned; contact us with your market and product list.',
  },
  {
    question: 'What if an item is out of stock?',
    answer:
      'Availability updates live on our catalog. If something shows unavailable, message us — we may have incoming harvest or a suitable alternative grade. We never substitute without your approval.',
  },
]
