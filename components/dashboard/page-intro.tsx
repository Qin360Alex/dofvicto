import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type PrimaryAction = { href: string; label: string; icon?: LucideIcon }

/**
 * Intro row for dashboard list pages. The sticky shell header already shows the page <h1>,
 * so this only carries context + actions (no duplicated title).
 * On phones the primary action becomes a floating button above the bottom tab bar.
 */
export function PageIntro({
  description,
  note,
  primaryAction,
  actions,
  className,
}: {
  description?: React.ReactNode
  note?: React.ReactNode
  primaryAction?: PrimaryAction
  actions?: React.ReactNode
  className?: string
}) {
  const PrimaryIcon = primaryAction?.icon

  return (
    <>
      <div data-guide="page-intro" className={cn('flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between', className)}>
        {(description || note) && (
          <div className="min-w-0 space-y-1">
            {description && <div className="max-w-2xl text-sm text-muted-foreground">{description}</div>}
            {note && <div className="max-w-2xl text-xs text-muted-foreground/90">{note}</div>}
          </div>
        )}
        {(actions || primaryAction) && (
          <div className="flex flex-wrap gap-2 sm:ml-auto sm:shrink-0">
            {actions}
            {primaryAction && (
              <Button
                nativeButton={false}
                render={<Link href={primaryAction.href} />}
                className="hidden sm:inline-flex"
                data-guide="page-primary-action"
              >
                {PrimaryIcon && <PrimaryIcon aria-hidden="true" />}
                {primaryAction.label}
              </Button>
            )}
          </div>
        )}
      </div>

      {primaryAction && (
        <Link
          href={primaryAction.href}
          data-guide="page-primary-action"
          className="fixed right-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-30 inline-flex h-12 items-center gap-2 rounded-full bg-primary pr-5 pl-4 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25 outline-none ring-ring/50 transition-transform focus-visible:ring-4 active:scale-95 sm:hidden"
        >
          {PrimaryIcon && <PrimaryIcon className="h-5 w-5" aria-hidden="true" />}
          {primaryAction.label}
        </Link>
      )}
    </>
  )
}
