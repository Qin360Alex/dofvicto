import { eq, inArray } from 'drizzle-orm'
import { db } from '@/lib/db'
import { customerBillingProfiles, customers } from '@/lib/db/schema'
import {
  DEFAULT_BODY_TEMPLATE,
  DEFAULT_SUBJECT_TEMPLATE,
  parseRequiredDocs,
  type BillingProfile,
} from '@/lib/billing-types'

type ProfileRow = typeof customerBillingProfiles.$inferSelect

function toProfile(customerId: number, row: ProfileRow | undefined, fallbackEmail: string | null): BillingProfile {
  if (!row) {
    return {
      customerId,
      configured: false,
      contactName: '',
      toEmails: fallbackEmail ?? '',
      ccEmails: '',
      requiredDocs: ['etims_invoice'],
      attachSystemPdf: false,
      subjectTemplate: DEFAULT_SUBJECT_TEMPLATE,
      bodyTemplate: DEFAULT_BODY_TEMPLATE,
      autoSend: false,
      paymentTermsDays: 0,
      overdueReminders: false,
      notes: '',
    }
  }
  return {
    customerId,
    configured: true,
    contactName: row.contactName ?? '',
    toEmails: row.toEmails?.trim() || fallbackEmail || '',
    ccEmails: row.ccEmails ?? '',
    requiredDocs: parseRequiredDocs(row.requiredDocs),
    attachSystemPdf: row.attachSystemPdf,
    subjectTemplate: row.subjectTemplate?.trim() || DEFAULT_SUBJECT_TEMPLATE,
    bodyTemplate: row.bodyTemplate?.trim() || DEFAULT_BODY_TEMPLATE,
    autoSend: row.autoSend,
    paymentTermsDays: Math.max(0, row.paymentTermsDays ?? 0),
    overdueReminders: row.overdueReminders,
    notes: row.notes ?? '',
  }
}

/** Billing profile for a customer — defaults (using the customer's own email) when none saved. */
export async function getBillingProfile(customerId: number): Promise<BillingProfile> {
  const [customer] = await db.select({ email: customers.email }).from(customers).where(eq(customers.id, customerId)).limit(1)
  const [row] = await db
    .select()
    .from(customerBillingProfiles)
    .where(eq(customerBillingProfiles.customerId, customerId))
    .limit(1)
  return toProfile(customerId, row, customer?.email ?? null)
}

export async function getBillingProfiles(customerIds: number[]): Promise<Map<number, BillingProfile>> {
  const ids = [...new Set(customerIds)]
  const map = new Map<number, BillingProfile>()
  if (ids.length === 0) return map
  const [rows, custs] = await Promise.all([
    db.select().from(customerBillingProfiles).where(inArray(customerBillingProfiles.customerId, ids)),
    db.select({ id: customers.id, email: customers.email }).from(customers).where(inArray(customers.id, ids)),
  ])
  const rowBy = new Map(rows.map((r) => [r.customerId, r]))
  const emailBy = new Map(custs.map((c) => [c.id, c.email]))
  for (const id of ids) map.set(id, toProfile(id, rowBy.get(id), emailBy.get(id) ?? null))
  return map
}
