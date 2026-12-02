import { getBillingProfiles } from '@/lib/billing-profiles'
import { DOCUMENT_KIND_INFO } from '@/lib/billing-types'
import { normalizeRecipients } from '@/lib/email/transport'
import { listDocumentsForInvoices } from '@/lib/invoice-documents'
import { getAllInvoices } from '@/lib/invoices'
import { invoiceBuyerName } from '@/lib/invoice-types'
import { ETIMS_TABS, type EtimsQueueRow, type EtimsTab } from '@/lib/etims-queue-types'

export { ETIMS_TABS, ETIMS_TAB_INFO, type EtimsQueueRow, type EtimsTab } from '@/lib/etims-queue-types'

export async function getEtimsQueue(): Promise<{ rows: EtimsQueueRow[]; counts: Record<EtimsTab, number> }> {
  const invoices = (await getAllInvoices()).filter((i) => i.status !== 'cancelled')
  const [docs, profiles] = await Promise.all([
    listDocumentsForInvoices(invoices.map((i) => i.id)),
    getBillingProfiles(invoices.map((i) => i.customerId)),
  ])

  const rows: EtimsQueueRow[] = invoices.map((inv) => {
    const profile = profiles.get(inv.customerId)!
    const invDocs = docs.get(inv.id) ?? []
    const kinds = new Set(invDocs.map((d) => d.kind))
    const missing = profile.requiredDocs
      .filter((k) => !kinds.has(k))
      .map((k) => ({ kind: k, label: DOCUMENT_KIND_INFO[k].short }))
    const hasSigned = kinds.has('etims_invoice')
    const noRecipient = normalizeRecipients(profile.toEmails || inv.customerEmail || '').length === 0

    let tab: EtimsTab
    if (inv.sentToCustomerAt || inv.etimsStatus === 'sent') tab = 'sent'
    else if (!hasSigned && inv.etimsStatus === 'pending') tab = 'submit'
    else if (!hasSigned) tab = 'signed'
    else if (missing.length > 0 || noRecipient) tab = 'docs'
    else tab = 'ready'

    return {
      id: inv.id,
      invoiceNumber: inv.invoiceNumber,
      buyerName: invoiceBuyerName(inv),
      customerId: inv.customerId,
      total: inv.total,
      status: inv.status,
      etimsStatus: inv.etimsStatus,
      etimsInvoiceNumber: inv.etimsInvoiceNumber,
      lpoReference: inv.lpoReference,
      createdAt: new Date(inv.createdAt).toISOString(),
      sentToCustomerAt: inv.sentToCustomerAt ? new Date(inv.sentToCustomerAt).toISOString() : null,
      sentToCustomerTo: inv.sentToCustomerTo,
      missing,
      noRecipient,
      autoSend: profile.autoSend,
      tab,
    }
  })

  const counts = Object.fromEntries(ETIMS_TABS.map((t) => [t, rows.filter((r) => r.tab === t).length])) as Record<EtimsTab, number>
  return { rows, counts }
}
