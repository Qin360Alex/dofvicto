import { desc } from 'drizzle-orm'
import { requireRole } from '@/lib/rbac'
import { ROLE_LABELS, STAFF_ROLES, type Role, type StaffRole } from '@/lib/roles'
import { db } from '@/lib/db'
import { user } from '@/lib/db/schema'
import { CreateUserForm } from '@/components/dashboard/create-user-form'
import { RoleSelect } from '@/components/dashboard/role-select'
import { PageIntro } from '@/components/dashboard/page-intro'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

function initials(name: string) {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || '?'
  )
}

export default async function UsersPage() {
  const session = await requireRole(['super_admin'])

  const staff = await db
    .select({ id: user.id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt })
    .from(user)
    .orderBy(desc(user.createdAt))

  const teamMembers = staff.filter((u) => (STAFF_ROLES as readonly string[]).includes(u.role))
  const byRole = STAFF_ROLES.map((r) => ({ role: r, count: teamMembers.filter((m) => m.role === r).length })).filter(
    (r) => r.count > 0,
  )

  return (
    <div className="mx-auto max-w-6xl space-y-5 sm:space-y-6">
      <PageIntro description="Create staff accounts and choose what each person can see. Only Super Admins can open this page." />

      <div className="grid gap-5 sm:gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3 lg:order-last">
          <Card>
            <CardHeader>
              <CardTitle>Team members</CardTitle>
              <CardDescription>
                {teamMembers.length} staff account{teamMembers.length === 1 ? '' : 's'}
                {byRole.length > 0 && ' · ' + byRole.map((r) => `${r.count} ${ROLE_LABELS[r.role as StaffRole]}`).join(' · ')}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <ul className="divide-y divide-border border-t border-border">
                {teamMembers.map((member) => {
                  const isSelf = member.id === session.user.id
                  return (
                    <li key={member.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="sec-tile flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-semibold">
                          {initials(member.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="flex items-center gap-2 truncate font-medium text-foreground">
                            <span className="truncate">{member.name}</span>
                            {isSelf && (
                              <span className="shrink-0 rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">You</span>
                            )}
                          </p>
                          <p className="truncate text-sm text-muted-foreground">{member.email}</p>
                          <p className="text-xs text-muted-foreground">
                            Joined {member.createdAt.toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </p>
                        </div>
                      </div>
                      <RoleSelect userId={member.id} currentRole={member.role as Role} isSelf={isSelf} />
                    </li>
                  )
                })}
                {teamMembers.length === 0 && (
                  <li className="px-6 py-8 text-center text-sm text-muted-foreground">No staff accounts yet. Create your first team member.</li>
                )}
              </ul>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <CreateUserForm />
        </div>
      </div>
    </div>
  )
}
