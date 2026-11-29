'use client'

import Link from 'next/link'
import { useTransition } from 'react'
import { Phone, Mail, Package, Clock } from 'lucide-react'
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
import { telHref } from '@/components/dashboard/detail-header'
import { SELECT_CLASS } from '@/components/dashboard/form-styles'
import { cn } from '@/lib/utils'

function timeAgo(date: Date) {
  const diff = Date.now() - date.getTime()
  const mins = Math.max(0, Math.floor(diff / 60000))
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

  const sourceLabel = LEAD_SOURCE_LABELS[lead.source as LeadSource] ?? lead.source

  return (
    <article
      className={cn(
        'relative rounded-xl border border-border bg-card p-3.5 shadow-sm transition-all hover:border-primary/25 hover:shadow-md',
        pending && 'opacity-60',
      )}
    >
      <div className="mb-2 min-w-0">
        <Link
          href={`/dashboard/leads/${lead.id}`}
          className="font-medium text-foreground outline-none after:absolute after:inset-0 after:rounded-xl after:content-[''] hover:text-primary focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
        >
          {lead.name}
        </Link>
        <p className="mt-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">{sourceLabel}</p>
      </div>

      <div className="space-y-1 text-xs text-muted-foreground">
        <p className="flex items-center gap-1.5">
          <Phone className="h-3 w-3 shrink-0" aria-hidden="true" />
          <a href={telHref(lead.phone)} className="relative z-10 hover:text-primary hover:underline">
            {lead.phone}
          </a>
        </p>
        {lead.email && (
          <p className="flex items-center gap-1.5">
            <Mail className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span className="truncate">{lead.email}</span>
          </p>
        )}
        {lead.productInterest && (
          <p className="flex items-center gap-1.5">
            <Package className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span className="truncate">{lead.productInterest}</span>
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
        className={cn(SELECT_CLASS, 'relative z-10 mt-3 h-8 text-xs')}
        aria-label={`Move ${lead.name} to stage`}
      >
        {LEAD_STATUSES.map((s) => (
          <option key={s} value={s}>
            {s === lead.status ? LEAD_STATUS_LABELS[s] : `Move to ${LEAD_STATUS_LABELS[s]}`}
          </option>
        ))}
      </select>
    </article>
  )
}
