export const INVOICE_STATUSES = ['draft', 'sent', 'paid', 'overdue', 'cancelled'] as const

export type InvoiceStatus = (typeof INVOICE_STATUSES)[number]

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  draft: 'Draft',
  sent: 'Sent',
  paid: 'Paid',
  overdue: 'Overdue',
  cancelled: 'Cancelled',
}

export const INVOICE_STATUS_COLORS: Record<InvoiceStatus, string> = {
  draft: 'bg-muted text-muted-foreground border-border',
  sent: 'bg-sky-500/15 text-sky-800 border-sky-200 dark:text-sky-200',
  paid: 'bg-accent/20 text-foreground border-accent/40',
  overdue: 'bg-destructive/10 text-destructive border-destructive/20',
  cancelled: 'bg-muted text-muted-foreground border-border',
}

export type InvoiceItemRow = {
  id: number
  invoiceId: number
  description: string
  quantity: string
  unit: string
  unitPrice: string
  lineTotal: string
}

export type InvoiceRow = {
  id: number
  invoiceNumber: string
  orderId: number | null
  orderNumber: string
  orderIds: number[]
  isConsolidated: boolean
  lpoReference: string | null
  customerId: number
  customerName: string
  customerEmail: string | null
  status: InvoiceStatus
  subtotal: string
  total: string
  amountPaid: string
  dueDate: Date | null
  notes: string | null
  createdAt: Date
  updatedAt: Date
  items?: InvoiceItemRow[]
}