'use server'

import { revalidatePath } from 'next/cache'
import { getFromAddress, isGmailConfigured, isMailjetConfigured } from '@/lib/email/config'
import { escapeHtml } from '@/lib/email/escape'
import { deliverEmail } from '@/lib/email/outbox'
import { resendEmailLog } from '@/lib/email/resend'
import { renderEmailLayout } from '@/lib/email/templates/layout'
import { isValidEmail } from '@/lib/email/transport'
import { requireRole } from '@/lib/rbac'

export type EmailActionState = { success: boolean; message: string }

export async function resendLoggedEmail(id: number): Promise<EmailActionState> {
  await requireRole(['super_admin', 'sales'])
  const res = await resendEmailLog(id)
  if (res.invoiceId) revalidatePath(`/dashboard/invoices/${res.invoiceId}`)
  revalidatePath('/dashboard/settings/email')
  return { success: res.ok, message: res.message }
}

export async function sendTestEmail(to: string): Promise<EmailActionState> {
  const session = await requireRole(['super_admin'])
  const address = to.trim() || session.user.email
  if (!isValidEmail(address)) return { success: false, message: 'Enter a valid email address.' }
  const from = getFromAddress()
  const provider = isGmailConfigured() ? 'Gmail (primary)' : isMailjetConfigured() ? 'Mailjet' : 'none'
  const html = renderEmailLayout({
    preheader: 'Test email from the DOFVICTO portal',
    title: 'Email is working',
    bodyHtml: `<p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:#3d5248;">This test was sent by ${escapeHtml(session.user.name)} from Settings → Email.</p>
      <p style="margin:0;font-size:13px;line-height:1.6;color:#5c6b63;">Sender: ${escapeHtml(`${from.name} <${from.email}>`)}<br/>Provider: ${escapeHtml(provider)}<br/>Time: ${escapeHtml(new Date().toLocaleString('en-KE', { timeZone: 'Africa/Nairobi' }))}</p>`,
  })
  const res = await deliverEmail(
    { to: address, subject: 'DOFVICTO test email ✔', html, text: 'Email from the DOFVICTO portal is working.' },
    { kind: 'test', sentBy: session.user.id },
  )
  revalidatePath('/dashboard/settings/email')
  return res.ok
    ? { success: true, message: `Test email sent to ${address} via ${res.provider === 'gmail' ? 'Gmail' : 'Mailjet'}. Check the inbox (and spam).` }
    : { success: false, message: `Failed: ${res.error ?? 'unknown error'}` }
}
