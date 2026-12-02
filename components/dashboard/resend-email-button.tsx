'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, RotateCw } from 'lucide-react'
import { toast } from 'sonner'
import { resendLoggedEmail } from '@/app/actions/email'
import { Button } from '@/components/ui/button'

const NON_RESENDABLE = ['staff_invite', 'staff_password_reset']

export function ResendEmailButton({ id, kind }: { id: number; kind: string }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  if (NON_RESENDABLE.includes(kind)) return null

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="h-9 shrink-0 self-start sm:h-7"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const res = await resendLoggedEmail(id)
          if (res.success) toast.success(res.message)
          else toast.error(res.message, { duration: 8000 })
          router.refresh()
        })
      }
    >
      {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <RotateCw aria-hidden="true" />}
      Retry
    </Button>
  )
}
