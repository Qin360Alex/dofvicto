'use server'

import { revalidatePath } from 'next/cache'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { user } from '@/lib/db/schema'
import { requireRole } from '@/lib/rbac'
import { isValidEmail } from '@/lib/email/transport'
import { createStaffAccount, generateTemporaryPassword, resetStaffPassword } from '@/lib/staff-accounts'
import { ROLE_LABELS, isRole, isStaffRole, type Role } from '@/lib/roles'

export type UserActionState = {
  success: boolean
  message: string
}

export type CreateStaffState = UserActionState & {
  /** Shown once so the admin can share the details another way if the email fails. */
  credentials?: { name: string; email: string; password: string; role: string }
  emailSent?: boolean
  emailError?: string
}

export async function createStaffUser(_prev: CreateStaffState, formData: FormData): Promise<CreateStaffState> {
  const session = await requireRole(['super_admin'])

  const name = String(formData.get('name') ?? '').trim().replace(/\s+/g, ' ')
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')
  const role = String(formData.get('role') ?? '') as Role

  if (!name || !email || !password) {
    return { success: false, message: 'Name, email and temporary password are required.' }
  }
  if (!isValidEmail(email)) {
    return { success: false, message: 'Enter a valid email address.' }
  }
  if (password.length < 8) {
    return { success: false, message: 'Temporary password must be at least 8 characters.' }
  }
  if (!isRole(role) || !isStaffRole(role)) {
    return { success: false, message: 'Please select a valid staff role.' }
  }

  try {
    const result = await createStaffAccount({
      name,
      email,
      password,
      role,
      invitedBy: { id: session.user.id, name: session.user.name },
    })
    if (!result.ok) return { success: false, message: result.message }

    revalidatePath('/dashboard/users')
    return {
      success: true,
      message: result.email.ok
        ? `${name} was added as ${ROLE_LABELS[role]} and their sign-in details were emailed to ${email}.`
        : `${name} was added as ${ROLE_LABELS[role]}, but the email could not be sent. Share the details below another way.`,
      credentials: { name, email, password, role: ROLE_LABELS[role] },
      emailSent: result.email.ok,
      emailError: result.email.ok ? undefined : result.email.error,
    }
  } catch (err) {
    console.error('[users:create]', err)
    return { success: false, message: 'Could not create the account. Check the details and try again.' }
  }
}

export type ResetPasswordState = UserActionState & {
  credentials?: { name: string; email: string; password: string }
  emailSent?: boolean
}

export async function resetUserPassword(userId: string): Promise<ResetPasswordState> {
  const session = await requireRole(['super_admin'])
  if (userId === session.user.id) {
    return { success: false, message: 'Use "Change password" in your account menu to change your own password.' }
  }

  const [target] = await db
    .select({ id: user.id, name: user.name, email: user.email, role: user.role })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1)
  if (!target) return { success: false, message: 'Team member not found.' }
  if (!isRole(target.role) || !isStaffRole(target.role)) {
    return { success: false, message: 'Only staff passwords can be reset here.' }
  }

  const password = generateTemporaryPassword()
  try {
    const email = await resetStaffPassword({
      userId: target.id,
      name: target.name,
      email: target.email,
      role: target.role,
      password,
      resetBy: { id: session.user.id, name: session.user.name },
    })
    revalidatePath('/dashboard/users')
    return {
      success: true,
      message: email.ok
        ? `New temporary password emailed to ${target.email}. They were signed out everywhere.`
        : `Password reset, but the email failed (${email.error ?? 'unknown error'}). Share the password below another way.`,
      credentials: { name: target.name, email: target.email, password },
      emailSent: email.ok,
    }
  } catch (err) {
    console.error('[users:reset]', err)
    return { success: false, message: 'Could not reset the password. Please try again.' }
  }
}

export async function updateUserRole(userId: string, newRole: Role): Promise<UserActionState> {
  const session = await requireRole(['super_admin'])

  if (!isRole(newRole) || !isStaffRole(newRole)) {
    return { success: false, message: 'Invalid role.' }
  }

  if (userId === session.user.id && newRole !== 'super_admin') {
    return { success: false, message: 'You cannot remove your own Super Admin access.' }
  }

  await db.update(user).set({ role: newRole, updatedAt: new Date() }).where(eq(user.id, userId))

  revalidatePath('/dashboard/users')
  return { success: true, message: `Role updated to ${ROLE_LABELS[newRole]}.` }
}

/** Server-generated suggestion for the "Generate" button (crypto-random, unambiguous characters). */
export async function suggestTemporaryPassword(): Promise<string> {
  await requireRole(['super_admin'])
  return generateTemporaryPassword()
}
