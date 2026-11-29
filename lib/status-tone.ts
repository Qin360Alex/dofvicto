/**
 * One status language for the whole system. Every domain status maps to a tone, so
 * "delivered", "paid", "received" and "won" always read the same way.
 *
 *   neutral  – draft, cancelled, expired, lost, paused
 *   info     – new, sent, confirmed, scheduled, approved
 *   progress – packed, dispatched, in transit, quoted, negotiating
 *   success  – completed, delivered, paid, received, won, accepted
 *   danger   – overdue, failed, rejected
 */
export type StatusTone = 'neutral' | 'info' | 'progress' | 'success' | 'danger'

export const STATUS_TONE_CLASSES: Record<StatusTone, string> = {
  neutral: 'border-border bg-muted/70 text-muted-foreground',
  info: 'border-sky-200 bg-sky-50 text-sky-800',
  progress: 'border-amber-200 bg-amber-50 text-amber-900',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  danger: 'border-red-200 bg-red-50 text-red-700',
}

export const STATUS_TONE_DOT: Record<StatusTone, string> = {
  neutral: 'bg-muted-foreground/50',
  info: 'bg-sky-500',
  progress: 'bg-amber-500',
  success: 'bg-emerald-500',
  danger: 'bg-red-500',
}

/** Build a status → badge-class map from a status → tone map (keeps existing *_STATUS_COLORS APIs). */
export function toneClasses<S extends string>(tones: Record<S, StatusTone>): Record<S, string> {
  const out = {} as Record<S, string>
  for (const key of Object.keys(tones) as S[]) out[key] = STATUS_TONE_CLASSES[tones[key]]
  return out
}
