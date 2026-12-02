'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Loader2, Mail, Lock, AlertCircle } from 'lucide-react'
import { authClient, signIn } from '@/lib/auth-client'
import { resolvePostLoginPath } from '@/lib/auth-routing'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const ERROR_MESSAGES: Record<string, string> = {
  staff_only: 'This account cannot access that area. You were redirected to your workspace.',
  customer_only: 'This account cannot access that area. You were redirected to your workspace.',
  forbidden: 'You do not have permission to view that page.',
  invalid_credentials: 'Invalid email or password. Please try again.',
}

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const urlError = searchParams.get('error')
  const callbackParam = searchParams.get('callbackUrl')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(
    urlError ? (ERROR_MESSAGES[urlError] ?? 'Something went wrong. Please try again.') : null,
  )
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const result = await signIn.email({
        email: email.trim(),
        password,
      })

      if (result.error) {
        setError(ERROR_MESSAGES.invalid_credentials)
        setLoading(false)
        return
      }

      const session = await authClient.getSession()
      const sessionUser = session.data?.user as { role?: string; mustChangePassword?: boolean } | undefined
      const role = sessionUser?.role
      const destination = resolvePostLoginPath(role, callbackParam)

      if (sessionUser?.mustChangePassword) {
        router.push(`/change-password?callbackUrl=${encodeURIComponent(destination)}`)
        router.refresh()
        return
      }

      router.push(destination)
      router.refresh()
    } catch {
      setError('Unable to sign in. Please check your connection and try again.')
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2 text-center lg:text-left">
        <p className="text-sm font-semibold uppercase tracking-wider text-accent">Sign in</p>
        <h2 className="font-heading text-3xl font-semibold tracking-tight text-foreground">Welcome back</h2>
        <p className="text-sm text-muted-foreground">
          One login for staff and customers — we route you to the right dashboard automatically.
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
              placeholder="you@example.com"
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
          ) : (
            'Continue'
          )}
        </Button>
      </form>

      <p className="text-center text-xs text-muted-foreground lg:text-left">
        Staff need an account from your Super Admin. Customers are set up by sales.{' '}
        <Link href="/" className="inline-block py-2.5 font-medium text-primary underline-offset-4 hover:underline">
          Back to website
        </Link>
        {' · '}
        <Link href="/contact" className="inline-block py-2.5 font-medium text-primary underline-offset-4 hover:underline">
          Request access
        </Link>
      </p>
    </div>
  )
}