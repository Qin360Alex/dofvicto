import { inArray } from 'drizzle-orm'
import { db } from '@/lib/db'
import { deliveries } from '@/lib/db/schema'
import type { DispatchView } from '@/components/dashboard/invoice-dispatch-types'
import { getAvailableDeliveryProofs } from '@/lib/invoice-documents'
import { getDispatchState } from '@/lib/invoice-dispatch'
import { invoiceBuyerName, type InvoiceRow } from '@/lib/invoice-types'
import { getSettings } from '@/lib/settings'

const iso = (d: Date | null) => (d ? new Date(d).toISOString() : null)

/** Everything the invoice page's client panels need, serialised. */
export async function buildDispatchView(invoice: InvoiceRow): Promise<DispatchView> {
  const [state, proofs, settings, dels] = await Promise.all([
    getDispatchState(invoice),
    getAvailableDeliveryProofs(invoice.id),
    getSettings(),
    invoice.orderIds.length
      ? db
          .select({ id: deliveries.id, number: deliveries.deliveryNumber })
          .from(deliveries)
          .where(inArray(deliveries.orderId, invoice.orderIds))
      : Promise.resolve([] as { id: number; number: string }[]),
  ])
  return {
    invoiceId: invoice.id,
    invoiceNumber: invoice.invoiceNumber,
    status: invoice.status,
    total: invoice.total,
    etimsStatus: invoice.etimsStatus,
    etimsInvoiceNumber: invoice.etimsInvoiceNumber,
    etimsCuSerial: invoice.etimsCuSerial,
    etimsDownloadedAt: iso(invoice.etimsDownloadedAt),
    etimsSignedAt: iso(invoice.etimsSignedAt),
    sentToCustomerAt: iso(invoice.sentToCustomerAt),
    sentToCustomerTo: invoice.sentToCustomerTo,
    lpoReference: invoice.lpoReference,
    grnReference: invoice.grnReference,
    customerId: invoice.customerId,
    buyerName: invoiceBuyerName(invoice),
    profileConfigured: state.profile.configured,
    autoSend: state.profile.autoSend,
    paymentTermsDays: state.profile.paymentTermsDays,
    requirements: state.requirements.map((r) => ({ kind: r.kind, label: r.label, satisfied: r.satisfied })),
    missing: state.missing,
    to: state.to,
    cc: state.cc,
    subject: state.subject,
    body: state.body,
    defaultAttachments: state.defaultAttachments,
    documents: state.documents.map((d) => ({
      id: d.id,
      kind: d.kind,
      fileName: d.fileName,
      mimeType: d.mimeType,
      sizeBytes: d.sizeBytes,
      reference: d.reference,
      storage: d.storage,
      createdAt: d.createdAt.toISOString(),
    })),
    proofs,
    deliveries: dels.sort((a, b) => a.number.localeCompare(b.number)),
    defaultCuSerial: settings.etims.cuSerial,
    accountsCopy: settings.email.accountsCopy,
  }
}
