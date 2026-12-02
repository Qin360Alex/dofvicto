import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { roleHasAccess } from '@/lib/dashboard-nav'
import { isRole, isStaffRole, type Role, type StaffRole } from '@/lib/roles'

export type ApiSession = { userId: string; name: string; role: StaffRole }

/**
 * Route-handler auth (no redirects — returns a JSON error response instead).
 *   const gate = await apiRequireRole(['super_admin', 'sales'])
 *   if (gate instanceof NextResponse) return gate
 */
export async function apiRequireRole(allowed: readonly Role[]): Promise<ApiSession | NextResponse> {
  const session = await auth.api.getSession({ headers: await headers() })
  const user = session?.user as { id: string; name: string; role?: string; mustChangePassword?: boolean } | undefined
  if (!user) return NextResponse.json({ error: 'Please sign in again.' }, { status: 401 })
  if (user.mustChangePassword) return NextResponse.json({ error: 'Choose a new password first.' }, { status: 403 })
  const role = user.role
  if (!role || !isRole(role) || !isStaffRole(role)) return NextResponse.json({ error: 'Staff only.' }, { status: 403 })
  if (!roleHasAccess(role, allowed)) return NextResponse.json({ error: 'You do not have access to this.' }, { status: 403 })
  return { userId: user.id, name: user.name, role }
}

/** RFC 6266 Content-Disposition with a UTF-8 fallback. */
export function contentDisposition(filename: string, inline = false): string {
  const ascii = filename.replace(/[^\x20-\x7e]/g, '_').replace(/"/g, '')
  return `${inline ? 'inline' : 'attachment'}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(filename)}`
}

export function fileResponse(buffer: Buffer, filename: string, contentType: string, inline = false): NextResponse {
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      'Content-Type': contentType,
      'Content-Length': String(buffer.length),
      'Content-Disposition': contentDisposition(filename, inline),
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
