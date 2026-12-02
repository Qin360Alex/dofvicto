'use client'

import { useId } from 'react'
import { cn } from '@/lib/utils'

/**
 * Accessible on/off row backed by a native checkbox (works inside plain <form action>).
 * Whole row is the tap target (≥ 44px).
 */
export function SwitchField({
  name,
  label,
  description,
  checked,
  defaultChecked,
  onChange,
  disabled,
  className,
}: {
  name?: string
  label: React.ReactNode
  description?: React.ReactNode
  checked?: boolean
  defaultChecked?: boolean
  onChange?: (checked: boolean) => void
  disabled?: boolean
  className?: string
}) {
  const id = useId()
  return (
    <label
      htmlFor={id}
      className={cn(
        'flex min-h-11 cursor-pointer items-start justify-between gap-4 rounded-xl border border-border bg-card px-3.5 py-3 transition-colors hover:bg-muted/30 has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50',
        disabled && 'cursor-not-allowed opacity-60',
        className,
      )}
    >
      <span className="min-w-0">
        <span className="block text-sm font-medium text-foreground">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-muted-foreground">{description}</span>}
      </span>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input
          id={id}
          type="checkbox"
          role="switch"
          name={name}
          className="peer sr-only"
          checked={checked}
          defaultChecked={defaultChecked}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.checked)}
        />
        <span
          className="h-6 w-11 rounded-full bg-muted-foreground/30 transition-colors peer-checked:bg-primary"
          aria-hidden="true"
        />
        <span
          className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-5"
          aria-hidden="true"
        />
      </span>
    </label>
  )
}
