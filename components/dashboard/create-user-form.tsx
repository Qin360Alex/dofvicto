'use client'

import { useActionState } from 'react'
import { Loader2, UserPlus } from 'lucide-react'
import { createStaffUser, type UserActionState } from '@/app/actions/users'
import { STAFF_ROLES, ROLE_LABELS, ROLE_DESCRIPTIONS } from '@/lib/roles'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const initialState: UserActionState = { success: false, message: '' }

export function CreateUserForm() {
  const [state, action, pending] = useActionState(createStaffUser, initialState)

  return (
    <Card>
      <CardHeader>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/8 text-primary">
          <UserPlus className="h-5 w-5" aria-hidden="true" />
        </div>
        <CardTitle>Invite team member</CardTitle>
        <CardDescription>
          Create a staff account with email/password sign-in and an assigned role.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={action} className="space-y-4">
          {state.message && (
            <div
              role="alert"
              className={
                state.success
                  ? 'rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm text-foreground'
                  : 'rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive'
              }
            >
              {state.message}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Full name</Label>
              <Input id="name" name="name" required placeholder="Jane Wanjiku" disabled={pending} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                placeholder="jane@dofvicto.co.ke"
                disabled={pending}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="password">Temporary password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                minLength={8}
                placeholder="Min. 8 characters"
                disabled={pending}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <select
                id="role"
                name="role"
                required
                disabled={pending}
                className="flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
                defaultValue="sales"
              >
                {STAFF_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {ROLE_LABELS[role]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            {ROLE_DESCRIPTIONS.sales}
          </p>

          <Button type="submit" disabled={pending} className="w-full sm:w-auto">
            {pending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Creating…
              </>
            ) : (
              'Create staff account'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
