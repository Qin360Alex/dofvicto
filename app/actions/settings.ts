'use server'

import { revalidatePath } from 'next/cache'
import { requireRole } from '@/lib/rbac'
import { getSettings, saveSettings } from '@/lib/settings'
import type { AppSettings } from '@/lib/settings-types'
import { normalizeRecipients } from '@/lib/email/transport'
import { isTaxCode, isValidKraPin, normaliseKraPin } from '@/lib/tax'

export type SettingsActionState = { success: boolean; message: string; field?: string }

const str = (fd: FormData, key: string, max = 200) => String(fd.get(key) ?? '').trim().slice(0, max)

/**
 * Saves whichever settings sections the form contains (a hidden `sections` field lists them),
 * leaving the others untouched.
 */
export async function saveAppSettings(_prev: SettingsActionState, fd: FormData): Promise<SettingsActionState> {
  await requireRole(['super_admin'])
  const current = await getSettings()
  const sections = new Set(String(fd.get('sections') ?? '').split(','))
  const next: AppSettings = structuredClone(current)

  if (sections.has('business')) {
    const legalName = str(fd, 'legalName', 120)
    if (!legalName) return { success: false, message: 'Registered business name is required.', field: 'legalName' }
    const kraPin = normaliseKraPin(str(fd, 'kraPin', 20))
    if (kraPin && !isValidKraPin(kraPin)) {
      return { success: false, message: 'KRA PIN should look like P051234567X (letter, 9 digits, letter).', field: 'kraPin' }
    }
    const email = str(fd, 'businessEmail', 120)
    if (email && normalizeRecipients(email).length === 0) return { success: false, message: 'Business email is not valid.', field: 'businessEmail' }
    next.business = {
      legalName,
      tradingName: str(fd, 'tradingName', 120),
      kraPin,
      physicalAddress: str(fd, 'physicalAddress', 200),
      postalAddress: str(fd, 'postalAddress', 120),
      phone: str(fd, 'businessPhone', 60),
      email,
      website: str(fd, 'website', 120),
    }
  }

  if (sections.has('tax')) {
    const code = str(fd, 'defaultTaxCode', 2)
    next.tax = {
      defaultTaxCode: isTaxCode(code) ? code : current.tax.defaultTaxCode,
      pricesIncludeVat: fd.get('pricesIncludeVat') === 'on',
    }
  }

  if (sections.has('payment')) {
    next.payment = {
      mpesaPaybill: str(fd, 'mpesaPaybill', 20).replace(/\s+/g, ''),
      mpesaAccount: str(fd, 'mpesaAccount', 40),
      mpesaTill: str(fd, 'mpesaTill', 20).replace(/\s+/g, ''),
      bankName: str(fd, 'bankName', 80),
      bankBranch: str(fd, 'bankBranch', 80),
      bankAccountName: str(fd, 'bankAccountName', 120),
      bankAccountNumber: str(fd, 'bankAccountNumber', 40),
    }
    if (next.payment.mpesaPaybill && !/^\d{5,7}$/.test(next.payment.mpesaPaybill)) {
      return { success: false, message: 'M-Pesa Paybill should be 5–7 digits.', field: 'mpesaPaybill' }
    }
    if (next.payment.mpesaTill && !/^\d{5,8}$/.test(next.payment.mpesaTill)) {
      return { success: false, message: 'M-Pesa Till should be 5–8 digits.', field: 'mpesaTill' }
    }
  }

  if (sections.has('invoice')) {
    next.invoice = { footerNote: str(fd, 'footerNote', 160) }
    next.etims = { cuSerial: str(fd, 'cuSerial', 60) }
  }

  if (sections.has('email')) {
    const replyTo = str(fd, 'replyTo', 120)
    const accountsCopy = str(fd, 'accountsCopy', 300)
    const digestTo = str(fd, 'digestTo', 300)
    if (replyTo && normalizeRecipients(replyTo).length !== 1) return { success: false, message: 'Reply-to must be one valid email.', field: 'replyTo' }
    for (const [key, val, label] of [
      ['accountsCopy', accountsCopy, 'Accounts copy'],
      ['digestTo', digestTo, 'Digest recipients'],
    ] as const) {
      const parts = val.split(/[,;\n]/).map((s) => s.trim()).filter(Boolean)
      if (parts.length !== normalizeRecipients(val).length) return { success: false, message: `${label}: one of the emails is not valid.`, field: key }
    }
    next.email = {
      replyTo,
      accountsCopy: normalizeRecipients(accountsCopy).join(', '),
      dailyDigest: fd.get('dailyDigest') === 'on',
      digestTo: normalizeRecipients(digestTo).join(', '),
    }
  }

  await saveSettings(next)
  revalidatePath('/dashboard/settings')
  revalidatePath('/dashboard/settings/email')
  revalidatePath('/dashboard/etims')
  return { success: true, message: 'Settings saved.' }
}
