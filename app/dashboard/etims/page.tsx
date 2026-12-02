import Link from 'next/link'
import { CheckCircle2, FileClock, FileUp, LifeBuoy, Send, ShieldCheck } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getEtimsQueue, ETIMS_TABS, type EtimsTab } from '@/lib/etims-queue'
import { getSettings } from '@/lib/settings'
import { PageIntro } from '@/components/dashboard/page-intro'
import { StatCard, StatGrid } from '@/components/dashboard/stat-card'
import { EtimsQueue } from '@/components/dashboard/etims-queue'
import { Button } from '@/components/ui/button'

type Props = { searchParams: Promise<{ tab?: string }> }

export default async function EtimsPage({ searchParams }: Props) {
  const session = await requireRole(['super_admin', 'sales'])
  const [{ rows, counts }, settings, { tab: rawTab }] = await Promise.all([getEtimsQueue(), getSettings(), searchParams])

  // Land on the first tab that has work, unless one was chosen.
  const firstWithWork = (['submit', 'signed', 'ready', 'docs'] as EtimsTab[]).find((t) => counts[t] > 0) ?? 'submit'
  const tab: EtimsTab = (ETIMS_TABS as readonly string[]).includes(rawTab ?? '') ? (rawTab as EtimsTab) : firstWithWork

  return (
    <div className="mx-auto max-w-6xl space-y-5 sm:space-y-6">
      <PageIntro
        description="Every invoice goes: download → key into the KRA eTIMS client → upload the signed PDF → email it to the buyer with the documents they need."
        note={
          !settings.business.kraPin ? (
            <span className="text-amber-800">
              Your company KRA PIN is not set — {session.role === 'super_admin' ? <Link href="/dashboard/settings" className="font-medium underline">add it in Settings</Link> : 'ask a Super Admin to add it in Settings'}.
            </span>
          ) : undefined
        }
        actions={
          <Button nativeButton={false} render={<Link href="/dashboard/help/etims" />} variant="outline">
            <LifeBuoy aria-hidden="true" />
            How it works
          </Button>
        }
      />

      <StatGrid cols={4}>
        <StatCard label="To submit" value={String(counts.submit)} hint="Not in eTIMS yet" icon={FileClock} href="/dashboard/etims?tab=submit" emphasis={counts.submit > 0 ? 'attention' : undefined} />
        <StatCard label="Awaiting signed copy" value={String(counts.signed)} hint="Upload the KRA PDF" icon={FileUp} href="/dashboard/etims?tab=signed" />
        <StatCard
          label="Ready to send"
          value={String(counts.ready)}
          hint={counts.docs > 0 ? `${counts.docs} need documents` : 'All documents attached'}
          icon={Send}
          href="/dashboard/etims?tab=ready"
        />
        <StatCard label="Sent" value={String(counts.sent)} hint="Delivered to buyers" icon={CheckCircle2} href="/dashboard/etims?tab=sent" />
      </StatGrid>

      {rows.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-14 text-center">
          <span className="sec-tile mb-3 flex h-12 w-12 items-center justify-center rounded-2xl">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="font-medium">No invoices yet</p>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">Invoices appear here as soon as they are created from an order.</p>
          <Button nativeButton={false} render={<Link href="/dashboard/invoices" />} className="mt-4">
            Go to invoices
          </Button>
        </div>
      ) : (
        <EtimsQueue key={tab} rows={rows} counts={counts} tab={tab} />
      )}
    </div>
  )
}
