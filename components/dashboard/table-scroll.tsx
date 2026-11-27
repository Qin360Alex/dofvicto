import { cn } from '@/lib/utils'

/** Horizontal scroll wrapper for data tables on small screens. */
export function TableScroll({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('relative', className)}>
      <p
        className="border-b border-border/60 bg-muted/30 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground sm:hidden"
        aria-hidden="true"
      >
        Swipe table →
      </p>
      <div className="overflow-x-auto overscroll-x-contain [-webkit-overflow-scrolling:touch]">{children}</div>
    </div>
  )
}