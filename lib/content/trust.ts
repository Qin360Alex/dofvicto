import type { MarketingSlotId } from '@/lib/marketing-media-slots'

/** What each operations photo proves to the buyer. */
export const operationsProof: Partial<Record<MarketingSlotId, string>> = {
  inventory: 'Cold-chain aware storage — stock you can plan around.',
  quality: 'Grading & QA at the packhouse — export-ready standards.',
  transportation: 'Dispatch to Nairobi and beyond — your crate, our reputation.',
  market: 'Retail-grade presentation — shelf appeal built in.',
  packhouse: 'Real packhouse operations — not stock photography.',
}
