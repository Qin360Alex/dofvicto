'use server'

import { revalidatePath } from 'next/cache'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { customerBillingProfiles, customers } from '@/lib/db/schema'
import { isDocumentKind, renderTemplate, TEMPLATE_PLACEHOLDERS, type DocumentKind } from '@/lib/billing-types'
import { normalizeRecipients } from '@/lib/email/transport'
import { requireRole } from '@/lib/rbac'

export type BillingActionState = { success: boolean; message: string; field?: string }

const KNOWN_KEYS = new Set(TEMPLATE_PLACEHOLDERS.map((p) => p.key))

function unknownPlaceholders(template: string): string[] {
  return [...template.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!).filter((k) => !KNOWN_KEYS.has(k))
}

function invalidEmails(raw: string): string[] {
  const valid = new Set(normalizeRecipients(raw).map((e) => e.toLowerCase()))
  return raw
    .split(/[,;\n]/)
    .map((e) => e.trim())
    .filter((e) => e && !valid.has(e.toLowerCase()))
}

export async function saveBillingProfile(
  customerId: number,
  _prev: BillingActionState,
  formData: FormData,
): Promise<BillingActionState> {
  await requireRole(['super_admin', 'sales'])
  const [customer] = await db.select({ id: customers.id }).from(customers).where(eq(customers.id, customerId)).limit(1)
  if (!customer) return { success: false, message: 'Customer not found.' }

  const toRaw = String(formData.get('toEmails') ?? '')
  const ccRaw = String(formData.get('ccEmails') ?? '')
  const badTo = invalidEmails(toRaw)
  const badCc = invalidEmails(ccRaw)
  if (badTo.length) return { success: false, message: `Not a valid email: ${badTo.join(', ')}`, field: 'toEmails' }
  if (badCc.length) return { success: false, message: `Not a valid email: ${badCc.join(', ')}`, field: 'ccEmails' }
  const to = normalizeRecipients(toRaw)
  const cc = normalizeRecipients(ccRaw)

  const requiredDocs = formData
    .getAll('requiredDocs')
    .map(String)
    .filter(isDocumentKind) as DocumentKind[]

  const subjectTemplate = String(formData.get('subjectTemplate') ?? '').trim().slice(0, 250)
  const bodyTemplate = String(formData.get('bodyTemplate') ?? '').trim().slice(0, 6000)
  const unknown = [...unknownPlaceholders(subjectTemplate), ...unknownPlaceholders(bodyTemplate)]
  if (unknown.length) {
    return {
      success: false,
      message: `Unknown placeholder${unknown.length > 1 ? 's' : ''}: ${[...new Set(unknown)].map((u) => `{${u}}`).join(', ')}`,
      field: 'templates',
    }
  }
  if (subjectTemplate && !renderTemplate(subjectTemplate, { invoiceNumber: 'X', companyName: 'Y' }, 'subject')) {
    return { success: false, message: 'The subject would be empty — include {invoiceNumber}.', field: 'subjectTemplate' }
  }

  const termsRaw = Number(formData.get('paymentTermsDays') ?? 0)
  const paymentTermsDays = Number.isFinite(termsRaw) ? Math.min(180, Math.max(0, Math.round(termsRaw))) : 0
  const autoSend = formData.get('autoSend') === 'on'
  if (autoSend && to.length === 0) {
    return { success: false, message: 'Add at least one “To” email before turning on auto-send.', field: 'toEmails' }
  }

  const values = {
    contactName: String(formData.get('contactName') ?? '').trim().slice(0, 120) || null,
    toEmails: to.join(', ') || null,
    ccEmails: cc.join(', ') || null,
    requiredDocs: [...new Set(requiredDocs)].join(','),
    attachSystemPdf: formData.get('attachSystemPdf') === 'on',
    subjectTemplate: subjectTemplate || null,
    bodyTemplate: bodyTemplate || null,
    autoSend,
    paymentTermsDays,
    overdueReminders: formData.get('overdueReminders') === 'on',
    notes: String(formData.get('notes') ?? '').trim().slice(0, 2000) || null,
    updatedAt: new Date(),
  }

  await db
    .insert(customerBillingProfiles)
    .values({ customerId, ...values })
    .onConflictDoUpdate({ target: customerBillingProfiles.customerId, set: values })

  revalidatePath(`/dashboard/customers/${customerId}`)
  revalidatePath(`/dashboard/customers/${customerId}/billing`)
  revalidatePath('/dashboard/etims')
  return { success: true, message: 'Billing setup saved. New invoices for this customer will use it.' }
}
