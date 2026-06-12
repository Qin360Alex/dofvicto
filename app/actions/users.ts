'use server'

import { revalidatePath } from 'next/cache'
import { eq } from 'drizzle-orm'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { user } from '@/lib/db/schema'
import { requireRole } from '@/lib/rbac'
import { sendStaffWelcomeEmail } from '@/lib/email'
import { ROLES, ROLE_LABELS, type Role } from '@/lib/roles'

export type UserActionState = {
  success: boolean
  message: string
}

const STAFF_ROLES_FOR_CREATE = ROLES.filter((r) => r !== 'customer')

export async function createStaffUser(
  _prev: UserActionState,
  formData: FormData,
): Promise<UserActionState> {
  await requireRole(['super_admin'])

  const name = String(formData.get('name') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')
  const role = String(formData.get('role') ?? '') as Role

  if (!name || !email || !password) {
    return { success: false, message: 'Name, email, and password are required.' }
  }

  if (password.length < 8) {
    return { success: false, message: 'Password must be at least 8 characters.' }
  }

  if (!STAFF_ROLES_FOR_CREATE.includes(role) || role === 'customer') {
    return { success: false, message: 'Please select a valid staff role.' }
  }

  const existing = await db.select({ id: user.id }).from(user).where(eq(user.email, email)).limit(1)
  if (existing.length > 0) {
    return { success: false, message: 'A user with this email already exists.' }
  }

  try {
    const result = await auth.api.signUpEmail({
      body: { name, email, password },
    })

    if (!result?.user?.id) {
      return { success: false, message: 'Could not create user. Please try again.' }
    }

    await db.update(user).set({ role, updatedAt: new Date() }).where(eq(user.id, result.user.id))

    sendStaffWelcomeEmail({ to: email, name, email, role })

    revalidatePath('/dashboard/users')
    return {
      success: true,
      message: `${name} added as ${ROLE_LABELS[role]}. They can sign in at /login.`,
    }
  } catch {
    return { success: false, message: 'Failed to create user. Check the email format and try again.' }
  }
}

export async function updateUserRole(userId: string, newRole: Role): Promise<UserActionState> {
  const { session } = await requireRole(['super_admin'])

  if (!STAFF_ROLES_FOR_CREATE.includes(newRole)) {
    return { success: false, message: 'Invalid role.' }
  }

  if (userId === session.user.id && newRole !== 'super_admin') {
    return { success: false, message: 'You cannot remove your own Super Admin access.' }
  }

  await db.update(user).set({ role: newRole, updatedAt: new Date() }).where(eq(user.id, userId))

  revalidatePath('/dashboard/users')
  return { success: true, message: `Role updated to ${ROLE_LABELS[newRole]}.` }
}
