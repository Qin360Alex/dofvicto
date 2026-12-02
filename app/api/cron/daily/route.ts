import { timingSafeEqual } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { runDailyAutomation } from '@/lib/automation'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

function authorised(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET?.trim()
  if (!secret) return false
  const header = request.headers.get('authorization') ?? ''
  const expected = `Bearer ${secret}`
  const a = Buffer.from(header)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

/**
 * Daily automation — triggered by netlify/functions/daily-automation.mjs (04:00 UTC = 07:00 Nairobi):
 * mark overdue invoices · weekly overdue reminders · retry failed emails · morning digest.
 * The scheduled function sends `Authorization: Bearer $CRON_SECRET`.
 */
export async function GET(request: NextRequest) {
  if (!process.env.CRON_SECRET?.trim()) {
    return NextResponse.json({ error: 'CRON_SECRET is not configured on the server.' }, { status: 503 })
  }
  if (!authorised(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const result = await runDailyAutomation()
    console.log('[cron:daily]', JSON.stringify(result))
    return NextResponse.json({ ok: true, ...result })
  } catch (err) {
    console.error('[cron:daily]', err)
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : 'failed' }, { status: 500 })
  }
}
