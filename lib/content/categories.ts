export type CategoryIntro = {
  slug: string
  title: string
  description: string
  highlights: string[]
}

export const categoryIntros: CategoryIntro[] = [
  {
    slug: 'fruit',
    title: 'Kenyan fruits — peak flavour, export grades',
    description:
      'Passion fruit, berries, granadilla and tree tomatoes from farms we know by name. Graded for retail shelves, hotel kitchens and export programmes.',
    highlights: ['Passion & berries', 'Export-grade sorting', 'Seasonal availability'],
  },
  {
    slug: 'vegetable',
    title: 'Fresh vegetables — crisp, reliable volumes',
    description:
      'Broccoli, peppers, cabbage and specialty greens packed for wholesale kitchens and retail display. Consistent grades week after week.',
    highlights: ['Wholesale volumes', 'Cold-chain handling', 'Standing orders'],
  },
]

export function getCategoryIntro(slug: string): CategoryIntro | undefined {
  return categoryIntros.find((c) => c.slug === slug)
}
