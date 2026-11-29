import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Mail, MessageCircle, MessageSquare, Package, Phone } from 'lucide-react'
import { leadWhatsAppHref } from '@/lib/whatsapp-outreach'
import { requireRole } from '@/lib/rbac'
import { getLeadById, getSalesTeam } from '@/lib/leads'
import {
  LEAD_STATUS_LABELS,
  LEAD_SOURCE_LABELS,
  LEAD_STATUS_COLORS,
  type LeadSource,
} from '@/lib/lead-types'
import { LeadDetailForm } from '@/components/dashboard/lead-detail-form'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { getTraceForLead } from '@/lib/ops-trace'
import { OpsTracePanel } from '@/components/dashboard/ops-trace-panel'

type Props = { params: Promise<{ id: string }> }

function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat('en-KE', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

export default async function LeadDetailPage({ params }: Props) {
  await requireRole(['super_admin', 'sales'])

  const { id } = await params
  const leadId = Number(id)
  if (!Number.isFinite(leadId)) notFound()

  const [lead, salesTeam, trace] = await Promise.all([
    getLeadById(leadId),
    getSalesTeam(),
    getTraceForLead(leadId),
  ])
  if (!lead || !trace) notFound()

  const sourceLabel = LEAD_SOURCE_LABELS[lead.source as LeadSource] ?? lead.source

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Button
        nativeButton={false}
        render={<Link href="/dashboard/leads" />}
        variant="ghost"
        size="sm"
        className="-ml-2 w-fit text-muted-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to pipeline
      </Button>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className={cn('font-normal', LEAD_STATUS_COLORS[lead.status])}
            >
              {LEAD_STATUS_LABELS[lead.status]}
            </Badge>
            <Badge variant="secondary" className="font-normal">
              {sourceLabel}
            </Badge>
          </div>
          <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
            {lead.name}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Received {formatDateTime(lead.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            nativeButton={false}
            render={
              <a
                href={leadWhatsAppHref({
                  phone: lead.phone,
                  name: lead.name,
                  productInterest: lead.productInterest,
                  assigneeName: lead.assigneeName,
                })}
                target="_blank"
                rel="noreferrer"
              />
            }
            size="sm"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            WhatsApp
          </Button>
          <Button
            nativeButton={false}
            render={<a href={`tel:${lead.phone.replace(/\s/g, '')}`} />}
            variant="outline"
            size="sm"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            Call
          </Button>
          {lead.email && (
            <Button
              nativeButton={false}
              render={<a href={`mailto:${lead.email}`} />}
              variant="outline"
              size="sm"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Email
            </Button>
          )}
        </div>
      </div>

      <OpsTracePanel trace={trace} />

      {lead.customerId && (
        <p className="text-sm text-muted-foreground">
          Customer record:{' '}
          <Link href={`/dashboard/customers/${lead.customerId}`} className="font-medium text-accent underline-offset-2 hover:underline">
            Open buyer hub
          </Link>
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Contact</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                {lead.phone}
              </p>
              {lead.email && (
                <p className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  {lead.email}
                </p>
              )}
              {lead.productInterest && (
                <p className="flex items-start gap-2">
                  <Package className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  {lead.productInterest}
                </p>
              )}
            </CardContent>
          </Card>

          {lead.message && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <MessageSquare className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  Original message
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm text-muted-foreground">{lead.message}</p>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="lg:col-span-3">
          <LeadDetailForm lead={lead} salesTeam={salesTeam} />
        </div>
      </div>
    </div>
  )
}
