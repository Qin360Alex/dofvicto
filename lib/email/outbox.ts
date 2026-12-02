import { after } from 'next/server'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { emailLog } from '@/lib/db/schema'
import { normalizeRecipients, sendEmail, type SendEmailPayload, type SendEmailResult } from '@/lib/email/transport'

/** How to rebuild an attachment later (resend) without storing file bytes in the log. */
export type AttachmentRef =
  | { type: 'document'; documentId: number; filename: string }
  | { type: 'invoice_pdf'; invoiceId: number; filename: string }
  | { type: 'delivery_note_pdf'; deliveryId: number; filename: string }

export type EmailKind =
  | 'staff_invite'
  | 'staff_password_reset'
  | 'lead_staff'
  | 'lead_customer'
  | 'lead_assigned'
  | 'lead_status'
  | 'quotation'
  | 'order_status'
  | 'order_staff'
  | 'invoice'
  | 'invoice_reminder'
  | 'delivery_staff'
  | 'delivery_customer'
  | 'stock_confirm'
  | 'low_stock'
  | 'daily_digest'
  | 'test'

/** Kinds whose stored body is redacted — they must be re-issued from their source screen, not resent. */
export const NON_RESENDABLE_KINDS: readonly EmailKind[] = ['staff_invite', 'staff_password_reset']

export const EMAIL_KIND_LABELS: Record<EmailKind, string> = {
  staff_invite: 'Team invite',
  staff_password_reset: 'Password reset',
  lead_staff: 'New lead alert',
  lead_customer: 'Quote request confirmation',
  lead_assigned: 'Lead assigned',
  lead_status: 'Lead update',
  quotation: 'Quotation',
  order_status: 'Order update',
  order_staff: 'Order alert',
  invoice: 'Invoice',
  invoice_reminder: 'Payment reminder',
  delivery_staff: 'Delivery scheduled (staff)',
  delivery_customer: 'Delivery scheduled',
  stock_confirm: 'Stock confirmation',
  low_stock: 'Low stock alert',
  daily_digest: 'Daily digest',
  test: 'Test email',
}

export type EmailMeta = {
  kind: EmailKind
  relatedType?: 'invoice' | 'order' | 'quotation' | 'lead' | 'delivery' | 'user' | 'product' | 'customer'
  relatedId?: number
  /** Staff user id that triggered the send (null for system/cron). */
  sentBy?: string | null
  attachmentRefs?: AttachmentRef[]
  /** Replace the stored body (e.g. to keep passwords out of the log). Resend is disabled for these. */
  redactedBody?: { html: string; text?: string }
}

export type DeliverResult = SendEmailResult & { logId?: number }

async function writeLog(payload: SendEmailPayload, meta: EmailMeta, result: SendEmailResult): Promise<number | undefined> {
  try {
    const [row] = await db
      .insert(emailLog)
      .values({
        kind: meta.kind,
        toAddr: normalizeRecipients(payload.to).join(', ') || String(payload.to),
        ccAddr: normalizeRecipients(payload.cc).join(', ') || null,
        subject: payload.subject,
        status: result.ok ? 'sent' : 'failed',
        provider: result.provider ?? null,
        error: result.ok ? null : (result.error ?? 'Unknown error').slice(0, 1000),
        relatedType: meta.relatedType ?? null,
        relatedId: meta.relatedId ?? null,
        html: meta.redactedBody?.html ?? payload.html,
        textBody: meta.redactedBody ? (meta.redactedBody.text ?? null) : (payload.text ?? null),
        replyTo: payload.replyTo ?? null,
        attachments: meta.attachmentRefs?.length ? meta.attachmentRefs : null,
        sentBy: meta.sentBy ?? null,
      })
      .returning({ id: emailLog.id })
    return row?.id
  } catch (err) {
    console.error('[email:log] could not record email:', err instanceof Error ? err.message : err)
    return undefined
  }
}

/** Send now, record the outcome in the email log, and return it. Never throws. */
export async function deliverEmail(payload: SendEmailPayload, meta: EmailMeta): Promise<DeliverResult> {
  let result: SendEmailResult
  try {
    result = await sendEmail(payload)
  } catch (err) {
    result = { ok: false, error: err instanceof Error ? err.message : 'Send failed' }
  }
  if (!result.ok) console.error(`[email:${meta.kind}] delivery failed:`, result.error)
  const logId = await writeLog(payload, meta, result)
  return { ...result, logId }
}

/** Update an existing log row after a resend attempt. */
export async function recordResend(logId: number, result: SendEmailResult): Promise<void> {
  const [row] = await db.select({ attempts: emailLog.attempts }).from(emailLog).where(eq(emailLog.id, logId)).limit(1)
  await db
    .update(emailLog)
    .set({
      status: result.ok ? 'sent' : 'failed',
      provider: result.provider ?? null,
      error: result.ok ? null : (result.error ?? 'Unknown error').slice(0, 1000),
      attempts: (row?.attempts ?? 1) + 1,
      updatedAt: new Date(),
    })
    .where(eq(emailLog.id, logId))
}

/**
 * Send after the response is returned, without blocking the user — but unlike a bare
 * fire-and-forget promise, the platform keeps the function alive until it finishes
 * (Next.js `after`). Falls back to a detached promise outside a request (scripts).
 */
export function queueEmail(payload: SendEmailPayload, meta: EmailMeta): void {
  const task = () => deliverEmail(payload, meta).then(() => undefined)
  try {
    after(task)
  } catch {
    void task()
  }
}
