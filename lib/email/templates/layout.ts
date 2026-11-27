import { contact } from '@/lib/produce'
import { telHref, whatsappHref } from '@/lib/contact-links'
import { BRAND, getAppUrl } from '@/lib/email/config'
import { escapeHtml } from '@/lib/email/escape'

export type EmailLayoutOptions = {
  preheader?: string
  title: string
  bodyHtml: string
  cta?: { label: string; href: string }
  footerNote?: string
}

export function renderEmailLayout(options: EmailLayoutOptions): string {
  const { preheader, title, bodyHtml, cta, footerNote } = options
  const appUrl = getAppUrl()
  const waLink = whatsappHref()

  const ctaBlock = cta
    ? `
      <tr>
        <td style="padding:8px 0 24px;">
          <a href="${escapeHtml(cta.href)}" style="display:inline-block;background:${BRAND.primary};color:#ffffff;font-weight:600;font-size:14px;text-decoration:none;padding:12px 28px;border-radius:10px;">
            ${escapeHtml(cta.label)}
          </a>
        </td>
      </tr>`
    : ''

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <meta name="color-scheme" content="light"/>
  <title>${escapeHtml(title)}</title>
  ${preheader ? `<span style="display:none;max-height:0;overflow:hidden;">${escapeHtml(preheader)}</span>` : ''}
</head>
<body style="margin:0;padding:0;background:${BRAND.background};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1a2e24;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.background};padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${BRAND.card};border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(30,77,58,0.08);border:1px solid #e2ebe6;">
          <tr>
            <td style="background:linear-gradient(135deg,${BRAND.primary} 0%,#2d6a4f 100%);padding:28px 32px;">
              <p style="margin:0;font-size:22px;font-weight:700;letter-spacing:0.04em;color:#ffffff;">${BRAND.name}</p>
              <p style="margin:6px 0 0;font-size:12px;color:rgba(255,255,255,0.85);">${BRAND.tagline}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <h1 style="margin:0 0 16px;font-size:20px;font-weight:600;color:${BRAND.primary};line-height:1.3;">${escapeHtml(title)}</h1>
              ${bodyHtml}
              ${ctaBlock}
            </td>
          </tr>
          <tr>
            <td style="padding:0 32px 28px;border-top:1px solid #e8efe9;">
              <p style="margin:20px 0 8px;font-size:12px;color:${BRAND.muted};line-height:1.6;">
                ${footerNote ? `${escapeHtml(footerNote)}<br/><br/>` : ''}
                <strong>${BRAND.name}</strong> · ${escapeHtml(contact.location)}<br/>
                <a href="${telHref(contact.phonePrimary)}" style="color:${BRAND.primary};text-decoration:none;">${escapeHtml(contact.phonePrimary)}</a>
                · <a href="mailto:${contact.email}" style="color:${BRAND.primary};text-decoration:none;">${escapeHtml(contact.email)}</a><br/>
                <a href="${waLink}" style="color:${BRAND.accent};text-decoration:none;font-weight:500;">Chat on WhatsApp</a>
                · <a href="${escapeHtml(appUrl)}" style="color:${BRAND.muted};text-decoration:none;">${escapeHtml(appUrl.replace(/^https?:\/\//, ''))}</a>
              </p>
            </td>
          </tr>
        </table>
        <p style="margin:16px 0 0;font-size:11px;color:#8a9a92;">You received this email from ${BRAND.name}. Please do not reply to automated messages unless a contact is provided.</p>
      </td>
    </tr>
  </table>
</body>
</html>`
}

export function detailRow(label: string, value: string): string {
  return `
    <tr>
      <td style="padding:8px 0;font-size:13px;color:${BRAND.muted};width:120px;vertical-align:top;">${escapeHtml(label)}</td>
      <td style="padding:8px 0;font-size:14px;color:#1a2e24;font-weight:500;">${value}</td>
    </tr>`
}

export function detailsTable(rows: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0;background:#f8faf8;border-radius:12px;padding:4px 16px;border:1px solid #e8efe9;">${rows}</table>`
}

export function lineItemsTable(
  headers: [string, string, string, string],
  rows: Array<{ cols: [string, string, string, string]; bold?: boolean }>,
  totalLabel: string,
  totalValue: string,
): string {
  const head = headers
    .map(
      (h) =>
        `<th align="left" style="padding:10px 8px;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;color:${BRAND.muted};border-bottom:1px solid #e2ebe6;">${escapeHtml(h)}</th>`,
    )
    .join('')

  const body = rows
    .map((row) => {
      const weight = row.bold ? 'font-weight:600;' : ''
      return `<tr>${row.cols
        .map(
          (c, i) =>
            `<td align="${i > 0 ? 'right' : 'left'}" style="padding:10px 8px;font-size:13px;color:#1a2e24;border-bottom:1px solid #f0f4f1;${weight}">${escapeHtml(c)}</td>`,
        )
        .join('')}</tr>`
    })
    .join('')

  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;border:1px solid #e2ebe6;border-radius:12px;overflow:hidden;">
      <thead><tr style="background:#f4f7f4;">${head}</tr></thead>
      <tbody>${body}
        <tr style="background:#f8faf8;">
          <td colspan="3" align="right" style="padding:14px 8px;font-size:13px;font-weight:600;color:${BRAND.primary};">${escapeHtml(totalLabel)}</td>
          <td align="right" style="padding:14px 8px;font-size:15px;font-weight:700;color:${BRAND.primary};">${escapeHtml(totalValue)}</td>
        </tr>
      </tbody>
    </table>`
}
