import Link from 'next/link'
import { notFound } from 'next/navigation'
import { AlertTriangle } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getCustomerById } from '@/lib/customers'
import { getBillingProfile } from '@/lib/billing-profiles'
import { getSettings } from '@/lib/settings'
import { BillingProfileForm } from '@/components/dashboard/billing-profile-form'
import { DetailHeader } from '@/components/dashboard/detail-header'
import { Button } from '@/components/ui/button'

type Props = { params: Promise<{ id: string }> }

export default async function CustomerBillingPage({ params }: Props) {
  await requireRole(['super_admin', 'sales'])
  const { id } = await params
  const customerId = Number(id)
  if (!Number.isFinite(customerId)) notFound()

  const [customer, profile, settings] = await Promise.all([getCustomerById(customerId), getBillingProfile(customerId), getSettings()])
  if (!customer) notFound()
  const buyerName = customer.businessName?.trim() || customer.name

  return (
    <div className="mx-auto max-w-3xl space-y-5 sm:space-y-6">
      <DetailHeader
        backHref={`/dashboard/customers/${customerId}`}
        backLabel={`Back to ${buyerName}`}
        badge={
          <span
            className={
              profile.configured
                ? 'inline-flex h-6 items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 text-xs font-medium text-emerald-800'
                : 'inline-flex h-6 items-center rounded-full border border-border bg-muted/60 px-2.5 text-xs font-medium text-muted-foreground'
            }
          >
            {profile.configured ? 'Set up' : 'Not set up yet'}
          </span>
        }
        title="Invoice delivery"
      >
        <p>
          How invoices reach <span className="font-medium text-foreground">{buyerName}</span>: recipients, the documents they require, the
          email wording and payment terms. Set it once — every invoice uses it.
        </p>
      </DetailHeader>

      {!customer.kraPin && (
        <div className="flex flex-col gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 sm:flex-row sm:items-center">
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="flex-1">No KRA PIN saved for {buyerName}. eTIMS invoices to businesses need the buyer’s PIN.</p>
          <Button
            nativeButton={false}
            render={<Link href={`/dashboard/customers/${customerId}/edit`} />}
            variant="outline"
            size="sm"
            className="h-9 shrink-0 bg-card sm:h-7"
          >
            Add KRA PIN
          </Button>
        </div>
      )}

      <BillingProfileForm
        customerId={customerId}
        buyerName={buyerName}
        companyName={settings.business.tradingName || settings.business.legalName}
        profile={profile}
      />
    </div>
  )
}
