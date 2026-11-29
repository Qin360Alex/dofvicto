'use client'

import Link from 'next/link'
import { Megaphone, Package, Phone } from 'lucide-react'
import type { LeadRow } from '@/lib/lead-types'
import { LEAD_STATUS_LABELS, LEAD_SOURCE_LABELS, LEAD_STATUS_TONE, type LeadSource } from '@/lib/lead-types'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/dashboard/status-badge'
import {
  DesktopTable,
  EmptyState,
  MobileList,
  MobileListItem,
  TBODY,
  TD,
  TH,
  THEAD_ROW,
  TR,
} from '@/components/dashboard/data-list'
import { telHref } from '@/components/dashboard/detail-header'
import { cn } from '@/lib/utils'

function formatDate(date: Date) {
  return new Intl.DateTimeFormat('en-KE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(
    new Date(date),
  )
}

export function LeadsList({ leads, emptyLabel }: { leads: LeadRow[]; emptyLabel?: string }) {
  if (leads.length === 0) {
    return (
      <EmptyState
        icon={Megaphone}
        title={emptyLabel ?? 'Pipeline is empty'}
        description={emptyLabel ? undefined : 'Website quote requests and manual leads will appear here.'}
      />
    )
  }

  return (
    <>
      <MobileList label="Leads">
        {leads.map((lead) => (
          <MobileListItem
            key={lead.id}
            href={`/dashboard/leads/${lead.id}`}
            title={lead.name}
            subtitle={lead.productInterest ?? LEAD_SOURCE_LABELS[lead.source as LeadSource] ?? lead.source}
            badge={<StatusBadge tone={LEAD_STATUS_TONE[lead.status]}>{LEAD_STATUS_LABELS[lead.status]}</StatusBadge>}
            meta={
              <>
                <span>{formatDate(lead.createdAt)}</span>
                {lead.assigneeName && <span>· {lead.assigneeName}</span>}
              </>
            }
            extra={
              <a
                href={telHref(lead.phone)}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <Phone className="h-4 w-4 text-leaf" aria-hidden="true" />
                Call {lead.phone}
              </a>
            }
          />
        ))}
      </MobileList>

      <DesktopTable>
        <table className="w-full min-w-180 text-sm">
          <thead>
            <tr className={THEAD_ROW}>
              <th className={TH}>Lead</th>
              <th className={TH}>Interest</th>
              <th className={TH}>Source</th>
              <th className={TH}>Status</th>
              <th className={TH}>Assigned</th>
              <th className={TH}>Received</th>
              <th className={cn(TH, 'text-right')}>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className={TBODY}>
            {leads.map((lead) => (
              <tr key={lead.id} className={TR}>
                <td className={TD}>
                  <Link href={`/dashboard/leads/${lead.id}`} className="font-medium text-foreground hover:text-primary hover:underline">
                    {lead.name}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    <a href={telHref(lead.phone)} className="hover:underline">
                      {lead.phone}
                    </a>
                  </p>
                </td>
                <td className={cn(TD, 'text-muted-foreground')}>
                  {lead.productInterest ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Package className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {lead.productInterest}
                    </span>
                  ) : (
                    '—'
                  )}
                </td>
                <td className={cn(TD, 'text-muted-foreground')}>{LEAD_SOURCE_LABELS[lead.source as LeadSource] ?? lead.source}</td>
                <td className={TD}>
                  <StatusBadge tone={LEAD_STATUS_TONE[lead.status]}>{LEAD_STATUS_LABELS[lead.status]}</StatusBadge>
                </td>
                <td className={cn(TD, 'text-muted-foreground')}>{lead.assigneeName ?? '—'}</td>
                <td className={cn(TD, 'whitespace-nowrap text-muted-foreground')}>{formatDate(lead.createdAt)}</td>
                <td className={cn(TD, 'text-right')}>
                  <Button nativeButton={false} render={<Link href={`/dashboard/leads/${lead.id}`} />} variant="ghost" size="sm">
                    Open
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </DesktopTable>
    </>
  )
}
