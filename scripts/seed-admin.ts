import { config } from 'dotenv'
import { resolve } from 'path'
import { eq } from 'drizzle-orm'

config({ path: resolve(process.cwd(), '.env.local') })

async function seedAdmin() {
  const { auth } = await import('../lib/auth')
  const { db, pool } = await import('../lib/db')
  const { user } = await import('../lib/db/schema')

  const email = process.env.ADMIN_EMAIL ?? 'admin@dofvicto.co.ke'
  const password = process.env.ADMIN_PASSWORD ?? 'Dofvicto@2026!'
  const name = process.env.ADMIN_NAME ?? 'Victor Admin'

  const existing = await db.select({ id: user.id }).from(user).where(eq(user.email, email)).limit(1)

  if (existing.length > 0) {
    await db
      .update(user)
      .set({ role: 'super_admin', updatedAt: new Date() })
      .where(eq(user.email, email))
    console.log(`Super Admin already exists — role ensured for ${email}`)
    await pool.end()
    return
  }

  const result = await auth.api.signUpEmail({
    body: { email, password, name },
  })

  if (!result?.user?.id) {
    throw new Error('signUpEmail did not return a user')
  }

  await db
    .update(user)
    .set({ role: 'super_admin', updatedAt: new Date() })
    .where(eq(user.id, result.user.id))

  console.log('Super Admin created successfully')
  console.log(`  Email:    ${email}`)
  console.log(`  Password: ${password}`)
  console.log('  Sign in at /login — change the password after first login.')
  await pool.end()
}

seedAdmin().catch((error) => {
  const message = error instanceof Error ? error.message : String(error)
  if (message.includes('timeout') || message.includes('ECONNRESET')) {
    console.error(
      'Seed admin failed: cannot reach Neon from this network.\n' +
        '  • Run again when Postgres port 5432 is reachable, or\n' +
        '  • Sign in is already seeded if admin@dofvicto.co.ke exists in Neon.',
    )
  } else {
    console.error('Seed admin failed:', error)
  }
  process.exitCode = 1
})
