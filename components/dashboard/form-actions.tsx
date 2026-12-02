import { cn } from '@/lib/utils'

/**
 * Submit row for dashboard forms. On phones/tablets it floats just above the bottom tab bar so
 * Save is always reachable on long forms; on desktop it sits inline.
 */
export function FormActions({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      data-guide="form-save"
      className={cn(
        'sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-20 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-background/95 p-2.5 shadow-lg backdrop-blur-md',
        'lg:static lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none lg:backdrop-blur-none',
        '*:data-[slot=button]:flex-1 sm:*:data-[slot=button]:flex-none',
        className,
      )}
    >
      {children}
    </div>
  )
}
