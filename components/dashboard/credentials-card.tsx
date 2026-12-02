'use client'

import { useState } from 'react'
import { Check, Copy, MailCheck, MailWarning, MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function useCopy(timeout = 1800) {
  const [copied, setCopied] = useState<string | null>(null)
  async function copy(text: string, key = 'default') {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // Older browsers / insecure origins
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      ta.remove()
    }
    setCopied(key)
    window.setTimeout(() => setCopied((c) => (c === key ? null : c)), timeout)
  }
  return { copied, copy }
}

/**
 * One-time display of sign-in details after inviting someone or resetting their password.
 * Lets the admin copy or WhatsApp the details if email delivery failed.
 */
export function CredentialsCard({
  name,
  email,
  password,
  role,
  loginUrl,
  emailSent,
  emailError,
  className,
}: {
  name: string
  email: string
  password: string
  role?: string
  loginUrl: string
  emailSent?: boolean
  emailError?: string
  className?: string
}) {
  const { copied, copy } = useCopy()
  const first = name.split(' ')[0] || name
  const message = [
    `Hi ${first}, your DOFVICTO staff account is ready${role ? ` (${role})` : ''}.`,
    `Sign in: ${loginUrl}`,
    `Email: ${email}`,
    `Temporary password: ${password}`,
    `You'll be asked to set your own password when you first sign in.`,
  ].join('\n')

  return (
    <div className={cn('overflow-hidden rounded-2xl border border-border bg-card shadow-sm', className)}>
      <div
        className={cn(
          'flex items-start gap-3 px-4 py-3 text-sm',
          emailSent ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-950',
        )}
        role="status"
      >
        {emailSent ? (
          <MailCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <MailWarning className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <div className="min-w-0">
          <p className="font-medium">{emailSent ? `Sign-in details emailed to ${email}` : 'Email not delivered'}</p>
          <p className="text-xs opacity-80">
            {emailSent
              ? 'Shown once for your records. They must set their own password at first sign-in.'
              : `Share these details another way. ${emailError ? `Reason: ${emailError}` : ''}`}
          </p>
        </div>
      </div>

      <dl className="divide-y divide-border text-sm">
        <Row label="Sign in at" value={loginUrl.replace(/^https?:\/\//, '')} />
        <Row label="Email" value={email} onCopy={() => copy(email, 'email')} copied={copied === 'email'} />
        <Row
          label="Temporary password"
          value={<span className="font-mono text-base font-semibold tracking-wide text-foreground">{password}</span>}
          onCopy={() => copy(password, 'pw')}
          copied={copied === 'pw'}
        />
      </dl>

      <div className="flex flex-col gap-2 border-t border-border bg-muted/30 p-3 sm:flex-row">
        <Button type="button" variant="outline" className="h-10 flex-1" onClick={() => copy(message, 'all')}>
          {copied === 'all' ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {copied === 'all' ? 'Copied' : 'Copy all details'}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-10 flex-1"
          nativeButton={false}
          render={<a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" />}
        >
          <MessageCircle aria-hidden="true" />
          Share on WhatsApp
        </Button>
      </div>
    </div>
  )
}

function Row({
  label,
  value,
  onCopy,
  copied,
}: {
  label: string
  value: React.ReactNode
  onCopy?: () => void
  copied?: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-2.5">
      <div className="min-w-0">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="truncate text-foreground">{value}</dd>
      </div>
      {onCopy && (
        <button
          type="button"
          onClick={onCopy}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          aria-label={`Copy ${label.toLowerCase()}`}
        >
          {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
        </button>
      )}
    </div>
  )
}
