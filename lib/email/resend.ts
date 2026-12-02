import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { emailLog, invoices } from '@/lib/db/schema'
import { NON_RESENDABLE_KINDS, recordResend, type AttachmentRef, type EmailKind } from '@/lib/email/outbox'
import { normalizeRecipients, sendEmail } from '@/lib/email/transport'
import { resolveAttachments } from '@/lib/invoice-dispatch'
import { getSettings } from '@/lib/settings'

export type ResendResult = { ok: boolean; message: string; invoiceId?: number }

/** Re-send a failed email from the log (rebuilding its attachments). No auth — callers check. */
export async function resendEmailLog(id: number): Promise<ResendResult> {
  const [row] = await db.select().from(emailLog).where(eq(emailLog.id, id)).limit(1)
  if (!row) return { ok: false, message: 'Email not found.' }
  if (NON_RESENDABLE_KINDS.includes(row.kind as EmailKind)) {
    return { ok: false, message: 'Sign-in emails are never stored with the password. Use “Reset password” on the Team page instead.' }
  }
  if (row.status === 'sent') return { ok: false, message: 'This email was already delivered.' }
  if (!row.html) return { ok: false, message: 'This email has no stored content to resend.' }

  const refs = Array.isArray(row.attachments) ? (row.attachments as AttachmentRef[]) : []
  const { files, errors } = await resolveAttachments(refs)
  if (errors.length) return { ok: false, message: `Could not rebuild attachments: ${errors.join('; ')}` }

  const settings = await getSettings()
  const result = await sendEmail({
    to: row.toAddr,
    cc: row.ccAddr ?? undefined,
    bcc: row.kind === 'invoice' ? normalizeRecipients(settings.email.accountsCopy) : undefined,
    subject: row.subject,
    html: row.html,
    text: row.textBody ?? undefined,
    replyTo: row.replyTo ?? undefined,
    attachments: files,
  })
  await recordResend(row.id, result)

  let invoiceId: number | undefined
  if (result.ok && row.kind === 'invoice' && row.relatedType === 'invoice' && row.relatedId) {
    invoiceId = row.relatedId
    const [inv] = await db.select({ status: invoices.status }).from(invoices).where(eq(invoices.id, row.relatedId)).limit(1)
    await db
      .update(invoices)
      .set({
        status: inv?.status === 'draft' ? 'sent' : inv?.status,
        sentToCustomerAt: new Date(),
        sentToCustomerTo: [row.toAddr, row.ccAddr].filter(Boolean).join(', '),
        updatedAt: new Date(),
      })
      .where(eq(invoices.id, row.relatedId))
  }
  return result.ok
    ? { ok: true, message: `Delivered to ${row.toAddr}.`, invoiceId }
    : { ok: false, message: `Still failing: ${result.error ?? 'unknown error'}` }
}
