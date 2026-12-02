import { randomInt } from 'node:crypto'
import { eq } from 'drizzle-orm'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { user } from '@/lib/db/schema'
import { getAppUrl } from '@/lib/email/config'
import { escapeHtml } from '@/lib/email/escape'
import { deliverEmail, type DeliverResult } from '@/lib/email/outbox'
import { staffCredentialsEmail } from '@/lib/email/templates/messages'
import type { StaffRole } from '@/lib/roles'

/** Unambiguous characters only (no 0/O, 1/l/I) so the password survives being read aloud or retyped. */
const UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
const LOWER = 'abcdefghijkmnpqrstuvwxyz'
const DIGITS = '23456789'

function pick(set: string): string {
  return set[randomInt(set.length)]!
}

/** e.g. "Kp7r-Wm4x-Tz9q" — 12 random characters in three groups, always mixed case + digits. */
export function generateTemporaryPassword(): string {
  const all = UPPER + LOWER + DIGITS
  for (;;) {
    const chars = Array.from({ length: 12 }, () => pick(all))
    const pw = `${chars.slice(0, 4).join('')}-${chars.slice(4, 8).join('')}-${chars.slice(8).join('')}`
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw) && /\d/.test(pw)) return pw
  }
}

export type CreateStaffResult =
  | { ok: true; userId: string; email: DeliverResult }
  | { ok: false; message: string }

/**
 * Creates a staff user with an email/password account WITHOUT touching the current
 * admin's session (signUpEmail would set the new user's session cookie).
 */
export async function createStaffAccount(input: {
  name: string
  email: string
  password: string
  role: StaffRole
  invitedBy: { id: string; name: string }
}): Promise<CreateStaffResult> {
  const ctx = await auth.$context
  const existing = await ctx.internalAdapter.findUserByEmail(input.email)
  if (existing?.user) return { ok: false, message: 'A user with this email already exists.' }

  const { minPasswordLength, maxPasswordLength } = ctx.password.config
  if (input.password.length < minPasswordLength || input.password.length > maxPasswordLength) {
    return { ok: false, message: `Password must be ${minPasswordLength}–${maxPasswordLength} characters.` }
  }

  const hash = await ctx.password.hash(input.password)
  const created = await ctx.internalAdapter.createUser({
    name: input.name,
    email: input.email,
    emailVerified: true,
    role: input.role,
    mustChangePassword: true,
  })
  try {
    await ctx.internalAdapter.linkAccount({
      userId: created.id,
      providerId: 'credential',
      accountId: created.id,
      password: hash,
    })
  } catch (err) {
    // Don't leave a user that can never sign in.
    await ctx.internalAdapter.deleteUser(created.id).catch(() => undefined)
    throw err
  }

  // Belt and braces: additionalFields with input:false may be ignored by createUser on some versions.
  await db
    .update(user)
    .set({ role: input.role, mustChangePassword: true, updatedAt: new Date() })
    .where(eq(user.id, created.id))

  const email = await sendCredentials({
    userId: created.id,
    name: input.name,
    email: input.email,
    role: input.role,
    password: input.password,
    mode: 'invite',
    invitedBy: input.invitedBy,
  })

  return { ok: true, userId: created.id, email }
}

/** Issue a new temporary password, sign the user out everywhere and email the details. */
export async function resetStaffPassword(input: {
  userId: string
  name: string
  email: string
  role: StaffRole
  password: string
  resetBy: { id: string; name: string }
}): Promise<DeliverResult> {
  const ctx = await auth.$context
  const hash = await ctx.password.hash(input.password)

  const accounts = await ctx.internalAdapter.findAccounts(input.userId)
  const credential = accounts.find((a) => a.providerId === 'credential')
  if (credential) {
    await ctx.internalAdapter.updatePassword(input.userId, hash)
  } else {
    await ctx.internalAdapter.linkAccount({
      userId: input.userId,
      providerId: 'credential',
      accountId: input.userId,
      password: hash,
    })
  }

  await db.update(user).set({ mustChangePassword: true, updatedAt: new Date() }).where(eq(user.id, input.userId))
  await ctx.internalAdapter.deleteUserSessions(input.userId)

  return sendCredentials({
    userId: input.userId,
    name: input.name,
    email: input.email,
    role: input.role,
    password: input.password,
    mode: 'reset',
    invitedBy: input.resetBy,
  })
}

async function sendCredentials(input: {
  userId: string
  name: string
  email: string
  role: StaffRole
  password: string
  mode: 'invite' | 'reset'
  invitedBy: { id: string; name: string }
}): Promise<DeliverResult> {
  const msg = staffCredentialsEmail({
    name: input.name,
    email: input.email,
    role: input.role,
    temporaryPassword: input.password,
    mode: input.mode,
    invitedBy: input.invitedBy.name,
    loginUrl: `${getAppUrl()}/login`,
  })
  // The password itself is never written to the email log.
  const hidden = '•••• (hidden)'
  return deliverEmail(
    { to: input.email, subject: msg.subject, html: msg.html, text: msg.text },
    {
      kind: input.mode === 'invite' ? 'staff_invite' : 'staff_password_reset',
      relatedType: 'user',
      sentBy: input.invitedBy.id,
      redactedBody: {
        html: msg.html.split(escapeHtml(input.password)).join(hidden).split(input.password).join(hidden),
        text: msg.text.split(input.password).join(hidden),
      },
    },
  )
}
