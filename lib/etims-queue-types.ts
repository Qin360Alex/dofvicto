import type { DocumentKind } from '@/lib/billing-types'
import type { EtimsStatus, InvoiceStatus } from '@/lib/invoice-types'

/** Client-safe eTIMS queue types and labels. */
export const ETIMS_TABS = ['submit', 'signed', 'ready', 'docs', 'sent'] as const
export type EtimsTab = (typeof ETIMS_TABS)[number]

export const ETIMS_TAB_INFO: Record<EtimsTab, { label: string; short: string; hint: string }> = {
  submit: { label: 'To submit', short: 'Submit', hint: 'Download and key these into the eTIMS client.' },
  signed: { label: 'Awaiting signed copy', short: 'Awaiting', hint: 'Keyed in — upload the KRA-signed PDF for each.' },
  ready: { label: 'Ready to send', short: 'Ready', hint: 'Signed and every required document attached.' },
  docs: { label: 'Needs documents', short: 'Needs docs', hint: 'Signed, but the buyer needs more documents or an email address.' },
  sent: { label: 'Sent', short: 'Sent', hint: 'Delivered to the buyer’s accounts team.' },
}

export type EtimsQueueRow = {
  id: number
  invoiceNumber: string
  buyerName: string
  customerId: number
  total: string
  status: InvoiceStatus
  etimsStatus: EtimsStatus
  etimsInvoiceNumber: string | null
  lpoReference: string | null
  createdAt: string
  sentToCustomerAt: string | null
  sentToCustomerTo: string | null
  missing: { kind: DocumentKind; label: string }[]
  noRecipient: boolean
  autoSend: boolean
  tab: EtimsTab
}

