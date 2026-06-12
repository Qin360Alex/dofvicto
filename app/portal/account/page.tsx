import { getPortalContext } from '@/lib/portal'
import { PortalUnlinked } from '@/components/portal/portal-unlinked'
import { PortalAccountForm } from '@/components/portal/portal-account-form'

export default async function PortalAccountPage() {
  const { session, customer } = await getPortalContext()

  if (!customer) return <PortalUnlinked />

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">Account</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Signed in as {session.user.email}. Update your contact and delivery details below.
        </p>
      </div>
      <PortalAccountForm customer={customer} />
    </div>
  )
}
