import { headers } from 'next/headers'
import { auth } from '@/lib/auth'

export async function getServerSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  return session
}

export type AppSession = NonNullable<Awaited<ReturnType<typeof getServerSession>>>

export type AppUser = AppSession['user'] & {
  role?: string
}
