'use client'

import Link from 'next/link'
import { Megaphone } from 'lucide-react'
import type { LeadRow } from '@/lib/lead-types'
import {
  LEAD_STATUS_LABELS,
  LEAD_SOURCE_LABELS,
  LEAD_STATUS_COLORS,
  type LeadSource,
} from '@/lib/lead-types'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { TableScroll } from '@/components/dashboard/table-scroll'

function formatDate(date: Date) {
  return new Intl.DateTimeFormat('en-KE', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

export function LeadsList({ leads }: { leads: LeadRow[] }) {
  if (leads.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-16 text-center">
        <Megaphone className="mb-3 h-10 w-10 text-muted-foreground/50" aria-hidden="true" />
        <p className="font-medium text-foreground">Pipeline is empty</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Website quote requests and manual leads will appear here.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <TableScroll>
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-3">Lead</th>
              <th className="px-4 py-3">Interest</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Assigned</th>
              <th className="px-4 py-3">Received</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {leads.map((lead) => (
              <tr key={lead.id} className="transition-colors hover:bg-muted/20">
                <td className="px-4 py-3">
                  <Link
                    href={`/dashboard/leads/${lead.id}`}
                    className="font-medium text-foreground hover:text-primary"
                  >
                    {lead.name}
                  </Link>
                  <p className="text-xs text-muted-foreground">{lead.phone}</p>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {lead.productInterest ?? '—'}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {LEAD_SOURCE_LABELS[lead.source as LeadSource] ?? lead.source}
                </td>
                <td className="px-4 py-3">
                  <Badge
                    variant="outline"
                    className={cn('font-normal', LEAD_STATUS_COLORS[lead.status])}
                  >
                    {LEAD_STATUS_LABELS[lead.status]}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {lead.assigneeName ?? '—'}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {formatDate(lead.createdAt)}
                </td>
                <td className="px-4 py-3 text-right">
                  <Button
                    nativeButton={false}
                    render={<Link href={`/dashboard/leads/${lead.id}`} />}
                    variant="ghost"
                    size="sm"
                  >
                    Open
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableScroll>
    </div>
  )
}
