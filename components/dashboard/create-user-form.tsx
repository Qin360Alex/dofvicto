'use client'

import { useActionState, useEffect, useRef, useState, useTransition } from 'react'
import { Eye, EyeOff, Loader2, Mail, RefreshCw, UserPlus } from 'lucide-react'
import { createStaffUser, suggestTemporaryPassword, type CreateStaffState } from '@/app/actions/users'
import { STAFF_ROLES, ROLE_LABELS, ROLE_DESCRIPTIONS, type StaffRole } from '@/lib/roles'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { SELECT_CLASS } from '@/components/dashboard/form-styles'
import { CredentialsCard } from '@/components/dashboard/credentials-card'

const initialState: CreateStaffState = { success: false, message: '' }

export function CreateUserForm({ loginUrl, initialPassword }: { loginUrl: string; initialPassword: string }) {
  const [state, action, pending] = useActionState(createStaffUser, initialState)
  const [role, setRole] = useState<StaffRole>('sales')
  const [password, setPassword] = useState(initialPassword)
  const [show, setShow] = useState(true)
  const [generating, startGenerate] = useTransition()
  const formRef = useRef<HTMLFormElement>(null)
  const [formKey, setFormKey] = useState(0)

  // After a successful invite, clear the form and prepare a fresh password for the next person.
  useEffect(() => {
    if (!state.success) return
    formRef.current?.reset()
    setRole('sales')
    setFormKey((k) => k + 1)
    startGenerate(async () => setPassword(await suggestTemporaryPassword()))
  }, [state])

  function regenerate() {
    startGenerate(async () => {
      setPassword(await suggestTemporaryPassword())
      setShow(true)
    })
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="sec-tile flex h-10 w-10 items-center justify-center rounded-xl">
            <UserPlus className="h-5 w-5" aria-hidden="true" />
          </div>
          <CardTitle>Add a team member</CardTitle>
          <CardDescription>
            They get an email with the sign-in link and a temporary password, and must choose their own password the first
            time they sign in.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form ref={formRef} action={action} className="space-y-4" key={formKey} data-guide="team-invite-form">
            {state.message && !state.success && (
              <div
                role="alert"
                className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
              >
                {state.message}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" name="name" required autoComplete="off" placeholder="Jane Wanjiku" disabled={pending} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Work email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="off"
                  inputMode="email"
                  placeholder="jane@dofvicto.co.ke"
                  disabled={pending}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="role">Role</Label>
              <select
                id="role"
                name="role"
                required
                disabled={pending}
                className={SELECT_CLASS}
                value={role}
                onChange={(e) => setRole(e.target.value as StaffRole)}
              >
                {STAFF_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABELS[r]}
                  </option>
                ))}
              </select>
              <p className="text-xs text-muted-foreground">{ROLE_DESCRIPTIONS[role]}</p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="password">Temporary password</Label>
                <button
                  type="button"
                  onClick={regenerate}
                  disabled={pending || generating}
                  className="inline-flex min-h-8 items-center gap-1 rounded-md px-1.5 text-xs font-medium text-leaf outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
                >
                  <RefreshCw className={generating ? 'h-3.5 w-3.5 animate-spin' : 'h-3.5 w-3.5'} aria-hidden="true" />
                  Generate new
                </button>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={show ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  spellCheck={false}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-11 font-mono tracking-wide"
                  disabled={pending}
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center rounded-r-lg text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                  aria-label={show ? 'Hide password' : 'Show password'}
                >
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <p className="text-xs text-muted-foreground">At least 8 characters. Only works until they set their own.</p>
            </div>

            <Button type="submit" disabled={pending} className="h-10 w-full sm:w-auto">
              {pending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Creating & emailing…
                </>
              ) : (
                <>
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  Create account & email details
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {state.success && state.credentials && (
        <CredentialsCard
          key={state.credentials.email + state.credentials.password}
          name={state.credentials.name}
          email={state.credentials.email}
          password={state.credentials.password}
          role={state.credentials.role}
          loginUrl={loginUrl}
          emailSent={state.emailSent}
          emailError={state.emailError}
        />
      )}
    </div>
  )
}
