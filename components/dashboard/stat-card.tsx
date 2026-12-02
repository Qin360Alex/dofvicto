import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

type StatCardProps = {
  label: string
  value: string
  hint?: string
  icon: LucideIcon
  trend?: { value: string; positive?: boolean }
  /** 'attention' adds a quiet amber edge when a number needs action. */
  emphasis?: 'attention' | 'danger'
  href?: string
  className?: string
}

/**
 * KPI tile. Icon tile picks up the current section colour (--sec from [data-section]).
 * Two per row on phones (parent grid: grid-cols-2), compact padding and type.
 */
export function StatCard({ label, value, hint, icon: Icon, trend, emphasis, href, className }: StatCardProps) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium leading-snug text-muted-foreground sm:text-sm">{label}</p>
        <span className="sec-tile flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 sm:rounded-xl">
          <Icon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-1.5 truncate font-heading text-xl font-semibold tracking-tight text-foreground tabular-nums sm:mt-2 sm:text-3xl">
        {value}
      </p>
      {hint && <p className="mt-1 line-clamp-2 text-[11px] text-muted-foreground sm:text-xs">{hint}</p>}
      {trend && (
        <p
          className={cn(
            'mt-1 text-[11px] font-medium sm:text-xs',
            trend.positive ? 'text-leaf' : 'text-amber-700',
          )}
        >
          {trend.value}
        </p>
      )}
      {href && (
        <ChevronRight
          className="absolute right-2.5 bottom-2.5 h-4 w-4 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      )}
    </>
  )

  const classes = cn(
    'group relative min-w-0 overflow-hidden rounded-2xl border bg-card p-3.5 shadow-sm transition-shadow sm:p-5',
    emphasis === 'attention'
      ? 'border-amber-300/70 bg-amber-50/40'
      : emphasis === 'danger'
        ? 'border-red-200 bg-red-50/40'
        : 'border-border',
    href && 'hover:shadow-md focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
    className,
  )

  if (href) {
    return (
      <Link href={href} className={classes}>
        {body}
      </Link>
    )
  }
  return <div className={classes}>{body}</div>
}

/** Standard KPI grid: 2 columns on phones, then 3–4. */
export function StatGrid({ children, cols = 4, className }: { children: React.ReactNode; cols?: 2 | 3 | 4; className?: string }) {
  return (
    <div
      data-guide="page-stats"
      className={cn(
        'grid grid-cols-2 gap-3 sm:gap-4',
        cols === 3 && 'lg:grid-cols-3',
        cols === 4 && 'lg:grid-cols-4',
        className,
      )}
    >
      {children}
    </div>
  )
}
