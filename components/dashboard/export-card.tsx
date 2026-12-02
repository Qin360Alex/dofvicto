import { FileSpreadsheet, FileText } from 'lucide-react'

/** One downloadable report: branded Excel as the main action, plain CSV as the alternative. */
export function ExportCard({
  href,
  label,
  hint,
  icon: Icon = FileSpreadsheet,
  section,
}: {
  /** Base URL including ?type=… (format is appended). */
  href: string
  label: string
  hint: string
  icon?: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' }>
  section?: string
}) {
  const sep = href.includes('?') ? '&' : '?'
  return (
    <div data-section={section} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span className="sec-tile flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-semibold">{label}</span>
          <span className="block text-xs text-muted-foreground">{hint}</span>
        </span>
      </div>
      <div className="grid shrink-0 grid-cols-2 gap-2 sm:flex">
        <a
          href={`${href}${sep}format=xlsx`}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground outline-none hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/50 sm:h-8"
        >
          <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
          Excel
        </a>
        <a
          href={`${href}${sep}format=csv`}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-border px-3 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 sm:h-8"
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
          CSV
        </a>
      </div>
    </div>
  )
}
