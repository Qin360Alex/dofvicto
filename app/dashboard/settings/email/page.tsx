import Link from 'next/link'
import { AlertCircle, CheckCircle2, CircleSlash, Inbox, MailCheck, MailX, Paperclip, Search } from 'lucide-react'
import { requireRole } from '@/lib/rbac'
import { getSettings } from '@/lib/settings'
import { getEmailStats, listEmailLog } from '@/lib/email-log'
import { EMAIL_KIND_LABELS } from '@/lib/email/outbox'
import { getFromAddress, getSalesNotificationEmail, isGmailConfigured, isMailjetConfigured } from '@/lib/email/config'
import { EmailOptionsForm, TestEmailForm } from '@/components/dashboard/email-settings-form'
import { ResendEmailButton } from '@/components/dashboard/resend-email-button'
import { StatCard, StatGrid } from '@/components/dashboard/stat-card'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { Button } from '@/components/ui/button'
import { SELECT_CLASS } from '@/components/dashboard/form-styles'
import { cn } from '@/lib/utils'

type Props = { searchParams: Promise<{ status?: string; kind?: string; q?: string; page?: string }> }

const PAGE_SIZE = 25
const fmt = new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Nairobi' })

const RELATED_HREF: Record<string, (id: number) => string> = {
  invoice: (id) => `/dashboard/invoices/${id}`,
  order: (id) => `/dashboard/orders/${id}`,
  lead: (id) => `/dashboard/leads/${id}`,
  quotation: (id) => `/dashboard/quotations/${id}`,
  delivery: (id) => `/dashboard/deliveries/${id}`,
  customer: (id) => `/dashboard/customers/${id}`,
}

export default async function EmailSettingsPage({ searchParams }: Props) {
  const session = await requireRole(['super_admin'])
  const sp = await searchParams
  const status = sp.status === 'sent' || sp.status === 'failed' ? sp.status : undefined
  const kind = sp.kind && sp.kind in EMAIL_KIND_LABELS ? sp.kind : undefined
  const q = sp.q?.slice(0, 80) ?? ''
  const page = Math.max(1, Number(sp.page) || 1)

  const [settings, stats, log] = await Promise.all([
    getSettings(),
    getEmailStats(7),
    listEmailLog({ status, kind, q, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }),
  ])
  const gmail = isGmailConfigured()
  const mailjet = isMailjetConfigured()
  const from = getFromAddress()
  const pages = Math.max(1, Math.ceil(log.total / PAGE_SIZE))
  const qs = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams()
    const merged = { status, kind, q: q || undefined, page: undefined as string | undefined, ...patch }
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v)
    const s = p.toString()
    return `/dashboard/settings/email${s ? `?${s}` : ''}`
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <section className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5" aria-labelledby="providers-title">
        <h3 id="providers-title" className="font-semibold">
          Delivery
        </h3>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Emails go out from <span className="font-medium text-foreground">{`${from.name} <${from.email}>`}</span>. Gmail is tried first; Mailjet takes over if Gmail fails.
        </p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {[
            { name: 'Gmail (primary)', ok: gmail, env: 'GMAIL_USER + GMAIL_APP_PASSWORD' },
            { name: 'Mailjet (fallback)', ok: mailjet, env: 'MJ_APIKEY_PUBLIC + MJ_APIKEY_PRIVATE' },
          ].map((p) => (
            <div key={p.name} className="flex items-center gap-3 rounded-xl border border-border px-3.5 py-3">
              {p.ok ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
              ) : (
                <CircleSlash className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
              )}
              <div className="min-w-0">
                <p className="text-sm font-medium">{p.name}</p>
                <p className="truncate text-xs text-muted-foreground">{p.ok ? 'Connected' : `Not set — add ${p.env} on the server`}</p>
              </div>
            </div>
          ))}
        </div>
        {!gmail && !mailjet && (
          <p className="mt-3 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            No email provider is configured — nothing can be sent.
          </p>
        )}
        <div className="mt-4">
          <TestEmailForm defaultTo={session.user.email} />
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5" aria-labelledby="options-title" data-guide="settings-email-options">
        <h3 id="options-title" className="mb-4 font-semibold">
          Options
        </h3>
        <EmailOptionsForm settings={settings} fallbackDigestTo={getSalesNotificationEmail()} />
      </section>

      <StatGrid cols={3}>
        <StatCard label="Sent (7 days)" value={String(stats.sent)} icon={MailCheck} />
        <StatCard
          label="Failed (7 days)"
          value={String(stats.failed)}
          icon={MailX}
          emphasis={stats.failed > 0 ? 'danger' : undefined}
          href={qs({ status: 'failed' })}
        />
        <StatCard label="In the log" value={String(log.total)} hint={status || kind || q ? 'Matching filters' : 'All time'} icon={Inbox} className="col-span-2 lg:col-span-1" />
      </StatGrid>

      <section className="space-y-3" aria-labelledby="log-title" data-guide="settings-email-log">
        <h3 id="log-title" className="font-semibold">
          Email log
        </h3>
        <form className="grid gap-2 sm:grid-cols-[1fr_10rem_12rem_auto]" action="/dashboard/settings/email">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Search recipient or subject"
              aria-label="Search emails"
              className={cn(SELECT_CLASS, 'h-10 pl-9')}
            />
          </div>
          <select name="status" defaultValue={status ?? ''} className={cn(SELECT_CLASS, 'h-10')} aria-label="Status">
            <option value="">All statuses</option>
            <option value="sent">Delivered</option>
            <option value="failed">Failed</option>
          </select>
          <select name="kind" defaultValue={kind ?? ''} className={cn(SELECT_CLASS, 'h-10')} aria-label="Type">
            <option value="">All types</option>
            {Object.entries(EMAIL_KIND_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
          <Button type="submit" variant="outline" className="h-10">
            Filter
          </Button>
        </form>

        {log.rows.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-12 text-center text-sm text-muted-foreground">
            {status || kind || q ? 'No emails match these filters.' : 'No emails have been sent yet.'}
          </div>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
            {log.rows.map((e) => {
              const href = e.relatedType && e.relatedId && RELATED_HREF[e.relatedType]?.(e.relatedId)
              return (
                <li key={e.id} className="flex gap-3 px-4 py-3.5">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge tone={e.status === 'sent' ? 'success' : 'danger'}>{e.status === 'sent' ? 'Delivered' : 'Failed'}</StatusBadge>
                      <span className="text-xs font-medium text-muted-foreground">{e.kindLabel}</span>
                      {href && (
                        <Link href={href} className="text-xs font-medium text-leaf underline-offset-2 hover:underline">
                          Open record
                        </Link>
                      )}
                    </div>
                    <p className="truncate text-sm font-medium">{e.subject}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      To {e.toAddr}
                      {e.ccAddr ? ` · cc ${e.ccAddr}` : ''}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {fmt.format(e.updatedAt)}
                      {e.provider ? ` · via ${e.provider === 'gmail' ? 'Gmail' : 'Mailjet'}` : ''}
                      {e.sentByName ? ` · ${e.sentByName}` : ' · automatic'}
                      {e.attempts > 1 ? ` · ${e.attempts} attempts` : ''}
                    </p>
                    {e.attachmentNames.length > 0 && (
                      <p className="flex items-start gap-1 text-xs text-muted-foreground">
                        <Paperclip className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                        <span className="line-clamp-2">{e.attachmentNames.join(', ')}</span>
                      </p>
                    )}
                    {e.status === 'failed' && e.error && (
                      <p className="line-clamp-3 rounded-md bg-red-50 px-2 py-1 text-xs text-red-800">{e.error}</p>
                    )}
                  </div>
                  {e.status === 'failed' && <ResendEmailButton id={e.id} kind={e.kind} />}
                </li>
              )
            })}
          </ul>
        )}

        {pages > 1 && (
          <nav className="flex items-center justify-between gap-2 text-sm" aria-label="Email log pages">
            <Button
              nativeButton={false}
              render={<Link href={qs({ page: String(page - 1) })} aria-disabled={page <= 1} />}
              variant="outline"
              className={cn('h-10', page <= 1 && 'pointer-events-none opacity-50')}
            >
              Newer
            </Button>
            <span className="text-muted-foreground">
              Page {page} of {pages}
            </span>
            <Button
              nativeButton={false}
              render={<Link href={qs({ page: String(page + 1) })} aria-disabled={page >= pages} />}
              variant="outline"
              className={cn('h-10', page >= pages && 'pointer-events-none opacity-50')}
            >
              Older
            </Button>
          </nav>
        )}
      </section>
    </div>
  )
}
