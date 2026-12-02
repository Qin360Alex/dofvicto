import { AlertCircle, MailCheck, Paperclip } from 'lucide-react'
import type { EmailLogRow } from '@/lib/email-log'
import { ResendEmailButton } from '@/components/dashboard/resend-email-button'

const fmt = new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Nairobi' })

/** Compact per-record email history (invoice page, customer page). */
export function EmailHistory({ emails, title = 'Email history' }: { emails: EmailLogRow[]; title?: string }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm" aria-label={title}>
      <h3 className="flex items-center gap-2 border-b border-border px-4 py-3 text-sm font-semibold sm:px-5">
        {title}
        <span className="ml-auto rounded-full bg-muted px-2 text-xs tabular-nums text-muted-foreground">{emails.length}</span>
      </h3>
      {emails.length === 0 ? (
        <p className="px-5 py-5 text-sm text-muted-foreground">Nothing sent yet.</p>
      ) : (
        <ul className="divide-y divide-border">
          {emails.map((e) => (
            <li key={e.id} className="flex gap-3 px-4 py-3 sm:px-5">
              <span
                className={
                  e.status === 'sent'
                    ? 'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700'
                    : 'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-700'
                }
              >
                {e.status === 'sent' ? <MailCheck className="h-3.5 w-3.5" aria-hidden="true" /> : <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />}
              </span>
              <div className="min-w-0 flex-1 text-sm">
                <p className="truncate font-medium">{e.subject}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {e.status === 'sent' ? 'To' : 'Failed to'} {e.toAddr}
                  {e.ccAddr ? ` · cc ${e.ccAddr}` : ''}
                </p>
                <p className="text-xs text-muted-foreground">
                  {fmt.format(e.updatedAt)}
                  {e.sentByName ? ` · by ${e.sentByName}` : ' · automatic'}
                  {e.attempts > 1 ? ` · ${e.attempts} attempts` : ''}
                </p>
                {e.attachmentNames.length > 0 && (
                  <p className="mt-0.5 flex items-start gap-1 text-xs text-muted-foreground">
                    <Paperclip className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                    <span className="line-clamp-2">{e.attachmentNames.join(', ')}</span>
                  </p>
                )}
                {e.status === 'failed' && e.error && (
                  <p className="mt-1 line-clamp-2 rounded-md bg-red-50 px-2 py-1 text-xs text-red-800">{e.error}</p>
                )}
              </div>
              {e.status === 'failed' && <ResendEmailButton id={e.id} kind={e.kind} />}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
