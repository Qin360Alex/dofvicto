'use client'

import { useState, useTransition } from 'react'
import { KeyRound, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { resetUserPassword, type ResetPasswordState } from '@/app/actions/users'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { CredentialsCard } from '@/components/dashboard/credentials-card'

export function ResetPasswordButton({
  userId,
  name,
  email,
  loginUrl,
}: {
  userId: string
  name: string
  email: string
  loginUrl: string
}) {
  const [open, setOpen] = useState(false)
  const [pending, startTransition] = useTransition()
  const [result, setResult] = useState<ResetPasswordState | null>(null)

  function close(next: boolean) {
    setOpen(next)
    if (!next) setResult(null)
  }

  function confirm() {
    startTransition(async () => {
      const res = await resetUserPassword(userId)
      if (!res.success) {
        toast.error(res.message)
        return
      }
      setResult(res)
      if (res.emailSent) toast.success(`New sign-in details emailed to ${email}`)
      else toast.warning('Password reset — email not delivered, share it manually')
    })
  }

  return (
    <>
      <Button type="button" variant="outline" size="sm" className="h-9 sm:h-8" onClick={() => setOpen(true)} data-guide="team-reset-password">
        <KeyRound aria-hidden="true" />
        Reset password
      </Button>

      <Dialog
        open={open}
        onOpenChange={close}
        dismissible={!pending}
        size="sm"
        title={result ? 'New sign-in details' : `Reset ${name.split(' ')[0]}'s password?`}
        description={
          result
            ? undefined
            : `We'll create a new temporary password, sign ${name.split(' ')[0]} out on every device, and email the details to ${email}.`
        }
        footer={
          result ? (
            <Button type="button" onClick={() => close(false)} className="h-10">
              Done
            </Button>
          ) : (
            <>
              <Button type="button" variant="outline" className="h-10" onClick={() => close(false)} disabled={pending}>
                Cancel
              </Button>
              <Button type="button" className="h-10" onClick={confirm} disabled={pending}>
                {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <KeyRound aria-hidden="true" />}
                {pending ? 'Resetting…' : 'Reset & email'}
              </Button>
            </>
          )
        }
      >
        {result?.credentials && (
          <CredentialsCard
            name={result.credentials.name}
            email={result.credentials.email}
            password={result.credentials.password}
            loginUrl={loginUrl}
            emailSent={result.emailSent}
            emailError={result.emailSent ? undefined : result.message}
          />
        )}
      </Dialog>
    </>
  )
}
