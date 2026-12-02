import type { DocumentKind } from '@/lib/billing-types'
import type { AttachmentRef } from '@/lib/email/outbox'
import type { EtimsStatus, InvoiceStatus } from '@/lib/invoice-types'

/** Serializable view models passed from the invoice page (server) to its client panels. */

export type DocView = {
  id: number
  kind: DocumentKind
  fileName: string
  mimeType: string
  sizeBytes: number
  reference: string | null
  storage: string
  createdAt: string
}

export type RequirementView = { kind: DocumentKind; label: string; satisfied: boolean }

export type DispatchView = {
  invoiceId: number
  invoiceNumber: string
  status: InvoiceStatus
  total: string
  etimsStatus: EtimsStatus
  etimsInvoiceNumber: string | null
  etimsCuSerial: string | null
  etimsDownloadedAt: string | null
  etimsSignedAt: string | null
  sentToCustomerAt: string | null
  sentToCustomerTo: string | null
  lpoReference: string | null
  grnReference: string | null
  customerId: number
  buyerName: string
  profileConfigured: boolean
  autoSend: boolean
  paymentTermsDays: number
  requirements: RequirementView[]
  missing: DocumentKind[]
  to: string[]
  cc: string[]
  subject: string
  body: string
  defaultAttachments: AttachmentRef[]
  documents: DocView[]
  proofs: { deliveryId: number; deliveryNumber: string; url: string }[]
  deliveries: { id: number; number: string }[]
  defaultCuSerial: string
  accountsCopy: string
}
