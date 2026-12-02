import { contact } from '@/lib/produce'
import type { TaxCode } from '@/lib/tax'

/** Business-wide settings edited by a Super Admin in /dashboard/settings. Client-safe (no secrets). */
export type AppSettings = {
  business: {
    legalName: string
    tradingName: string
    kraPin: string
    physicalAddress: string
    postalAddress: string
    phone: string
    email: string
    website: string
  }
  tax: {
    defaultTaxCode: TaxCode
    pricesIncludeVat: boolean
  }
  payment: {
    mpesaPaybill: string
    mpesaAccount: string
    mpesaTill: string
    bankName: string
    bankBranch: string
    bankAccountName: string
    bankAccountNumber: string
  }
  invoice: {
    footerNote: string
  }
  etims: {
    /** Control-unit serial printed on eTIMS invoices — pre-fills upload forms. */
    cuSerial: string
  }
  email: {
    /** Where customer replies to invoice emails should go. */
    replyTo: string
    /** Accounts mailbox copied (BCC) on every invoice email. */
    accountsCopy: string
    dailyDigest: boolean
    /** Recipients of the daily digest (comma separated). Empty = sales notification email. */
    digestTo: string
  }
}

export const DEFAULT_SETTINGS: AppSettings = {
  business: {
    legalName: 'DOFVICTO',
    tradingName: 'DOFVICTO Fresh Produce',
    kraPin: '',
    physicalAddress: 'Nairobi, Kenya',
    postalAddress: '',
    phone: contact.phonePrimary,
    email: contact.email,
    website: 'dofvicto.co.ke',
  },
  tax: {
    defaultTaxCode: 'A',
    pricesIncludeVat: true,
  },
  payment: {
    mpesaPaybill: '',
    mpesaAccount: '',
    mpesaTill: '',
    bankName: '',
    bankBranch: '',
    bankAccountName: '',
    bankAccountNumber: '',
  },
  invoice: {
    footerNote: 'Thank you for your business.',
  },
  etims: {
    cuSerial: '',
  },
  email: {
    replyTo: '',
    accountsCopy: '',
    dailyDigest: true,
    digestTo: '',
  },
}

export type SettingsSection = keyof AppSettings
