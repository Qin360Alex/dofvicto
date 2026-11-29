import { BackLink } from '@/components/dashboard/back-link'
import { cn } from '@/lib/utils'

/** Header block for record detail pages: back link, status, record title, meta and actions. */
export function DetailHeader({
  backHref,
  backLabel,
  badge,
  title,
  children,
  actions,
  className,
}: {
  backHref: string
  backLabel: string
  badge?: React.ReactNode
  title: React.ReactNode
  /** Meta lines under the title. */
  children?: React.ReactNode
  actions?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('space-y-3', className)}>
      <BackLink href={backHref} label={backLabel} />
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-start sm:justify-between sm:p-5">
        <div className="min-w-0 space-y-1.5">
          {badge && <div className="flex flex-wrap items-center gap-2">{badge}</div>}
          <h2 className="font-heading text-2xl font-semibold tracking-tight break-words sm:text-3xl">{title}</h2>
          {children && <div className="space-y-1 text-sm text-muted-foreground">{children}</div>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">{actions}</div>}
      </div>
    </div>
  )
}

/** Tap-to-call / tap-to-map / tap-to-email helpers for phone users. */
export function telHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, '')}`
}

export function mapsHref(address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
}
