import { NextRequest, NextResponse } from 'next/server'
import { isStaffRole } from '@/lib/roles'
import type { Role } from '@/lib/roles'
import { resolvePostLoginPath } from '@/lib/auth-routing'

type SessionResponse = {
  user?: {
    id: string
    name: string
    email: string
    role?: string
    mustChangePassword?: boolean
  }
} | null

async function getSession(request: NextRequest): Promise<SessionResponse> {
  const url = new URL('/api/auth/get-session', request.nextUrl.origin)
  const response = await fetch(url, {
    headers: request.headers,
  })

  if (!response.ok) return null
  const data = await response.json()
  if (!data?.user) return null
  return data
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const isAuthRoute = pathname === '/login'
  const isChangePassword = pathname === '/change-password'
  const isDashboard = pathname.startsWith('/dashboard')
  const isPortal = pathname.startsWith('/portal')

  if (!isDashboard && !isAuthRoute && !isPortal && !isChangePassword) {
    return NextResponse.next()
  }

  const session = await getSession(request)

  if (isChangePassword) {
    if (!session?.user) return NextResponse.redirect(new URL('/login', request.url))
    return NextResponse.next()
  }

  // Temporary password issued by an admin — nothing else opens until they choose their own.
  if (session?.user?.mustChangePassword && (isDashboard || isPortal || isAuthRoute)) {
    const url = new URL('/change-password', request.url)
    if (isDashboard || isPortal) url.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(url)
  }

  if (isPortal) {
    if (!session?.user) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('callbackUrl', pathname)
      return NextResponse.redirect(loginUrl)
    }

    const role = session.user.role as Role | undefined
    if (role !== 'customer') {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('error', 'customer_only')
      return NextResponse.redirect(loginUrl)
    }
  }

  if (isDashboard) {
    if (!session?.user) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('callbackUrl', pathname)
      return NextResponse.redirect(loginUrl)
    }

    const role = session.user.role as Role | undefined
    if (!role || !isStaffRole(role)) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('error', 'staff_only')
      return NextResponse.redirect(loginUrl)
    }
  }

  if (isAuthRoute && session?.user) {
    const role = session.user.role
    const callback = request.nextUrl.searchParams.get('callbackUrl')
    const destination = resolvePostLoginPath(role, callback)
    return NextResponse.redirect(new URL(destination, request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/portal/:path*', '/login', '/change-password'],
}