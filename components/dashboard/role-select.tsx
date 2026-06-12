'use client'

import { useTransition } from 'react'
import { toast } from 'sonner'
import { updateUserRole } from '@/app/actions/users'
import { STAFF_ROLES, ROLE_LABELS, type Role } from '@/lib/roles'

type RoleSelectProps = {
  userId: string
  currentRole: Role
  isSelf: boolean
}

export function RoleSelect({ userId, currentRole, isSelf }: RoleSelectProps) {
  const [pending, startTransition] = useTransition()

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const newRole = e.target.value as Role
    if (newRole === currentRole) return

    startTransition(async () => {
      const result = await updateUserRole(userId, newRole)
      if (result.success) {
        toast.success(result.message)
      } else {
        toast.error(result.message)
        e.target.value = currentRole
      }
    })
  }

  return (
    <select
      value={currentRole}
      onChange={handleChange}
      disabled={pending || (isSelf && currentRole === 'super_admin')}
      className="h-8 min-w-[10rem] rounded-lg border border-input bg-card px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
      aria-label="Change user role"
    >
      {STAFF_ROLES.map((role) => (
        <option key={role} value={role}>
          {ROLE_LABELS[role]}
        </option>
      ))}
    </select>
  )
}
