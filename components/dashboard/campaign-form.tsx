'use client'

import { useActionState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { saveCampaign, type CampaignActionState } from '@/app/actions/campaigns'
import type { CampaignRow } from '@/lib/campaign-types'
import {
  CAMPAIGN_CHANNELS,
  CAMPAIGN_CHANNEL_LABELS,
  CAMPAIGN_SEGMENTS,
  CAMPAIGN_SEGMENT_LABELS,
  CAMPAIGN_STATUSES,
  CAMPAIGN_STATUS_LABELS,
} from '@/lib/campaign-types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

const initial: CampaignActionState = { success: false, message: '' }

const DEFAULT_TEMPLATE = `Hello {{name}},

{{company}} has fresh stock this week{{product}}.

Reply here if you would like today's prices and delivery slot.`

export function CampaignForm({ campaign }: { campaign?: CampaignRow }) {
  const router = useRouter()
  const [state, action, pending] = useActionState(saveCampaign, initial)

  useEffect(() => {
    if (!state.message) return
    if (state.success) {
      toast.success(state.message)
      if (state.campaignId && !campaign) {
        router.push(`/dashboard/campaigns/${state.campaignId}`)
      }
    } else toast.error(state.message)
  }, [state, campaign, router])

  return (
    <form action={action} className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-sm">
      {campaign && <input type="hidden" name="id" value={campaign.id} />}

      <div className="grid gap-2">
        <Label htmlFor="name">Campaign name *</Label>
        <Input id="name" name="name" required defaultValue={campaign?.name ?? ''} placeholder="March wholesale promo" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="segment">Audience</Label>
          <select
            id="segment"
            name="segment"
            defaultValue={campaign?.segment ?? 'all'}
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
          >
            {CAMPAIGN_SEGMENTS.map((s) => (
              <option key={s} value={s}>
                {CAMPAIGN_SEGMENT_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="channel">Channel</Label>
          <select
            id="channel"
            name="channel"
            defaultValue={campaign?.channel ?? 'whatsapp'}
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
          >
            {CAMPAIGN_CHANNELS.map((c) => (
              <option key={c} value={c}>
                {CAMPAIGN_CHANNEL_LABELS[c]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="status">Status</Label>
        <select
          id="status"
          name="status"
          defaultValue={campaign?.status ?? 'draft'}
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
        >
          {CAMPAIGN_STATUSES.map((s) => (
            <option key={s} value={s}>
              {CAMPAIGN_STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="subject">Email subject (if email)</Label>
        <Input id="subject" name="subject" defaultValue={campaign?.subject ?? ''} placeholder="Fresh arrivals this week" />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="messageTemplate">Message *</Label>
        <Textarea
          id="messageTemplate"
          name="messageTemplate"
          required
          rows={8}
          defaultValue={campaign?.messageTemplate ?? DEFAULT_TEMPLATE}
          className="font-mono text-xs"
        />
        <p className="text-xs text-muted-foreground">
          Placeholders: <code className="text-foreground">{'{{name}}'}</code>, <code className="text-foreground">{'{{product}}'}</code>,{' '}
          <code className="text-foreground">{'{{company}}'}</code>, <code className="text-foreground">{'{{campaign}}'}</code>
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="startsAt">Starts</Label>
          <Input
            id="startsAt"
            name="startsAt"
            type="datetime-local"
            defaultValue={
              campaign?.startsAt ? new Date(campaign.startsAt).toISOString().slice(0, 16) : ''
            }
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="endsAt">Ends</Label>
          <Input
            id="endsAt"
            name="endsAt"
            type="datetime-local"
            defaultValue={campaign?.endsAt ? new Date(campaign.endsAt).toISOString().slice(0, 16) : ''}
          />
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="notes">Internal notes</Label>
        <Textarea id="notes" name="notes" rows={2} defaultValue={campaign?.notes ?? ''} />
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {campaign ? 'Save campaign' : 'Create campaign'}
      </Button>
    </form>
  )
}