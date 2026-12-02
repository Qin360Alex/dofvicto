'use client'

import { useTransition } from 'react'
import { toast } from 'sonner'
import { updateUserRole } from '@/app/actions/users'
import { STAFF_ROLES, ROLE_LABELS, type Role } from '@/lib/roles'
import { SELECT_CLASS } from '@/components/dashboard/form-styles'
import { cn } from '@/lib/utils'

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
      data-guide="team-role-select"
      value={currentRole}
      onChange={handleChange}
      disabled={pending || (isSelf && currentRole === 'super_admin')}
      className={cn(SELECT_CLASS, 'w-full bg-card sm:w-44')}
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
