/** Client-safe billing / invoice-delivery types. */

export const DOCUMENT_KINDS = [
  'etims_invoice',
  'lpo',
  'delivery_note',
  'grn',
  'proof_of_delivery',
  'credit_note',
  'statement',
  'other',
] as const
export type DocumentKind = (typeof DOCUMENT_KINDS)[number]

export const DOCUMENT_KIND_INFO: Record<DocumentKind, { label: string; short: string; hint: string; hasReference?: string }> = {
  etims_invoice: {
    label: 'KRA eTIMS signed invoice',
    short: 'eTIMS invoice',
    hint: 'The PDF printed by the eTIMS client after the invoice is validated (has the KRA QR code).',
  },
  lpo: {
    label: 'LPO (local purchase order)',
    short: 'LPO',
    hint: "The buyer's purchase order for these goods.",
    hasReference: 'LPO number',
  },
  delivery_note: {
    label: 'Signed delivery note',
    short: 'Delivery note',
    hint: 'Our delivery note, signed and stamped by the receiving store.',
    hasReference: 'Delivery note number',
  },
  grn: {
    label: 'GRN (goods received note)',
    short: 'GRN',
    hint: "The buyer's goods-received note confirming quantities accepted.",
    hasReference: 'GRN number',
  },
  proof_of_delivery: {
    label: 'Proof of delivery photo',
    short: 'POD photo',
    hint: 'Photo taken by the driver at drop-off.',
  },
  credit_note: {
    label: 'Credit note',
    short: 'Credit note',
    hint: 'eTIMS credit note for returns or price adjustments.',
    hasReference: 'Credit note number',
  },
  statement: {
    label: 'Statement of account',
    short: 'Statement',
    hint: 'Customer statement, if the buyer asks for one with invoices.',
  },
  other: {
    label: 'Other document',
    short: 'Other',
    hint: 'Anything else the buyer asks for.',
    hasReference: 'Reference',
  },
}

/** Documents a buyer can require before an invoice is sent (subset that makes sense). */
export const REQUIRABLE_DOCUMENT_KINDS: DocumentKind[] = ['etims_invoice', 'lpo', 'delivery_note', 'grn', 'proof_of_delivery']

export function isDocumentKind(v: unknown): v is DocumentKind {
  return typeof v === 'string' && (DOCUMENT_KINDS as readonly string[]).includes(v)
}

export type BillingProfile = {
  customerId: number
  /** False until someone saves the profile (defaults are being shown). */
  configured: boolean
  contactName: string
  toEmails: string
  ccEmails: string
  requiredDocs: DocumentKind[]
  attachSystemPdf: boolean
  subjectTemplate: string
  bodyTemplate: string
  autoSend: boolean
  paymentTermsDays: number
  overdueReminders: boolean
  notes: string
}

export const DEFAULT_SUBJECT_TEMPLATE = 'Tax invoice {invoiceNumber} | LPO {lpo} | {companyName}'

export const DEFAULT_BODY_TEMPLATE = `Dear {contactName},

Please find attached our tax invoice {invoiceNumber} for {buyerName}.
eTIMS invoice number: {etimsNumber}
LPO: {lpo}
GRN: {grn}
Invoice amount: {total}
Due date: {dueDate}

Kindly acknowledge receipt and let us know if anything needs correcting.

Kind regards,
{companyName} Accounts`

/** Ready-made setups for common buyer types — applied in the billing form, then editable. */
export const BILLING_PRESETS: {
  id: string
  label: string
  description: string
  values: Partial<Pick<BillingProfile, 'requiredDocs' | 'attachSystemPdf' | 'subjectTemplate' | 'bodyTemplate'>>
}[] = [
  {
    id: 'supermarket',
    label: 'Supermarket chain',
    description: 'eTIMS invoice + LPO + signed delivery note (e.g. Naivas, Quickmart, Carrefour).',
    values: {
      requiredDocs: ['etims_invoice', 'lpo', 'delivery_note'],
      attachSystemPdf: false,
      subjectTemplate: DEFAULT_SUBJECT_TEMPLATE,
      bodyTemplate: DEFAULT_BODY_TEMPLATE,
    },
  },
  {
    id: 'supermarket_grn',
    label: 'Supermarket with GRN',
    description: 'Adds the goods-received note for buyers that pay against GRNs.',
    values: {
      requiredDocs: ['etims_invoice', 'lpo', 'delivery_note', 'grn'],
      attachSystemPdf: false,
      subjectTemplate: 'Tax invoice {invoiceNumber} | LPO {lpo} | GRN {grn} | {companyName}',
      bodyTemplate: DEFAULT_BODY_TEMPLATE,
    },
  },
  {
    id: 'hotel',
    label: 'Hotel / restaurant',
    description: 'eTIMS invoice + signed delivery note.',
    values: {
      requiredDocs: ['etims_invoice', 'delivery_note'],
      attachSystemPdf: false,
      subjectTemplate: 'Tax invoice {invoiceNumber} | {companyName}',
      bodyTemplate: DEFAULT_BODY_TEMPLATE,
    },
  },
  {
    id: 'simple',
    label: 'Invoice only',
    description: 'Just the eTIMS invoice — retail, wholesale and walk-in buyers.',
    values: {
      requiredDocs: ['etims_invoice'],
      attachSystemPdf: false,
      subjectTemplate: 'Tax invoice {invoiceNumber} | {companyName}',
      bodyTemplate: DEFAULT_BODY_TEMPLATE,
    },
  },
]

/** Placeholders available in subject/body templates. */
export const TEMPLATE_PLACEHOLDERS: { key: string; label: string; example: string }[] = [
  { key: 'invoiceNumber', label: 'Invoice number', example: 'INV-2026-0042' },
  { key: 'etimsNumber', label: 'eTIMS invoice no.', example: '0040123450000001234' },
  { key: 'lpo', label: 'LPO number', example: 'LPO-889120' },
  { key: 'grn', label: 'GRN number', example: 'GRN-55121' },
  { key: 'deliveryNotes', label: 'Delivery note no(s).', example: 'DEL-2026-0031' },
  { key: 'orderNumbers', label: 'Order number(s)', example: 'ORD-2026-0102' },
  { key: 'buyerName', label: 'Buyer (business) name', example: 'Naivas Ltd' },
  { key: 'contactName', label: 'Accounts contact', example: 'Accounts Payable' },
  { key: 'total', label: 'Invoice total', example: 'KES 48,500.00' },
  { key: 'balance', label: 'Balance due', example: 'KES 48,500.00' },
  { key: 'invoiceDate', label: 'Invoice date', example: '2 Dec 2026' },
  { key: 'dueDate', label: 'Due date', example: '1 Jan 2027' },
  { key: 'companyName', label: 'Our company name', example: 'DOFVICTO' },
]

/**
 * Fill {placeholders}. A segment (subject: split on " | ", body: one line) that references
 * a placeholder with no value is dropped, so "LPO {lpo}" disappears when there is no LPO.
 */
export function renderTemplate(template: string, values: Record<string, string | null | undefined>, mode: 'subject' | 'body'): string {
  const fill = (segment: string): string | null => {
    let missing = false
    const out = segment.replace(/\{(\w+)\}/g, (_m, key: string) => {
      const v = values[key]
      if (v == null || String(v).trim() === '') {
        missing = true
        return ''
      }
      return String(v)
    })
    return missing ? null : out
  }

  if (mode === 'subject') {
    return template
      .split(/\s*\|\s*/)
      .map(fill)
      .filter((x): x is string => x != null && x.trim() !== '')
      .join(' | ')
      .trim()
  }

  const lines = template.split(/\r?\n/).map(fill)
  // collapse blank runs left behind by dropped lines
  const kept: string[] = []
  for (const line of lines) {
    if (line == null) continue
    if (line.trim() === '' && (kept.length === 0 || kept[kept.length - 1]!.trim() === '')) continue
    kept.push(line)
  }
  while (kept.length && kept[kept.length - 1]!.trim() === '') kept.pop()
  return kept.join('\n')
}

export function parseRequiredDocs(raw: string | null | undefined): DocumentKind[] {
  if (!raw) return []
  return [...new Set(raw.split(',').map((s) => s.trim()).filter(isDocumentKind))]
}
