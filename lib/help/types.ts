import type { NavGroup } from '@/lib/dashboard-nav'
import type { StaffRole } from '@/lib/roles'

/**
 * "Take me there": opens `href`, then the GuideSpotlight highlights the element marked
 * `data-guide={target}` and shows `tip` beside it. Without a target the page itself is the goal.
 */
export type HelpGo = {
  href: string
  target?: string
  /** Short text shown in the spotlight bubble (defaults to the step text). */
  tip?: string
  label?: string
}

export type HelpStep = {
  text: string
  detail?: string
  go?: HelpGo
}

export type HelpSection = {
  heading: string
  steps: HelpStep[]
}

export type HelpArticle = {
  slug: string
  title: string
  summary: string
  /** lucide icon name, resolved in the UI */
  icon: string
  group: NavGroup | 'start'
  /** Who sees this guide. */
  roles: readonly StaffRole[]
  /** Dashboard path this guide explains (powers the header "?" button). */
  pagePath?: string
  /** Extra page paths (prefix match) that should open this guide. */
  alsoFor?: string[]
  kind: 'page' | 'workflow'
  keywords?: string[]
  sections: HelpSection[]
  tips?: string[]
  faqs?: { q: string; a: string }[]
  related?: string[]
}
