'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Check, ChevronsUpDown, Plus, Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'

export type ComboOption = {
  value: string
  label: string
  /** Second line (segment, location, stock…). */
  hint?: string
  /** Right-aligned detail (price, balance…). */
  meta?: string
  /** Extra words to match when searching. */
  keywords?: string
}

function score(o: ComboOption, q: string): number {
  if (!q) return 1
  const label = o.label.toLowerCase()
  const hay = `${label} ${o.hint ?? ''} ${o.keywords ?? ''}`.toLowerCase()
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean)
  if (!terms.every((t) => hay.includes(t))) return 0
  if (label.startsWith(terms[0]!)) return 3
  if (label.split(/\s+/).some((w) => w.startsWith(terms[0]!))) return 2
  return 1
}

/**
 * Searchable select for long lists (customers, suppliers). Type to filter, arrows + Enter to pick,
 * optional "create new" row. Submits through a hidden input named `name`.
 */
export function Combobox({
  id,
  name,
  options,
  value,
  onChange,
  placeholder = 'Search…',
  emptyText = 'No matches',
  required,
  disabled,
  createLabel,
  onCreate,
  invalid,
  className,
}: {
  id?: string
  name?: string
  options: ComboOption[]
  value: string
  onChange: (value: string) => void
  placeholder?: string
  emptyText?: string
  required?: boolean
  disabled?: boolean
  /** e.g. "Add new customer" — shown at the bottom of the list. */
  createLabel?: string
  onCreate?: (typed: string) => void
  invalid?: boolean
  className?: string
}) {
  const autoId = useId()
  const inputId = id ?? autoId
  const listId = `${inputId}-list`
  const wrapRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  const selected = options.find((o) => o.value === value)
  const results = useMemo(() => {
    const q = query.trim()
    return options
      .map((o) => ({ o, s: score(o, q) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 60)
      .map((x) => x.o)
  }, [options, query])
  const showCreate = Boolean(onCreate && createLabel)
  const total = results.length + (showCreate ? 1 : 0)

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  function openList() {
    if (disabled) return
    setQuery('')
    setActive(Math.max(0, results.findIndex((o) => o.value === value)))
    setOpen(true)
  }

  function choose(o: ComboOption) {
    onChange(o.value)
    setOpen(false)
    setQuery('')
    inputRef.current?.blur()
  }

  function onKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (!open) openList()
      else setActive((a) => Math.min(total - 1, a + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(0, a - 1))
    } else if (e.key === 'Enter') {
      if (!open) return
      e.preventDefault()
      if (active < results.length) choose(results[active]!)
      else if (showCreate) {
        setOpen(false)
        onCreate!(query.trim())
      }
    } else if (e.key === 'Escape') {
      setOpen(false)
    } else if (e.key === 'Tab') {
      setOpen(false)
    }
  }

  return (
    <div ref={wrapRef} className={cn('relative', className)}>
      {name && <input type="hidden" name={name} value={value} required={required} />}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <input
          ref={inputRef}
          id={inputId}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-invalid={invalid || undefined}
          aria-activedescendant={open && total > 0 ? `${listId}-${active}` : undefined}
          autoComplete="off"
          spellCheck={false}
          disabled={disabled}
          value={open ? query : (selected?.label ?? '')}
          placeholder={selected && open ? selected.label : placeholder}
          onFocus={openList}
          onClick={() => !open && openList()}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
            if (!open) setOpen(true)
          }}
          onKeyDown={onKey}
          className={cn(
            'flex h-10 w-full rounded-lg border border-input bg-background pr-16 pl-9 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive',
            !open && selected && 'font-medium',
          )}
        />
        <span className="absolute inset-y-0 right-1 flex items-center gap-0.5">
          {selected && !disabled && !required && (
            <button
              type="button"
              tabIndex={-1}
              onClick={() => onChange('')}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label="Clear selection"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            tabIndex={-1}
            disabled={disabled}
            onClick={() => (open ? setOpen(false) : (inputRef.current?.focus(), openList()))}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted"
            aria-label={open ? 'Close list' : 'Open list'}
          >
            <ChevronsUpDown className="h-4 w-4" />
          </button>
        </span>
      </div>

      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          className="absolute z-50 mt-1.5 max-h-[min(22rem,60svh)] w-full overflow-y-auto overscroll-contain rounded-xl border border-border bg-card p-1 shadow-xl"
        >
          {results.length === 0 && !showCreate && <li className="px-3 py-3 text-sm text-muted-foreground">{emptyText}</li>}
          {results.map((o, i) => {
            const isSel = o.value === value
            return (
              <li
                key={o.value}
                id={`${listId}-${i}`}
                data-index={i}
                role="option"
                aria-selected={isSel}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => choose(o)}
                onMouseMove={() => setActive(i)}
                className={cn(
                  'flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm',
                  i === active ? 'bg-muted' : '',
                )}
              >
                <Check className={cn('h-4 w-4 shrink-0 text-primary', isSel ? 'opacity-100' : 'opacity-0')} aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{o.label}</span>
                  {o.hint && <span className="block truncate text-xs text-muted-foreground">{o.hint}</span>}
                </span>
                {o.meta && <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{o.meta}</span>}
              </li>
            )
          })}
          {showCreate && (
            <li
              id={`${listId}-${results.length}`}
              data-index={results.length}
              role="option"
              aria-selected={false}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => {
                setOpen(false)
                onCreate!(query.trim())
              }}
              onMouseMove={() => setActive(results.length)}
              className={cn(
                'mt-1 flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border-t border-border px-3 py-2 text-sm font-medium text-primary',
                active === results.length ? 'bg-primary/5' : '',
              )}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {createLabel}
              {query.trim() && <span className="truncate font-normal text-muted-foreground">“{query.trim()}”</span>}
            </li>
          )}
        </ul>
      )}
    </div>
  )
}
