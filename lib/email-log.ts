import { and, desc, eq, gte, ilike, or, sql, type SQL } from 'drizzle-orm'
import { db } from '@/lib/db'
import { emailLog, user } from '@/lib/db/schema'
import { EMAIL_KIND_LABELS, type EmailKind } from '@/lib/email/outbox'

export type EmailLogRow = {
  id: number
  kind: string
  kindLabel: string
  toAddr: string
  ccAddr: string | null
  subject: string
  status: 'sent' | 'failed'
  provider: string | null
  error: string | null
  attempts: number
  relatedType: string | null
  relatedId: number | null
  attachmentNames: string[]
  sentByName: string | null
  createdAt: Date
  updatedAt: Date
}

const select = {
  id: emailLog.id,
  kind: emailLog.kind,
  toAddr: emailLog.toAddr,
  ccAddr: emailLog.ccAddr,
  subject: emailLog.subject,
  status: emailLog.status,
  provider: emailLog.provider,
  error: emailLog.error,
  attempts: emailLog.attempts,
  relatedType: emailLog.relatedType,
  relatedId: emailLog.relatedId,
  attachments: emailLog.attachments,
  sentByName: user.name,
  createdAt: emailLog.createdAt,
  updatedAt: emailLog.updatedAt,
}

type Raw = {
  [K in keyof typeof select]: unknown
}

function map(r: Raw): EmailLogRow {
  const atts = Array.isArray(r.attachments) ? (r.attachments as { filename?: string }[]) : []
  const kind = String(r.kind)
  return {
    id: r.id as number,
    kind,
    kindLabel: EMAIL_KIND_LABELS[kind as EmailKind] ?? kind,
    toAddr: r.toAddr as string,
    ccAddr: (r.ccAddr as string | null) ?? null,
    subject: r.subject as string,
    status: r.status === 'sent' ? 'sent' : 'failed',
    provider: (r.provider as string | null) ?? null,
    error: (r.error as string | null) ?? null,
    attempts: (r.attempts as number) ?? 1,
    relatedType: (r.relatedType as string | null) ?? null,
    relatedId: (r.relatedId as number | null) ?? null,
    attachmentNames: atts.map((a) => a.filename ?? '').filter(Boolean),
    sentByName: (r.sentByName as string | null) ?? null,
    createdAt: r.createdAt as Date,
    updatedAt: r.updatedAt as Date,
  }
}

export async function getEmailsFor(relatedType: string, relatedId: number, limit = 20): Promise<EmailLogRow[]> {
  const rows = await db
    .select(select)
    .from(emailLog)
    .leftJoin(user, eq(emailLog.sentBy, user.id))
    .where(and(eq(emailLog.relatedType, relatedType), eq(emailLog.relatedId, relatedId)))
    .orderBy(desc(emailLog.createdAt))
    .limit(limit)
  return rows.map((r) => map(r as Raw))
}

export async function listEmailLog(filters: {
  status?: 'sent' | 'failed'
  kind?: string
  q?: string
  limit?: number
  offset?: number
}): Promise<{ rows: EmailLogRow[]; total: number }> {
  const where: SQL[] = []
  if (filters.status) where.push(eq(emailLog.status, filters.status))
  if (filters.kind) where.push(eq(emailLog.kind, filters.kind))
  if (filters.q?.trim()) {
    const q = `%${filters.q.trim().replace(/[%_]/g, '\\$&')}%`
    where.push(or(ilike(emailLog.toAddr, q), ilike(emailLog.subject, q))!)
  }
  const cond = where.length ? and(...where) : undefined
  const [rows, [count]] = await Promise.all([
    db
      .select(select)
      .from(emailLog)
      .leftJoin(user, eq(emailLog.sentBy, user.id))
      .where(cond)
      .orderBy(desc(emailLog.createdAt))
      .limit(Math.min(filters.limit ?? 50, 200))
      .offset(filters.offset ?? 0),
    db.select({ n: sql<number>`count(*)::int` }).from(emailLog).where(cond),
  ])
  return { rows: rows.map((r) => map(r as Raw)), total: count?.n ?? 0 }
}

export async function getEmailStats(sinceDays = 7): Promise<{ sent: number; failed: number }> {
  const since = new Date(Date.now() - sinceDays * 864e5)
  const rows = await db
    .select({ status: emailLog.status, n: sql<number>`count(*)::int` })
    .from(emailLog)
    .where(gte(emailLog.createdAt, since))
    .groupBy(emailLog.status)
  return {
    sent: rows.find((r) => r.status === 'sent')?.n ?? 0,
    failed: rows.find((r) => r.status === 'failed')?.n ?? 0,
  }
}
