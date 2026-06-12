'use client'

import { createAuthClient } from 'better-auth/react'
import { getClientAuthBaseUrl } from '@/lib/auth-config'
import type { Role } from '@/lib/roles'

export const authClient = createAuthClient({
  baseURL: getClientAuthBaseUrl(),
})

export type AuthUser = {
  id: string
  name: string
  email: string
  image?: string | null
  role?: Role
  emailVerified: boolean
  createdAt: Date
  updatedAt: Date
}

export const { signIn, signUp, signOut, useSession } = authClient
