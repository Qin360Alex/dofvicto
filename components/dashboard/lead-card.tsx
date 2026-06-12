'use client'

import Link from 'next/link'
import { useTransition } from 'react'
import { Phone, Mail, Package, Clock, ChevronRight } from 'lucide-react'
import { toast } from 'sonner'
import { updateLeadStatus } from '@/app/actions/leads'
import {
  LEAD_STATUSES,
  LEAD_STATUS_LABELS,
  LEAD_SOURCE_LABELS,
  type LeadRow,
  type LeadStatus,
  type LeadSource,
} from '@/lib/lead-types'
import { cn } from '@/lib/utils'

function timeAgo(date: Date) {
  const diff = Date.now() - date.getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

export function LeadCard({ lead }: { lead: LeadRow }) {
  const [pending, startTransition] = useTransition()

  function handleStatusChange(status: LeadStatus) {
    if (status === lead.status) return
    startTransition(async () => {
      const result = await updateLeadStatus(lead.id, status)
      if (result.success) toast.success(result.message)
      else toast.error(result.message)
    })
  }

  const sourceLabel =
    LEAD_SOURCE_LABELS[lead.source as LeadSource] ?? lead.source

  return (
    <article
      className={cn(
        'group rounded-xl border border-border bg-card p-3.5 shadow-sm transition-all hover:border-primary/25 hover:shadow-md',
        pending && 'opacity-60',
      )}
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <Link
            href={`/dashboard/leads/${lead.id}`}
            className="font-medium text-foreground hover:text-primary"
          >
            {lead.name}
          </Link>
          <p className="mt-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
            {sourceLabel}
          </p>
        </div>
        <Link
          href={`/dashboard/leads/${lead.id}`}
          className="shrink-0 rounded-lg p-1 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:bg-muted hover:text-primary"
          aria-label="View lead"
        >
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="space-y-1 text-xs text-muted-foreground">
        <p className="flex items-center gap-1.5">
          <Phone className="h-3 w-3 shrink-0" aria-hidden="true" />
          <a href={`tel:${lead.phone.replace(/\s/g, '')}`} className="hover:text-primary">
            {lead.phone}
          </a>
        </p>
        {lead.email && (
          <p className="flex items-center gap-1.5 truncate">
            <Mail className="h-3 w-3 shrink-0" aria-hidden="true" />
            {lead.email}
          </p>
        )}
        {lead.productInterest && (
          <p className="flex items-center gap-1.5">
            <Package className="h-3 w-3 shrink-0" aria-hidden="true" />
            {lead.productInterest}
          </p>
        )}
        <p className="flex items-center gap-1.5 pt-1">
          <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
          {timeAgo(new Date(lead.createdAt))}
        </p>
      </div>

      <select
        value={lead.status}
        onChange={(e) => handleStatusChange(e.target.value as LeadStatus)}
        disabled={pending}
        className="mt-3 h-7 w-full rounded-lg border border-input bg-background px-2 text-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
        aria-label="Move lead"
      >
        {LEAD_STATUSES.map((s) => (
          <option key={s} value={s}>
            → {LEAD_STATUS_LABELS[s]}
          </option>
        ))}
      </select>
    </article>
  )
}
