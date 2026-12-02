import type { HelpGo } from '@/lib/help/types'

/** Build a "Take me there" URL: destination + which guide step sent the user (for the spotlight). */
export function takeMeThereHref(go: HelpGo, slug: string, section: number, step: number): string {
  const [path, query = ''] = go.href.split('?')
  const params = new URLSearchParams(query)
  if (go.target) params.set('guide', go.target)
  params.set('help', slug)
  params.set('step', `${section}.${step}`)
  return `${path}?${params.toString()}`
}

export const GUIDE_PARAMS = ['guide', 'help', 'step'] as const
