import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * Phone-first list: each row is a tappable card (whole row is the link).
 * Pair with a desktop <table> wrapped in <DesktopTable>.
 */
export function MobileList({
  children,
  className,
  label,
}: {
  children: React.ReactNode
  className?: string
  label?: string
}) {
  return (
    <ul
      data-guide="page-list"
      className={cn('divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm md:hidden', className)}
      aria-label={label}
    >
      {children}
    </ul>
  )
}

export function MobileListItem({
  href,
  title,
  subtitle,
  badge,
  value,
  meta,
  extra,
  leading,
}: {
  href?: string
  title: React.ReactNode
  subtitle?: React.ReactNode
  badge?: React.ReactNode
  /** Right-aligned headline value, e.g. an amount. */
  value?: React.ReactNode
  meta?: React.ReactNode
  /** Interactive controls below the row (kept above the stretched link). */
  extra?: React.ReactNode
  leading?: React.ReactNode
}) {
  return (
    <li className="relative px-4 py-3.5 transition-colors active:bg-muted/40">
      <div className="flex items-start gap-3">
        {leading && <div className="shrink-0">{leading}</div>}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              {href ? (
                <Link
                  href={href}
                  className="block truncate font-medium text-foreground outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:rounded-none focus-visible:after:ring-3 focus-visible:after:ring-ring/50 focus-visible:after:ring-inset"
                >
                  {title}
                </Link>
              ) : (
                <p className="truncate font-medium text-foreground">{title}</p>
              )}
              {subtitle && <div className="mt-0.5 truncate text-sm text-muted-foreground">{subtitle}</div>}
            </div>
            {value && <div className="shrink-0 text-right text-sm font-semibold tabular-nums text-foreground">{value}</div>}
          </div>
          {(badge || meta) && (
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
              {badge}
              {meta}
            </div>
          )}
          {extra && <div className="relative z-10 mt-3">{extra}</div>}
        </div>
        {href && <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/50" aria-hidden="true" />}
      </div>
    </li>
  )
}

/** Desktop/tablet table shell — hidden on phones where MobileList takes over. */
export function DesktopTable({ children, className, pending }: { children: React.ReactNode; className?: string; pending?: boolean }) {
  return (
    <div
      data-guide="page-list"
      className={cn(
        'hidden overflow-hidden rounded-2xl border border-border bg-card shadow-sm md:block',
        pending && 'opacity-70',
        className,
      )}
    >
      <div className="overflow-x-auto overscroll-x-contain">{children}</div>
    </div>
  )
}

export const TH = 'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground'
export const TD = 'px-4 py-3'
export const THEAD_ROW = 'border-b border-border bg-muted/40'
export const TBODY = 'divide-y divide-border'
export const TR = 'transition-colors hover:bg-muted/25'

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' }>
  title: string
  description?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-14 text-center">
      <span className="sec-tile mb-3 flex h-12 w-12 items-center justify-center rounded-2xl">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </span>
      <p className="font-medium text-foreground">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
