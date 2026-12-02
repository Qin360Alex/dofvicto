'use client'

import { useActionState, useEffect, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Save, Send } from 'lucide-react'
import { toast } from 'sonner'
import { saveAppSettings, type SettingsActionState } from '@/app/actions/settings'
import { sendTestEmail } from '@/app/actions/email'
import type { AppSettings } from '@/lib/settings-types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { SwitchField } from '@/components/ui/switch-field'

const initial: SettingsActionState = { success: false, message: '' }

export function TestEmailForm({ defaultTo }: { defaultTo: string }) {
  const router = useRouter()
  const [to, setTo] = useState(defaultTo)
  const [pending, startTransition] = useTransition()
  return (
    <form
      className="flex flex-col gap-2 sm:flex-row"
      onSubmit={(e) => {
        e.preventDefault()
        startTransition(async () => {
          const res = await sendTestEmail(to)
          if (res.success) toast.success(res.message, { duration: 7000 })
          else toast.error(res.message, { duration: 9000 })
          router.refresh()
        })
      }}
      data-guide="settings-test-email"
    >
      <Label htmlFor="test-to" className="sr-only">
        Send test to
      </Label>
      <Input id="test-to" type="email" value={to} onChange={(e) => setTo(e.target.value)} className="h-10 sm:flex-1" placeholder="you@example.com" />
      <Button type="submit" variant="outline" className="h-10" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Send aria-hidden="true" />}
        Send test email
      </Button>
    </form>
  )
}

export function EmailOptionsForm({ settings, fallbackDigestTo }: { settings: AppSettings; fallbackDigestTo: string }) {
  const [state, action, pending] = useActionState(saveAppSettings, initial)
  const [digest, setDigest] = useState(settings.email.dailyDigest)

  useEffect(() => {
    if (!state.message) return
    if (state.success) toast.success(state.message)
    else toast.error(state.message)
  }, [state])

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="sections" value="email" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="replyTo">Replies go to</Label>
          <Input
            id="replyTo"
            name="replyTo"
            type="email"
            defaultValue={settings.email.replyTo}
            placeholder="accounts@dofvicto.co.ke"
            aria-invalid={state.field === 'replyTo' || undefined}
          />
          <p className="text-xs text-muted-foreground">When a buyer hits “Reply” on an invoice email.</p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="accountsCopy">Copy every invoice to (BCC)</Label>
          <Input
            id="accountsCopy"
            name="accountsCopy"
            defaultValue={settings.email.accountsCopy}
            placeholder="accounts@dofvicto.co.ke"
            aria-invalid={state.field === 'accountsCopy' || undefined}
          />
          <p className="text-xs text-muted-foreground">Keeps a copy of everything sent in your own mailbox.</p>
        </div>
      </div>
      <SwitchField
        name="dailyDigest"
        checked={digest}
        onChange={setDigest}
        label="Morning digest email"
        description="Every morning at 7:00: invoices waiting for eTIMS, overdue payments and any emails that failed."
      />
      {digest && (
        <div className="space-y-1.5">
          <Label htmlFor="digestTo">Send the digest to</Label>
          <Input
            id="digestTo"
            name="digestTo"
            defaultValue={settings.email.digestTo}
            placeholder={fallbackDigestTo}
            aria-invalid={state.field === 'digestTo' || undefined}
          />
          <p className="text-xs text-muted-foreground">Leave blank to use {fallbackDigestTo}.</p>
        </div>
      )}
      {!digest && <input type="hidden" name="digestTo" value={settings.email.digestTo} />}
      <Button type="submit" className="h-10" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Save aria-hidden="true" />}
        Save email options
      </Button>
    </form>
  )
}
