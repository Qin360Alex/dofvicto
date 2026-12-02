'use client'

import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Download, ExternalLink, FileSpreadsheet, FileText, FileType2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type Kind = 'invoice' | 'quotation' | 'purchase_order' | 'delivery_note' | 'statement'

const ITEMS = [
  { format: 'pdf', label: 'PDF', hint: 'Print, share or attach', icon: FileText },
  { format: 'docx', label: 'Word (.docx)', hint: 'Edit before sending', icon: FileType2 },
  { format: 'xlsx', label: 'Excel (.xlsx)', hint: 'Numbers you can work with', icon: FileSpreadsheet },
] as const

/** Branded document download in PDF / Word / Excel. */
export function DownloadMenu({
  kind,
  id,
  query = '',
  label = 'Download',
  className,
  align = 'right',
  guideId,
}: {
  kind: Kind
  id: number
  /** Extra query, e.g. "&from=2026-01-01&to=2026-03-31" for statements. */
  query?: string
  label?: string
  className?: string
  align?: 'left' | 'right'
  guideId?: string
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const base = `/api/export/${kind}/${id}`
  return (
    <div ref={ref} className={cn('relative', className)} data-guide={guideId}>
      <Button type="button" variant="outline" className="h-10 w-full sm:h-8 sm:w-auto" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <Download aria-hidden="true" />
        {label}
        <ChevronDown className={cn('transition-transform', open && 'rotate-180')} aria-hidden="true" />
      </Button>
      {open && (
        <div
          role="menu"
          className={cn(
            'absolute z-50 mt-1.5 w-64 overflow-hidden rounded-xl border border-border bg-card p-1 shadow-xl',
            align === 'right' ? 'right-0' : 'left-0',
          )}
        >
          {ITEMS.map((it) => (
            <a
              key={it.format}
              role="menuitem"
              href={`${base}?format=${it.format}${query}`}
              onClick={() => setOpen(false)}
              className="flex min-h-12 items-center gap-3 rounded-lg px-3 py-2 text-sm outline-none hover:bg-muted focus-visible:bg-muted"
            >
              <it.icon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block font-medium">{it.label}</span>
                <span className="block text-xs text-muted-foreground">{it.hint}</span>
              </span>
            </a>
          ))}
          <a
            role="menuitem"
            href={`${base}?format=pdf&inline=1${query}`}
            target="_blank"
            rel="noreferrer"
            onClick={() => setOpen(false)}
            className="mt-1 flex min-h-11 items-center gap-3 rounded-lg border-t border-border px-3 py-2 text-sm outline-none hover:bg-muted focus-visible:bg-muted"
          >
            <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            Open PDF in a new tab (print)
          </a>
        </div>
      )}
    </div>
  )
}
