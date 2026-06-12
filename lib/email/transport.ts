import nodemailer from 'nodemailer'
import {
  getFromAddress,
  isGmailConfigured,
  isMailjetConfigured,
} from '@/lib/email/config'

export type SendEmailPayload = {
  to: string | string[]
  subject: string
  html: string
  text?: string
  replyTo?: string
}

export type SendEmailResult = {
  ok: boolean
  provider?: 'gmail' | 'mailjet'
  error?: string
}

function normalizeRecipients(to: string | string[]): string[] {
  const list = Array.isArray(to) ? to : [to]
  return list.map((e) => e.trim()).filter(Boolean)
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
    await transporter.sendMail({
      from: `"${from.name}" <${from.email}>`,
      to: normalizeRecipients(payload.to).join(', '),
      subject: payload.subject,
      html: payload.html,
      text: payload.text,
      replyTo: payload.replyTo,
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

  const recipients = normalizeRecipients(payload.to).map((Email) => ({ Email }))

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
            To: recipients,
            Subject: payload.subject,
            HTMLPart: payload.html,
            TextPart: payload.text ?? stripHtml(payload.html),
            ...(payload.replyTo ? { ReplyTo: { Email: payload.replyTo } } : {}),
          },
        ],
      }),
    })

    if (!res.ok) {
      const body = await res.text()
      console.error('[email:mailjet]', body)
      return { ok: false, error: `Mailjet HTTP ${res.status}` }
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
 */
export async function sendEmail(payload: SendEmailPayload): Promise<SendEmailResult> {
  const recipients = normalizeRecipients(payload.to)
  if (recipients.length === 0) {
    return { ok: false, error: 'No recipients' }
  }

  if (isGmailConfigured()) {
    const gmailResult = await sendViaGmail(payload)
    if (gmailResult.ok) return gmailResult
    if (isMailjetConfigured()) {
      console.warn('[email] Gmail failed, trying Mailjet fallback…')
      return sendViaMailjet(payload)
    }
    return gmailResult
  }

  if (isMailjetConfigured()) {
    return sendViaMailjet(payload)
  }

  console.warn('[email] No provider configured (GMAIL_* or MJ_APIKEY_*)')
  return { ok: false, error: 'Email not configured' }
}

/**
 * Fire-and-forget helper — logs failures but does not throw.
 */
export function sendEmailAsync(payload: SendEmailPayload): void {
  sendEmail(payload).then((result) => {
    if (!result.ok) {
      console.error('[email] Delivery failed:', result.error)
    }
  })
}
