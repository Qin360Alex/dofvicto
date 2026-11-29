import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Mail, MessageCircle, MessageSquare, Package, Phone, Users } from 'lucide-react'
import { leadWhatsAppHref } from '@/lib/whatsapp-outreach'
import { requireRole } from '@/lib/rbac'
import { getLeadById, getSalesTeam } from '@/lib/leads'
import { LEAD_STATUS_LABELS, LEAD_SOURCE_LABELS, LEAD_STATUS_TONE, type LeadSource } from '@/lib/lead-types'
import { LeadDetailForm } from '@/components/dashboard/lead-detail-form'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DetailHeader, telHref } from '@/components/dashboard/detail-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
  const session = await requireRole(['super_admin', 'sales'])

  const { id } = await params
  const leadId = Number(id)
  if (!Number.isFinite(leadId)) notFound()

  const [lead, salesTeam, trace] = await Promise.all([getLeadById(leadId), getSalesTeam(), getTraceForLead(leadId)])
  if (!lead || !trace) notFound()

  const sourceLabel = LEAD_SOURCE_LABELS[lead.source as LeadSource] ?? lead.source
  const whatsapp = leadWhatsAppHref({
    phone: lead.phone,
    name: lead.name,
    productInterest: lead.productInterest,
    assigneeName: lead.assigneeName,
  })

  return (
    <div className="mx-auto max-w-4xl space-y-5 sm:space-y-6">
      <DetailHeader
        backHref="/dashboard/leads"
        backLabel="Back to leads"
        badge={
          <>
            <StatusBadge tone={LEAD_STATUS_TONE[lead.status]}>{LEAD_STATUS_LABELS[lead.status]}</StatusBadge>
            <span className="inline-flex h-6 items-center rounded-full border border-border bg-muted/60 px-2.5 text-xs font-medium text-muted-foreground">
              {sourceLabel}
            </span>
          </>
        }
        title={lead.name}
        actions={
          <div className="grid w-full grid-cols-3 gap-2 sm:flex sm:w-auto">
            <Button nativeButton={false} render={<a href={whatsapp} target="_blank" rel="noreferrer" />}>
              <MessageCircle aria-hidden="true" />
              WhatsApp
            </Button>
            <Button nativeButton={false} render={<a href={telHref(lead.phone)} />} variant="outline">
              <Phone aria-hidden="true" />
              Call
            </Button>
            {lead.email && (
              <Button nativeButton={false} render={<a href={`mailto:${lead.email}`} />} variant="outline">
                <Mail aria-hidden="true" />
                Email
              </Button>
            )}
          </div>
        }
      >
        <p>Received {formatDateTime(lead.createdAt)}</p>
        {lead.customerId && (
          <p>
            <Link
              href={`/dashboard/customers/${lead.customerId}`}
              className="inline-flex items-center gap-1.5 font-medium text-leaf underline-offset-2 hover:underline"
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              Open customer record
            </Link>
          </p>
        )}
      </DetailHeader>

      <div className="grid gap-5 sm:gap-6 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Contact</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <a href={telHref(lead.phone)} className="underline-offset-2 hover:underline">
                  {lead.phone}
                </a>
              </p>
              {lead.email && (
                <p className="flex items-center gap-2">
                  <Mail className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <a href={`mailto:${lead.email}`} className="truncate underline-offset-2 hover:underline">
                    {lead.email}
                  </a>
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

      <OpsTracePanel trace={trace} role={session.role} />
    </div>
  )
}
