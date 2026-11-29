'use client'

import { useEffect, useState } from 'react'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { BASKET_LIMITS, clampQty } from '@/lib/basket'
import { cn } from '@/lib/utils'

type QtyStepperProps = {
  value: number
  unit: string
  onChange: (qty: number) => void
  /** When set, pressing minus at the minimum calls this (shows a bin icon). */
  onRemove?: () => void
  label: string
  size?: 'sm' | 'md'
  /** Hide the unit label in tight spaces (cards) — the price line already shows it. */
  showUnit?: boolean
  className?: string
}

export function QtyStepper({
  value,
  unit,
  onChange,
  onRemove,
  label,
  size = 'md',
  showUnit = true,
  className,
}: QtyStepperProps) {
  const [draft, setDraft] = useState(String(value))

  useEffect(() => {
    setDraft(String(value))
  }, [value])

  const atMin = value <= BASKET_LIMITS.minQty
  const showRemove = atMin && Boolean(onRemove)

  function commit(raw: string) {
    const n = Number(raw)
    if (!raw.trim() || !Number.isFinite(n)) {
      setDraft(String(value))
      return
    }
    const next = clampQty(n)
    setDraft(String(next))
    if (next !== value) onChange(next)
  }

  const btn = cn(
    'flex shrink-0 items-center justify-center rounded-full text-primary transition-colors',
    'hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40',
    size === 'sm' ? 'h-9 w-9' : 'h-11 w-11',
  )

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-1 rounded-full border border-primary/25 bg-background',
        size === 'sm' ? 'h-10 px-0.5' : 'h-12 px-0.5',
        className,
      )}
      role="group"
      aria-label={`${label} quantity`}
    >
      <button
        type="button"
        className={cn(btn, showRemove && 'text-destructive hover:bg-destructive/10')}
        onClick={() => (showRemove ? onRemove?.() : onChange(clampQty(value - 1)))}
        disabled={atMin && !onRemove}
        aria-label={showRemove ? `Remove ${label}` : `Decrease ${label}`}
      >
        {showRemove ? <Trash2 className="h-4 w-4" aria-hidden="true" /> : <Minus className="h-4 w-4" aria-hidden="true" />}
      </button>
      <label className="flex min-w-0 flex-1 items-baseline justify-center gap-1">
        <span className="sr-only">{label} quantity in {unit}</span>
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={draft}
          onChange={(e) => setDraft(e.target.value.replace(/[^\d]/g, '').slice(0, 6))}
          onBlur={(e) => commit(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              commit((e.target as HTMLInputElement).value)
            }
          }}
          className={cn(
            'min-w-0 bg-transparent text-center font-semibold tabular-nums text-foreground outline-none',
            showUnit ? 'w-12' : 'w-11',
            'text-base',
          )}
        />
        {showUnit && (
          <span className="text-xs text-muted-foreground" aria-hidden="true">
            {unit}
          </span>
        )}
      </label>
      <button
        type="button"
        className={btn}
        onClick={() => onChange(clampQty(value + 1))}
        disabled={value >= BASKET_LIMITS.maxQty}
        aria-label={`Increase ${label}`}
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )
}
