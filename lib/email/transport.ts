import nodemailer from 'nodemailer'
import {
  getFromAddress,
  isGmailConfigured,
  isMailjetConfigured,
} from '@/lib/email/config'

export type EmailAttachment = {
  filename: string
  content: Buffer
  contentType: string
}

export type SendEmailPayload = {
  to: string | string[]
  cc?: string | string[]
  bcc?: string | string[]
  subject: string
  html: string
  text?: string
  replyTo?: string
  attachments?: EmailAttachment[]
}

export type SendEmailResult = {
  ok: boolean
  provider?: 'gmail' | 'mailjet'
  error?: string
}

const EMAIL_RE = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/

/** Accepts a string with commas/semicolons/newlines or an array; returns unique valid addresses. */
export function normalizeRecipients(to: string | string[] | undefined | null): string[] {
  if (!to) return []
  const list = (Array.isArray(to) ? to : [to]).flatMap((e) => e.split(/[,;\n]/))
  const seen = new Set<string>()
  const out: string[] = []
  for (const raw of list) {
    const e = raw.trim()
    if (!e || !EMAIL_RE.test(e)) continue
    const key = e.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    out.push(e)
  }
  return out
}

export function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim())
}

async function sendViaGmail(payload: SendEmailPayload): Promise<SendEmailResult> {
  const from = getFromAddress()
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER!.trim(),
      pass: process.env.GMAIL_APP_PASSWORD!.trim(),
    },
  })

  try {
    const cc = normalizeRecipients(payload.cc)
    const bcc = normalizeRecipients(payload.bcc)
    await transporter.sendMail({
      from: `"${from.name}" <${from.email}>`,
      to: normalizeRecipients(payload.to).join(', '),
      cc: cc.length ? cc.join(', ') : undefined,
      bcc: bcc.length ? bcc.join(', ') : undefined,
      subject: payload.subject,
      html: payload.html,
      text: payload.text,
      replyTo: payload.replyTo,
      attachments: payload.attachments?.map((a) => ({
        filename: a.filename,
        content: a.content,
        contentType: a.contentType,
      })),
    })
    return { ok: true, provider: 'gmail' }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gmail send failed'
    console.error('[email:gmail]', message)
    return { ok: false, error: message }
  }
}

async function sendViaMailjet(payload: SendEmailPayload): Promise<SendEmailResult> {
  const from = getFromAddress()
  const publicKey = process.env.MJ_APIKEY_PUBLIC!.trim()
  const privateKey = process.env.MJ_APIKEY_PRIVATE!.trim()
  const auth = Buffer.from(`${publicKey}:${privateKey}`).toString('base64')

  const toList = (v: string | string[] | undefined) => normalizeRecipients(v).map((Email) => ({ Email }))
  const cc = toList(payload.cc)
  const bcc = toList(payload.bcc)

  try {
    const res = await fetch('https://api.mailjet.com/v3.1/send', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        Messages: [
          {
            From: { Email: from.email, Name: from.name },
            To: toList(payload.to),
            ...(cc.length ? { Cc: cc } : {}),
            ...(bcc.length ? { Bcc: bcc } : {}),
            Subject: payload.subject,
            HTMLPart: payload.html,
            TextPart: payload.text ?? stripHtml(payload.html),
            ...(payload.replyTo ? { ReplyTo: { Email: payload.replyTo } } : {}),
            ...(payload.attachments?.length
              ? {
                  Attachments: payload.attachments.map((a) => ({
                    ContentType: a.contentType,
                    Filename: a.filename,
                    Base64Content: a.content.toString('base64'),
                  })),
                }
              : {}),
          },
        ],
      }),
    })

    if (!res.ok) {
      const body = await res.text()
      console.error('[email:mailjet]', body)
      return { ok: false, error: `Mailjet HTTP ${res.status}: ${body.slice(0, 300)}` }
    }

    return { ok: true, provider: 'mailjet' }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Mailjet send failed'
    console.error('[email:mailjet]', message)
    return { ok: false, error: message }
  }
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

/**
 * Sends email via Gmail SMTP first; falls back to Mailjet if Gmail fails or is unconfigured.
 * Low level — prefer `deliverEmail` / `queueEmail` from `@/lib/email/outbox`, which also log.
 */
export async function sendEmail(payload: SendEmailPayload): Promise<SendEmailResult> {
  const recipients = normalizeRecipients(payload.to)
  if (recipients.length === 0) {
    return { ok: false, error: 'No valid recipient address' }
  }

  if (isGmailConfigured()) {
    const gmailResult = await sendViaGmail(payload)
    if (gmailResult.ok) return gmailResult
    if (isMailjetConfigured()) {
      console.warn('[email] Gmail failed, trying Mailjet fallback…')
      const mj = await sendViaMailjet(payload)
      return mj.ok ? mj : { ok: false, error: `Gmail: ${gmailResult.error} · Mailjet: ${mj.error}` }
    }
    return gmailResult
  }

  if (isMailjetConfigured()) {
    return sendViaMailjet(payload)
  }

  console.warn('[email] No provider configured (GMAIL_* or MJ_APIKEY_*)')
  return { ok: false, error: 'Email is not configured on the server (GMAIL_* or MJ_APIKEY_*).' }
}
