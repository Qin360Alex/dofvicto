/**
 * Netlify Scheduled Function — runs the daily automation every morning at 07:00 Nairobi (04:00 UTC):
 * mark overdue invoices · weekly payment reminders · retry failed emails · morning digest.
 *
 * It calls the app's own /api/cron/daily route with the shared CRON_SECRET, so the logic lives in
 * one place (lib/automation.ts). Set CRON_SECRET in Netlify → Site configuration → Environment variables.
 */
export default async () => {
  const base = process.env.URL || process.env.DEPLOY_PRIME_URL
  const secret = process.env.CRON_SECRET
  if (!base || !secret) {
    console.error('[daily-automation] URL or CRON_SECRET missing — skipped')
    return new Response('missing configuration', { status: 500 })
  }
  const res = await fetch(`${base.replace(/\/$/, '')}/api/cron/daily`, {
    headers: { authorization: `Bearer ${secret}` },
  })
  const body = await res.text()
  console.log(`[daily-automation] ${res.status} ${body.slice(0, 500)}`)
  return new Response(body, { status: res.status })
}

export const config = {
  schedule: '0 4 * * *',
}
