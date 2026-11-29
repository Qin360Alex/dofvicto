import { STATUS_TONE_CLASSES, STATUS_TONE_DOT, type StatusTone } from '@/lib/status-tone'
import { cn } from '@/lib/utils'

/** The single status pill for the dashboard: soft tone fill + a dot, never shouting. */
export function StatusBadge({
  tone,
  children,
  className,
}: {
  tone: StatusTone
  children: React.ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex h-6 w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 text-xs font-medium',
        STATUS_TONE_CLASSES[tone],
        className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', STATUS_TONE_DOT[tone])} aria-hidden="true" />
      {children}
    </span>
  )
}
