export type MarketingSlotId =
  | 'logo'
  | 'hero'
  | 'farmField'
  | 'packhouse'
  | 'harvest'
  | 'market'
  | 'inventory'
  | 'quality'
  | 'transportation'
  | 'heroVideo'

export type SlotDefinition = {
  slot: MarketingSlotId
  label: string
  description: string
  usageHint: string
  mediaType: 'image' | 'video'
  defaultLocal: string
  sourceFile?: string
  cloudinaryId: string
  defaultAlt: string
  sortOrder: number
}

/** Canonical slot registry — defaults from `visuals/` copied to `public/brand/`. */
export function getSlotDefinition(slot: MarketingSlotId): SlotDefinition {
  const def = MARKETING_SLOT_DEFINITIONS.find((d) => d.slot === slot)
  if (!def) throw new Error(`Unknown marketing slot: ${slot}`)
  return def
}

export const MARKETING_SLOT_DEFINITIONS: SlotDefinition[] = [
  {
    slot: 'logo',
    label: 'Brand logo',
    description: 'Primary DOFVICTO logo used across the public site, portal header, and login.',
    usageHint: 'Header · footer · login · customer portal',
    mediaType: 'image',
    defaultLocal: '/brand/logo.png',
    sourceFile: 'logo.png',
    cloudinaryId: 'dofvicto/brand/logo',
    defaultAlt: 'DOFVICTO Limited logo',
    sortOrder: 0,
  },
  {
    slot: 'hero',
    label: 'Homepage hero',
    description: 'Main hero image on the homepage — market-fresh produce display.',
    usageHint: 'Homepage hero · produce page hero',
    mediaType: 'image',
    defaultLocal: '/brand/hero.png',
    sourceFile: 'market.png',
    cloudinaryId: 'dofvicto/marketing/hero',
    defaultAlt: 'Fresh produce at market',
    sortOrder: 1,
  },
  {
    slot: 'farmField',
    label: 'Farm & fields',
    description: 'Harvest and field imagery for about sections and video poster.',
    usageHint: 'About · farm media block · visual breaks',
    mediaType: 'image',
    defaultLocal: '/brand/farm-field.png',
    sourceFile: 'harvest.png',
    cloudinaryId: 'dofvicto/marketing/farm-field',
    defaultAlt: 'Kenyan harvest in the field',
    sortOrder: 2,
  },
  {
    slot: 'packhouse',
    label: 'Packhouse & grading',
    description: 'Real packhouse / packaging line — replaces placeholder produce shots.',
    usageHint: 'Wholesale page · farm media collage',
    mediaType: 'image',
    defaultLocal: '/brand/packhouse.png',
    sourceFile: 'packaging.png',
    cloudinaryId: 'dofvicto/marketing/packhouse',
    defaultAlt: 'Produce grading and packaging',
    sortOrder: 3,
  },
  {
    slot: 'harvest',
    label: 'Harvest close-up',
    description: 'Close harvest imagery for cinematic bands and collage accents.',
    usageHint: 'Export page · section breaks · collage',
    mediaType: 'image',
    defaultLocal: '/brand/harvest.png',
    sourceFile: 'harvest.png',
    cloudinaryId: 'dofvicto/marketing/harvest',
    defaultAlt: 'Fresh harvest',
    sortOrder: 4,
  },
  {
    slot: 'market',
    label: 'Market display',
    description: 'Retail market presentation — shelves and display quality.',
    usageHint: 'Operations gallery · social proof context',
    mediaType: 'image',
    defaultLocal: '/brand/market.png',
    sourceFile: 'market.png',
    cloudinaryId: 'dofvicto/marketing/market',
    defaultAlt: 'Market-ready produce display',
    sortOrder: 5,
  },
  {
    slot: 'inventory',
    label: 'Inventory & cold store',
    description: 'Stock handling and storage — builds B2B confidence.',
    usageHint: 'About · operations gallery',
    mediaType: 'image',
    defaultLocal: '/brand/inventory.png',
    sourceFile: 'inventory.png',
    cloudinaryId: 'dofvicto/marketing/inventory',
    defaultAlt: 'Produce inventory and storage',
    sortOrder: 6,
  },
  {
    slot: 'quality',
    label: 'Quality assurance',
    description: 'QA and inspection — grading standards your buyers expect.',
    usageHint: 'About · operations gallery',
    mediaType: 'image',
    defaultLocal: '/brand/quality.png',
    sourceFile: 'QA.png',
    cloudinaryId: 'dofvicto/marketing/quality',
    defaultAlt: 'Quality assurance and inspection',
    sortOrder: 7,
  },
  {
    slot: 'transportation',
    label: 'Transport & delivery',
    description: 'Logistics and delivery — from packhouse to customer.',
    usageHint: 'About · how it works · operations gallery',
    mediaType: 'image',
    defaultLocal: '/brand/transportation.png',
    sourceFile: 'transportation.png',
    cloudinaryId: 'dofvicto/marketing/transportation',
    defaultAlt: 'Fresh produce transportation',
    sortOrder: 8,
  },
  {
    slot: 'heroVideo',
    label: 'Brand film (hero video)',
    description: 'Short DOFVICTO film for homepage — farm to customer story.',
    usageHint: 'Homepage farm media block (autoplay muted)',
    mediaType: 'video',
    defaultLocal: '',
    sourceFile: 'dofvicFilm.mp4',
    cloudinaryId: 'dofvicto/marketing/videos/dofvic-film',
    defaultAlt: 'DOFVICTO fresh produce film',
    sortOrder: 9,
  },
]

export const HERO_MEDIA_KEYS = ['hero', 'farmField', 'packhouse', 'harvest'] as const
export type HeroMediaKey = (typeof HERO_MEDIA_KEYS)[number]

export const OPERATIONS_GALLERY_SLOTS: MarketingSlotId[] = [
  'inventory',
  'quality',
  'transportation',
  'market',
]
