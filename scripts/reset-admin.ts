/**
 * Reset (or create) the Super Admin account password and role.
 * Uses ADMIN_EMAIL / ADMIN_PASSWORD / ADMIN_NAME from .env.local
 *
 * Usage: pnpm db:reset-admin
 */
import { randomUUID } from 'crypto'
import { config } from 'dotenv'
import { resolve } from 'path'
import { and, eq } from 'drizzle-orm'
import { hashPassword } from 'better-auth/crypto'

config({ path: resolve(process.cwd(), '.env.local') })

async function resetAdmin() {
  const { auth } = await import('../lib/auth')
  const { db, pool } = await import('../lib/db')
  const { user, account } = await import('../lib/db/schema')

  const email = (process.env.ADMIN_EMAIL ?? 'admin@dofvicto.co.ke').trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD ?? 'Dofvicto@2026!'
  const name = process.env.ADMIN_NAME ?? 'Victor Admin'

  if (password.length < 8) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters.')
  }

  const [existing] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, email))
    .limit(1)

  let userId = existing?.id

  if (!userId) {
    console.log(`No user found for ${email} — creating Super Admin…`)
    const result = await auth.api.signUpEmail({
      body: { email, password, name },
    })
    if (!result?.user?.id) {
      throw new Error('signUpEmail did not return a user')
    }
    userId = result.user.id
  } else {
    const hashed = await hashPassword(password)
    const [credAccount] = await db
      .select({ id: account.id })
      .from(account)
      .where(and(eq(account.userId, userId), eq(account.providerId, 'credential')))
      .limit(1)

    if (credAccount) {
      await db
        .update(account)
        .set({ password: hashed, updatedAt: new Date() })
        .where(eq(account.id, credAccount.id))
      console.log(`Password reset for ${email}`)
    } else {
      await db.insert(account).values({
        id: randomUUID(),
        accountId: userId,
        providerId: 'credential',
        userId,
        password: hashed,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      console.log(`Credential account created for ${email}`)
    }
  }

  await db
    .update(user)
    .set({ role: 'super_admin', name, updatedAt: new Date() })
    .where(eq(user.id, userId))

  console.log('')
  console.log('Super Admin ready')
  console.log(`  Email:    ${email}`)
  console.log(`  Password: ${password}`)
  console.log(`  Sign in:  ${process.env.BETTER_AUTH_URL ?? 'http://localhost:3000'}/login`)
  console.log('')
  console.log('If login still fails with INVALID_ORIGIN, use the same host in your browser')
  console.log('as BETTER_AUTH_URL (localhost vs 127.0.0.1) or set BETTER_AUTH_TRUSTED_ORIGINS.')

  await pool.end()
}

resetAdmin().catch((error) => {
  const message = error instanceof Error ? error.message : String(error)
  if (message.includes('timeout') || message.includes('ECONNRESET')) {
    console.error(
      'Reset failed: cannot reach Neon from this network.\n' +
        '  Run when Postgres is reachable, or reset password via Neon SQL + hashPassword.',
    )
  } else {
    console.error('Reset admin failed:', error)
  }
  process.exitCode = 1
})
