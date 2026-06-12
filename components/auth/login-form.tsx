'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Loader2, Mail, Lock, AlertCircle, Building2, ShoppingBag } from 'lucide-react'
import { signIn } from '@/lib/auth-client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

const ERROR_MESSAGES: Record<string, string> = {
  staff_only: 'This sign-in is for DOFVICTO staff. Switch to Customer login below.',
  customer_only: 'This area is for registered customers. Switch to Staff login below.',
  forbidden: 'You do not have permission to view that page.',
  invalid_credentials: 'Invalid email or password. Please try again.',
}

type LoginMode = 'staff' | 'customer'

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const urlError = searchParams.get('error')
  const callbackParam = searchParams.get('callbackUrl')

  const initialMode: LoginMode =
    callbackParam?.startsWith('/portal') || searchParams.get('mode') === 'customer'
      ? 'customer'
      : 'staff'

  const [mode, setMode] = useState<LoginMode>(initialMode)
  const callbackUrl = mode === 'customer' ? '/portal' : '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(
    urlError ? (ERROR_MESSAGES[urlError] ?? 'Something went wrong. Please try again.') : null,
  )
  const [loading, setLoading] = useState(false)

  function switchMode(next: LoginMode) {
    setMode(next)
    setError(null)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const result = await signIn.email({
        email: email.trim(),
        password,
        callbackURL: callbackUrl,
      })

      if (result.error) {
        setError(ERROR_MESSAGES.invalid_credentials)
        setLoading(false)
        return
      }

      router.push(callbackUrl)
      router.refresh()
    } catch {
      setError('Unable to sign in. Please check your connection and try again.')
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex rounded-xl border border-border bg-muted/30 p-1">
        <button
          type="button"
          onClick={() => switchMode('staff')}
          className={cn(
            'flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
            mode === 'staff'
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          <Building2 className="h-4 w-4" aria-hidden="true" />
          Staff
        </button>
        <button
          type="button"
          onClick={() => switchMode('customer')}
          className={cn(
            'flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
            mode === 'customer'
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          Customer
        </button>
      </div>

      <div className="space-y-2 text-center lg:text-left">
        <p className="text-sm font-semibold uppercase tracking-wider text-accent">
          {mode === 'staff' ? 'Staff portal' : 'Customer portal'}
        </p>
        <h2 className="font-heading text-3xl font-semibold tracking-tight text-foreground">
          Welcome back
        </h2>
        <p className="text-sm text-muted-foreground">
          {mode === 'staff'
            ? 'Sign in with your DOFVICTO team credentials'
            : 'Sign in to place orders and track deliveries'}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="email">Email address</Label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              placeholder={mode === 'staff' ? 'you@dofvicto.co.ke' : 'you@yourbusiness.com'}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 pl-10"
              disabled={loading}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 pl-10"
              disabled={loading}
            />
          </div>
        </div>

        <Button type="submit" className="h-11 w-full text-base" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Signing in…
            </>
          ) : mode === 'staff' ? (
            'Sign in to dashboard'
          ) : (
            'Sign in to portal'
          )}
        </Button>
      </form>

      <p className="text-center text-xs text-muted-foreground lg:text-left">
        {mode === 'staff' ? (
          <>
            Need access? Ask your Super Admin to create a staff account.{' '}
            <Link href="/" className="font-medium text-primary underline-offset-4 hover:underline">
              Visit our website
            </Link>
          </>
        ) : (
          <>
            Accounts are set up by our sales team.{' '}
            <Link href="/contact" className="font-medium text-primary underline-offset-4 hover:underline">
              Request access
            </Link>
            {' · '}
            <Link href="/" className="font-medium text-primary underline-offset-4 hover:underline">
              Public website
            </Link>
          </>
        )}
      </p>
    </div>
  )
}
