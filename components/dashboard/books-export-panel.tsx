'use client'

import { useState } from 'react'
import { CalendarRange } from 'lucide-react'
import { ExportCard } from '@/components/dashboard/export-card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

function presets() {
  const now = new Date()
  const y = now.getFullYear()
  const m = now.getMonth()
  return [
    { id: 'all', label: 'All dates', from: '', to: '' },
    { id: 'month', label: 'This month', from: iso(new Date(y, m, 1)), to: iso(now) },
    { id: 'last', label: 'Last month', from: iso(new Date(y, m - 1, 1)), to: iso(new Date(y, m, 0)) },
    { id: 'quarter', label: 'This quarter', from: iso(new Date(y, Math.floor(m / 3) * 3, 1)), to: iso(now) },
    { id: 'year', label: 'This year', from: iso(new Date(y, 0, 1)), to: iso(now) },
  ]
}

export function BooksExportPanel({ exports }: { exports: { type: string; label: string; hint: string }[] }) {
  const all = presets()
  const [from, setFrom] = useState(all[1]!.from)
  const [to, setTo] = useState(all[1]!.to)
  const range = `${from ? `&from=${from}` : ''}${to ? `&to=${to}` : ''}`

  return (
    <div className="space-y-4">
      <div className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-sm">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <CalendarRange className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          Period
        </p>
        <div className="flex flex-wrap gap-1.5">
          {all.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setFrom(p.from)
                setTo(p.to)
              }}
              className={cn(
                'inline-flex h-9 items-center rounded-full border px-3 text-xs font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                from === p.from && to === p.to ? 'border-primary bg-primary/5 text-primary' : 'border-border hover:bg-muted',
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 sm:max-w-md">
          <div className="space-y-1">
            <Label htmlFor="exp-from" className="text-xs">
              From
            </Label>
            <Input id="exp-from" type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} className="h-10" />
          </div>
          <div className="space-y-1">
            <Label htmlFor="exp-to" className="text-xs">
              To
            </Label>
            <Input id="exp-to" type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} className="h-10" />
          </div>
        </div>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        {exports.map((ex) => (
          <ExportCard key={ex.type} href={`/api/books/export?type=${ex.type}${range}`} label={ex.label} hint={ex.hint} />
        ))}
      </div>
    </div>
  )
}
