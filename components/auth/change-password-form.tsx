'use client'

import { useActionState, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { AlertCircle, ArrowLeft, Check, Eye, EyeOff, KeyRound, Loader2, LogOut, ShieldCheck } from 'lucide-react'
import { changeOwnPassword, type ChangePasswordState } from '@/app/actions/account'
import { signOut } from '@/lib/auth-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

const initial: ChangePasswordState = { success: false, message: '' }

const STRENGTH_LABELS = ['', 'Too weak', 'Fair', 'Good', 'Strong'] as const

function strength(pw: string): { score: number; label: string } {
  if (!pw) return { score: 0, label: '' }
  if (pw.length < 8) return { score: 1, label: STRENGTH_LABELS[1] }
  let score = 1
  if (pw.length >= 12) score++
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++
  if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score++
  score = Math.min(4, score)
  return { score, label: STRENGTH_LABELS[score]! }
}

const BAR_TONE = ['bg-border', 'bg-red-500', 'bg-amber-500', 'bg-lime-600', 'bg-emerald-600']

export function ChangePasswordForm({
  forced,
  name,
  email,
  callbackUrl,
  backHref,
}: {
  forced: boolean
  name: string
  email: string
  callbackUrl: string
  backHref: string
}) {
  const router = useRouter()
  const [state, action, pending] = useActionState(changeOwnPassword, initial)
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const s = strength(next)
  const rules = [
    { ok: next.length >= 8, label: 'At least 8 characters' },
    { ok: /[a-z]/.test(next) && /[A-Z]/.test(next), label: 'Upper and lower case letters' },
    { ok: /\d/.test(next), label: 'At least one number' },
    { ok: next.length > 0 && next === confirm, label: 'Both new passwords match' },
  ]

  async function handleSignOut() {
    setSigningOut(true)
    try {
      await signOut()
      router.push('/login')
      router.refresh()
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div className="space-y-7">
      {!forced && (
        <Link
          href={backHref}
          className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to dashboard
        </Link>
      )}

      <div className="space-y-2 text-center lg:text-left">
        <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/15 text-primary lg:mx-0">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
        </span>
        <p className="text-sm font-semibold uppercase tracking-wider text-accent">{forced ? 'One last step' : 'Account security'}</p>
        <h2 className="font-heading text-3xl font-semibold tracking-tight text-foreground">
          {forced ? `Welcome, ${name.split(' ')[0]}` : 'Change your password'}
        </h2>
        <p className="text-sm text-muted-foreground">
          {forced
            ? 'You signed in with a temporary password. Choose your own password to continue — only you will know it.'
            : `Signed in as ${email}. You'll stay signed in here; other devices will be signed out.`}
        </p>
      </div>

      {state.message && !state.success && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{state.message}</span>
        </div>
      )}

      <form action={action} className="space-y-5">
        <input type="hidden" name="callbackUrl" value={callbackUrl} />
        {/* Helps password managers save the new credential against the right account. */}
        <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />

        <div className="space-y-2">
          <Label htmlFor="currentPassword">{forced ? 'Temporary password (from your email)' : 'Current password'}</Label>
          <Input
            id="currentPassword"
            name="currentPassword"
            type={show ? 'text' : 'password'}
            autoComplete="current-password"
            required
            className="h-11"
            aria-invalid={state.field === 'current' || undefined}
            disabled={pending}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="newPassword">New password</Label>
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              className="inline-flex min-h-8 items-center gap-1 rounded-md px-1.5 text-xs font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {show ? <EyeOff className="h-3.5 w-3.5" aria-hidden="true" /> : <Eye className="h-3.5 w-3.5" aria-hidden="true" />}
              {show ? 'Hide' : 'Show'} passwords
            </button>
          </div>
          <Input
            id="newPassword"
            name="newPassword"
            type={show ? 'text' : 'password'}
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={128}
            value={next}
            onChange={(e) => setNext(e.target.value)}
            className="h-11"
            aria-invalid={state.field === 'next' || undefined}
            aria-describedby="pw-strength"
            disabled={pending}
          />
          <div id="pw-strength" className="space-y-1.5" aria-live="polite">
            <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
              {[1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  className={cn('h-1.5 rounded-full transition-colors', i <= s.score ? BAR_TONE[s.score] : 'bg-border')}
                />
              ))}
            </div>
            {s.label && <p className="text-xs text-muted-foreground">Strength: {s.label}</p>}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm new password</Label>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type={show ? 'text' : 'password'}
            autoComplete="new-password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="h-11"
            aria-invalid={state.field === 'confirm' || undefined}
            disabled={pending}
          />
        </div>

        <ul className="grid gap-1.5 rounded-xl border border-border bg-muted/30 p-3 text-sm sm:grid-cols-2">
          {rules.map((r) => (
            <li key={r.label} className={cn('flex items-center gap-2', r.ok ? 'text-foreground' : 'text-muted-foreground')}>
              <span
                className={cn(
                  'flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border',
                  r.ok ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-border',
                )}
                aria-hidden="true"
              >
                {r.ok && <Check className="h-3 w-3" />}
              </span>
              <span>
                {r.label}
                <span className="sr-only">{r.ok ? ' (done)' : ' (not yet)'}</span>
              </span>
            </li>
          ))}
        </ul>

        <Button type="submit" className="h-11 w-full text-base" disabled={pending || next.length < 8 || next !== confirm}>
          {pending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Saving…
            </>
          ) : (
            <>
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              {forced ? 'Set password & continue' : 'Change password'}
            </>
          )}
        </Button>
      </form>

      {forced && (
        <p className="text-center text-xs text-muted-foreground lg:text-left">
          Not {name.split(' ')[0]}?{' '}
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="inline-flex items-center gap-1 py-2 font-medium text-primary underline-offset-4 hover:underline disabled:opacity-60"
          >
            {signingOut ? <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" /> : <LogOut className="h-3 w-3" aria-hidden="true" />}
            Sign out
          </button>
        </p>
      )}
    </div>
  )
}
