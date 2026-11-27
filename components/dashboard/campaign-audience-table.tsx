import { Mail, MessageCircle } from 'lucide-react'
import type { CampaignRow } from '@/lib/campaign-types'
import type { OutreachContact } from '@/lib/campaign-types'
import { renderOutreachMessage, whatsappHrefForPhone } from '@/lib/whatsapp-outreach'
import { TableScroll } from '@/components/dashboard/table-scroll'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export function CampaignAudienceTable({
  campaign,
  audience,
}: {
  campaign: CampaignRow
  audience: OutreachContact[]
}) {
  if (audience.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-border bg-muted/20 px-4 py-10 text-center text-sm text-muted-foreground">
        No matching customers or open leads for this segment yet.
      </p>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <TableScroll>
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Segment</th>
              <th className="px-4 py-3 text-right">Reach out</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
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
                <tr key={`${contact.kind}-${contact.id}`} className="hover:bg-muted/20">
                  <td className="px-4 py-3">
                    <p className="font-medium">{contact.name}</p>
                    <p className="text-xs text-muted-foreground">{contact.phone}</p>
                  </td>
                  <td className="px-4 py-3 capitalize">{contact.kind}</td>
                  <td className="px-4 py-3">
                    <Badge variant="secondary" className="font-normal">
                      {contact.segmentLabel}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {campaign.channel === 'whatsapp' || !mailto ? (
                      <Button nativeButton={false} render={<a href={wa} target="_blank" rel="noreferrer" />} size="sm">
                        <MessageCircle className="h-4 w-4" />
                        WhatsApp
                      </Button>
                    ) : (
                      <Button nativeButton={false} render={<a href={mailto} />} size="sm" variant="outline">
                        <Mail className="h-4 w-4" />
                        Email
                      </Button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </TableScroll>
    </div>
  )
}