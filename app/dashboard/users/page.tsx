import { desc } from 'drizzle-orm'
import { UserCog } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { STAFF_ROLES, type Role } from '@/lib/roles'
import { db } from '@/lib/db'
import { user } from '@/lib/db/schema'
import { CreateUserForm } from '@/components/dashboard/create-user-form'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { RoleSelect } from '@/components/dashboard/role-select'

export default async function UsersPage() {
  const session = await requireRole(['super_admin'])

  const staff = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    })
    .from(user)
    .orderBy(desc(user.createdAt))

  const teamMembers = staff.filter((u) =>
    (STAFF_ROLES as readonly string[]).includes(u.role),
  )

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <div className="mb-2 flex items-center gap-2 text-accent">
          <UserCog className="h-5 w-5" aria-hidden="true" />
          <span className="text-sm font-semibold uppercase tracking-wider">Team</span>
        </div>
        <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          User management
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Create staff accounts and assign roles. Only Super Admins can access this page.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <CreateUserForm />
        </div>

        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>Team members</CardTitle>
              <CardDescription>
                {teamMembers.length} staff account{teamMembers.length === 1 ? '' : 's'} with portal access
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {teamMembers.map((member) => (
                  <div
                    key={member.id}
                    className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-medium text-foreground">{member.name}</p>
                        {member.id === session.user.id && (
                          <Badge variant="secondary" className="text-[10px]">
                            You
                          </Badge>
                        )}
                      </div>
                      <p className="truncate text-sm text-muted-foreground">{member.email}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Joined{' '}
                        {member.createdAt.toLocaleDateString('en-KE', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                    <RoleSelect
                      userId={member.id}
                      currentRole={member.role as Role}
                      isSelf={member.id === session.user.id}
                    />
                  </div>
                ))}

                {teamMembers.length === 0 && (
                  <p className="px-6 py-8 text-center text-sm text-muted-foreground">
                    No staff accounts yet. Create your first team member.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
