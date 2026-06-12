import { cn } from "@/lib/utils"

export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-md font-heading text-lg font-bold tracking-tight",
          inverted ? "bg-primary-foreground text-primary" : "bg-primary text-primary-foreground",
        )}
        aria-hidden="true"
      >
        DV
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-heading text-lg font-semibold tracking-tight",
            inverted ? "text-primary-foreground" : "text-primary",
          )}
        >
          DOFVICTO
        </span>
        <span
          className={cn(
            "text-[0.6rem] font-medium uppercase tracking-[0.35em]",
            inverted ? "text-primary-foreground/70" : "text-muted-foreground",
          )}
        >
          Limited
        </span>
      </span>
    </div>
  )
}
