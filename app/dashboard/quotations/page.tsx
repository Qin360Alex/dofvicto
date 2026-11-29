import { CheckCircle2, FileText, Plus, Send } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getAllQuotations } from '@/lib/quotations'
import { QuotationsTable } from '@/components/dashboard/quotations-table'
import { PageIntro } from '@/components/dashboard/page-intro'
import { StatCard, StatGrid } from '@/components/dashboard/stat-card'

export default async function QuotationsPage() {
  await requireRole(['super_admin', 'sales'])
  const quotations = await getAllQuotations()

  const sent = quotations.filter((q) => q.status === 'sent').length
  const accepted = quotations.filter((q) => q.status === 'accepted').length
  const drafts = quotations.filter((q) => q.status === 'draft').length

  return (
    <div className="mx-auto max-w-6xl space-y-5 sm:space-y-6">
      <PageIntro
        description="Build quotes, email them to buyers, then convert accepted ones into orders."
        primaryAction={{ href: '/dashboard/quotations/new', label: 'New quotation', icon: Plus }}
      />
      <StatGrid cols={3} className="grid-cols-3">
        <StatCard label="Drafts" value={String(drafts)} icon={FileText} />
        <StatCard label="Awaiting reply" value={String(sent)} icon={Send} />
        <StatCard label="Accepted" value={String(accepted)} icon={CheckCircle2} />
      </StatGrid>
      <QuotationsTable quotations={quotations} />
    </div>
  )
}
