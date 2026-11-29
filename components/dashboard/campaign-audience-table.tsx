import { Mail, MessageCircle, Users } from 'lucide-react'
import type { CampaignRow, OutreachContact } from '@/lib/campaign-types'
import { renderOutreachMessage, whatsappHrefForPhone } from '@/lib/whatsapp-outreach'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/dashboard/data-list'

/** Audience as a contact list — fits a half-width column on desktop and a phone screen alike. */
export function CampaignAudienceTable({
  campaign,
  audience,
}: {
  campaign: CampaignRow
  audience: OutreachContact[]
}) {
  if (audience.length === 0) {
    return <EmptyState icon={Users} title="No contacts in this segment" description="No matching customers or open leads yet." />
  }

  return (
    <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm" aria-label="Campaign audience">
      {audience.map((contact) => {
        const message = renderOutreachMessage(campaign.messageTemplate, {
          name: contact.name.split(' ')[0] || contact.name,
          product: '',
          campaign: campaign.name,
        })
        const wa = whatsappHrefForPhone(contact.phone, message)
        const mailto =
          contact.email && campaign.channel === 'email'
            ? `mailto:${contact.email}?subject=${encodeURIComponent(campaign.subject ?? campaign.name)}&body=${encodeURIComponent(message)}`
            : null

        return (
          <li key={`${contact.kind}-${contact.id}`} className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <p className="truncate font-medium">{contact.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {contact.phone} · <span className="capitalize">{contact.kind}</span> · {contact.segmentLabel}
              </p>
            </div>
            {campaign.channel === 'whatsapp' || !mailto ? (
              <Button
                nativeButton={false}
                render={<a href={wa} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${contact.name}`} />}
                size="sm"
                className="shrink-0"
              >
                <MessageCircle aria-hidden="true" />
                <span className="hidden sm:inline">WhatsApp</span>
              </Button>
            ) : (
              <Button
                nativeButton={false}
                render={<a href={mailto} aria-label={`Email ${contact.name}`} />}
                size="sm"
                variant="outline"
                className="shrink-0"
              >
                <Mail aria-hidden="true" />
                <span className="hidden sm:inline">Email</span>
              </Button>
            )}
          </li>
        )
      })}
    </ul>
  )
}
