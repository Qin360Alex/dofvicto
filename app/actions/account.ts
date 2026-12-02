'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { auth } from '@/lib/auth'
import { resolvePostLoginPath } from '@/lib/auth-routing'
import { db } from '@/lib/db'
import { user } from '@/lib/db/schema'
import { requireSession } from '@/lib/rbac'

export type ChangePasswordState = { success: boolean; message: string; field?: 'current' | 'next' | 'confirm' }

export async function changeOwnPassword(_prev: ChangePasswordState, formData: FormData): Promise<ChangePasswordState> {
  const session = await requireSession()
  const current = String(formData.get('currentPassword') ?? '')
  const next = String(formData.get('newPassword') ?? '')
  const confirm = String(formData.get('confirmPassword') ?? '')
  const callbackUrl = String(formData.get('callbackUrl') ?? '')

  if (!current) return { success: false, message: 'Enter your current (temporary) password.', field: 'current' }
  if (next.length < 8) return { success: false, message: 'Your new password must be at least 8 characters.', field: 'next' }
  if (next.length > 128) return { success: false, message: 'Your new password is too long (max 128 characters).', field: 'next' }
  if (next === current) return { success: false, message: 'Choose a password different from the temporary one.', field: 'next' }
  if (next !== confirm) return { success: false, message: 'The two new passwords do not match.', field: 'confirm' }

  try {
    await auth.api.changePassword({
      body: { currentPassword: current, newPassword: next, revokeOtherSessions: true },
      headers: await headers(),
    })
  } catch (err) {
    const msg = err instanceof Error ? err.message : ''
    if (/invalid password|incorrect/i.test(msg)) {
      return { success: false, message: 'Your current password is not correct.', field: 'current' }
    }
    console.error('[account:change-password]', msg)
    return { success: false, message: 'Could not change your password. Please try again.' }
  }

  await db.update(user).set({ mustChangePassword: false, updatedAt: new Date() }).where(eq(user.id, session.user.id))

  const role = (session.user as { role?: string }).role
  redirect(resolvePostLoginPath(role, callbackUrl || null))
}
