import { and, eq, gte, isNull, lt, or, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { emailLog, invoices } from '@/lib/db/schema'
import { getBillingProfiles } from '@/lib/billing-profiles'
import { getAppUrl, getSalesNotificationEmail } from '@/lib/email/config'
import { escapeHtml, nl2br } from '@/lib/email/escape'
import { deliverEmail, NON_RESENDABLE_KINDS } from '@/lib/email/outbox'
import { resendEmailLog } from '@/lib/email/resend'
import { detailRow, detailsTable, renderEmailLayout } from '@/lib/email/templates/layout'
import { normalizeRecipients } from '@/lib/email/transport'
import { getEtimsQueue } from '@/lib/etims-queue'
import { formatKes } from '@/lib/format-money'
import { getInvoicesWithItems } from '@/lib/invoices'
import { invoiceBuyerName } from '@/lib/invoice-types'
import { getSettings } from '@/lib/settings'

const DAY = 864e5
const dateFmt = new Intl.DateTimeFormat('en-KE', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Nairobi' })

/** Sent / draft invoices with a balance, more than a day past due → overdue. */
export async function markOverdueInvoices(now = new Date()): Promise<number> {
  const cutoff = new Date(now.getTime() - DAY)
  const rows = await db
    .update(invoices)
    .set({ status: 'overdue', updatedAt: now })
    .where(
      and(
        eq(invoices.status, 'sent'),
        lt(invoices.dueDate, cutoff),
        sql`${invoices.total}::numeric > ${invoices.amountPaid}::numeric`,
      ),
    )
    .returning({ id: invoices.id })
  return rows.length
}

/** Weekly polite reminders for overdue invoices whose buyer opted in. */
export async function sendOverdueReminders(now = new Date()): Promise<{ sent: number; failed: number }> {
  const weekAgo = new Date(now.getTime() - 7 * DAY)
  const due = await db
    .select({ id: invoices.id, customerId: invoices.customerId })
    .from(invoices)
    .where(and(eq(invoices.status, 'overdue'), or(isNull(invoices.lastReminderAt), lt(invoices.lastReminderAt, weekAgo))))
    .limit(50)
  if (due.length === 0) return { sent: 0, failed: 0 }

  const profiles = await getBillingProfiles(due.map((d) => d.customerId))
  const optedIn = due.filter((d) => profiles.get(d.customerId)?.overdueReminders)
  if (optedIn.length === 0) return { sent: 0, failed: 0 }

  const [settings, rows] = await Promise.all([getSettings(), getInvoicesWithItems(optedIn.map((d) => d.id))])
  let sent = 0
  let failed = 0
  for (const inv of rows) {
    const profile = profiles.get(inv.customerId)!
    const to = normalizeRecipients(profile.toEmails || inv.customerEmail || '')
    if (to.length === 0) continue
    const balance = Math.max(0, parseFloat(inv.total) - parseFloat(inv.amountPaid))
    if (balance <= 0) continue
    const company = settings.business.tradingName || settings.business.legalName
    const body = [
      `Dear ${profile.contactName || 'Accounts team'},`,
      '',
      `This is a friendly reminder that invoice ${inv.invoiceNumber}${inv.lpoReference ? ` (LPO ${inv.lpoReference})` : ''} was due on ${inv.dueDate ? dateFmt.format(new Date(inv.dueDate)) : 'delivery'} and ${formatKes(balance)} is still outstanding.`,
      '',
      'If you have already paid, thank you — please reply with the payment reference so we can update our records.',
    ].join('\n')
    const html = renderEmailLayout({
      preheader: `${inv.invoiceNumber} · ${formatKes(balance)} outstanding`,
      title: `Payment reminder · ${inv.invoiceNumber}`,
      bodyHtml: `<div style="margin:0 0 8px;font-size:15px;line-height:1.65;color:#3d5248;">${nl2br(body)}</div>
        ${detailsTable(
          [
            detailRow('Invoice', escapeHtml(inv.invoiceNumber)),
            inv.etimsInvoiceNumber ? detailRow('eTIMS no.', escapeHtml(inv.etimsInvoiceNumber)) : '',
            detailRow('Outstanding', `<strong>${escapeHtml(formatKes(balance))}</strong>`),
            settings.payment.mpesaPaybill
              ? detailRow('M-Pesa Paybill', escapeHtml(`${settings.payment.mpesaPaybill}${settings.payment.mpesaAccount ? ` · ${settings.payment.mpesaAccount}` : ''}`))
              : '',
            settings.payment.bankAccountNumber
              ? detailRow('Bank', escapeHtml([settings.payment.bankName, `A/C ${settings.payment.bankAccountNumber}`].filter(Boolean).join(' · ')))
              : '',
          ].join(''),
        )}`,
      footerNote: `${company} · automated reminder`,
    })
    const res = await deliverEmail(
      {
        to,
        cc: normalizeRecipients(profile.ccEmails),
        bcc: normalizeRecipients(settings.email.accountsCopy),
        subject: `Payment reminder: ${inv.invoiceNumber} · ${formatKes(balance)} · ${company}`,
        html,
        text: body,
        replyTo: settings.email.replyTo || undefined,
      },
      { kind: 'invoice_reminder', relatedType: 'invoice', relatedId: inv.id, sentBy: null },
    )
    if (res.ok) {
      sent++
      await db.update(invoices).set({ lastReminderAt: now }).where(eq(invoices.id, inv.id))
    } else failed++
  }
  return { sent, failed }
}

/** Retry emails that failed in the last 24h (max 3 attempts each). */
export async function retryFailedEmails(now = new Date()): Promise<{ retried: number; recovered: number }> {
  const since = new Date(now.getTime() - DAY)
  const rows = await db
    .select({ id: emailLog.id, kind: emailLog.kind })
    .from(emailLog)
    .where(and(eq(emailLog.status, 'failed'), gte(emailLog.createdAt, since), lt(emailLog.attempts, 3)))
    .limit(25)
  let recovered = 0
  const eligible = rows.filter((r) => !(NON_RESENDABLE_KINDS as readonly string[]).includes(r.kind))
  for (const r of eligible) {
    const res = await resendEmailLog(r.id)
    if (res.ok) recovered++
  }
  return { retried: eligible.length, recovered }
}

/** Morning summary for the office: eTIMS queue, overdue money and failed emails. */
export async function sendDailyDigest(now = new Date()): Promise<{ sent: boolean; reason?: string }> {
  const settings = await getSettings()
  if (!settings.email.dailyDigest) return { sent: false, reason: 'disabled' }

  const [{ rows, counts }, overdue, failed] = await Promise.all([
    getEtimsQueue(),
    db
      .select({ id: invoices.id })
      .from(invoices)
      .where(eq(invoices.status, 'overdue')),
    db
      .select({ id: emailLog.id, subject: emailLog.subject, toAddr: emailLog.toAddr })
      .from(emailLog)
      .where(and(eq(emailLog.status, 'failed'), gte(emailLog.createdAt, new Date(now.getTime() - DAY))))
      .limit(10),
  ])
  const overdueRows = overdue.length ? await getInvoicesWithItems(overdue.map((o) => o.id)) : []
  const overdueTotal = overdueRows.reduce((s, i) => s + Math.max(0, parseFloat(i.total) - parseFloat(i.amountPaid)), 0)
  const work = counts.submit + counts.signed + counts.ready + counts.docs
  if (work === 0 && overdueRows.length === 0 && failed.length === 0) return { sent: false, reason: 'nothing to report' }

  const app = getAppUrl()
  const link = (path: string, label: string) => `<a href="${escapeHtml(app + path)}" style="color:#1e4d3a;font-weight:600;">${escapeHtml(label)}</a>`
  const list = (items: string[]) =>
    items.length ? `<ul style="margin:6px 0 0;padding-left:18px;font-size:13px;line-height:1.7;color:#3d5248;">${items.join('')}</ul>` : ''

  const readyList = rows
    .filter((r) => r.tab === 'ready')
    .slice(0, 8)
    .map((r) => `<li>${escapeHtml(r.invoiceNumber)} · ${escapeHtml(r.buyerName)} · ${escapeHtml(formatKes(r.total))}</li>`)
  const overdueList = overdueRows
    .slice(0, 8)
    .map(
      (i) =>
        `<li>${escapeHtml(i.invoiceNumber)} · ${escapeHtml(invoiceBuyerName(i))} · ${escapeHtml(formatKes(Math.max(0, parseFloat(i.total) - parseFloat(i.amountPaid))))}</li>`,
    )
  const failedList = failed.map((f) => `<li>${escapeHtml(f.subject)} → ${escapeHtml(f.toAddr)}</li>`)

  const html = renderEmailLayout({
    preheader: `${work} invoice${work === 1 ? '' : 's'} in the eTIMS queue · ${overdueRows.length} overdue`,
    title: `Good morning — ${dateFmt.format(now)}`,
    bodyHtml: `
      ${detailsTable(
        [
          detailRow('To key into eTIMS', `${counts.submit} · ${link('/dashboard/etims?tab=submit', 'open')}`),
          detailRow('Awaiting signed copy', `${counts.signed} · ${link('/dashboard/etims?tab=signed', 'upload')}`),
          detailRow('Ready to send', `${counts.ready} · ${link('/dashboard/etims?tab=ready', 'send')}`),
          detailRow('Missing documents', `${counts.docs} · ${link('/dashboard/etims?tab=docs', 'review')}`),
          detailRow('Overdue', `${overdueRows.length} · ${escapeHtml(formatKes(overdueTotal))} · ${link('/dashboard/books/ar', 'receivables')}`),
          detailRow('Failed emails (24h)', `${failed.length}${failed.length ? ` · ${link('/dashboard/settings/email?status=failed', 'retry')}` : ''}`),
        ].join(''),
      )}
      ${readyList.length ? `<p style="margin:16px 0 0;font-size:13px;font-weight:600;color:#1e4d3a;">Ready to send</p>${list(readyList)}` : ''}
      ${overdueList.length ? `<p style="margin:16px 0 0;font-size:13px;font-weight:600;color:#1e4d3a;">Overdue</p>${list(overdueList)}` : ''}
      ${failedList.length ? `<p style="margin:16px 0 0;font-size:13px;font-weight:600;color:#8a1c1c;">Emails that failed</p>${list(failedList)}` : ''}`,
    cta: { label: 'Open eTIMS & sending', href: `${app}/dashboard/etims` },
    footerNote: 'Turn this off in Settings → Email.',
  })

  const to = normalizeRecipients(settings.email.digestTo || getSalesNotificationEmail())
  if (to.length === 0) return { sent: false, reason: 'no recipient' }
  const res = await deliverEmail(
    { to, subject: `DOFVICTO daily: ${work} in eTIMS queue · ${overdueRows.length} overdue`, html, text: `eTIMS queue ${work}, overdue ${overdueRows.length}` },
    { kind: 'daily_digest', sentBy: null },
  )
  return { sent: res.ok, reason: res.ok ? undefined : res.error }
}

export async function runDailyAutomation(now = new Date()) {
  const overdue = await markOverdueInvoices(now)
  const reminders = await sendOverdueReminders(now)
  const retries = await retryFailedEmails(now)
  const digest = await sendDailyDigest(now)
  return { overdue, reminders, retries, digest }
}

