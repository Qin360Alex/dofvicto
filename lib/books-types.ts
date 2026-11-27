export const EXPENSE_CATEGORIES = [
  'transport',
  'labour',
  'packaging',
  'utilities',
  'fuel',
  'rent',
  'marketing',
  'other',
] as const

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number]

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  transport: 'Transport & delivery',
  labour: 'Labour & wages',
  packaging: 'Packaging & crates',
  utilities: 'Utilities',
  fuel: 'Fuel',
  rent: 'Rent & facilities',
  marketing: 'Marketing',
  other: 'Other',
}

export const PAYMENT_METHODS = ['cash', 'mpesa', 'bank', 'other'] as const
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: 'Cash',
  mpesa: 'M-Pesa',
  bank: 'Bank transfer',
  other: 'Other',
}

export type ExpenseRow = {
  id: number
  category: ExpenseCategory
  amount: string
  description: string
  payee: string | null
  expenseDate: Date
  branch: string
  notes: string | null
  recordedBy: string
  createdAt: Date
}

export type PaymentRow = {
  id: number
  direction: 'in' | 'out'
  amount: string
  method: PaymentMethod
  referenceType: string
  invoiceId: number | null
  purchaseOrderId: number | null
  expenseId: number | null
  customerId: number | null
  supplierId: number | null
  payee: string | null
  notes: string | null
  paidAt: Date
  branch: string
  recordedBy: string
  createdAt: Date
  /** Joined labels for display */
  referenceLabel?: string
}

export type BooksOverview = {
  branch: string
  periodLabel: string
  cashIn: number
  cashOut: number
  expensesTotal: number
  netMovement: number
  arOutstanding: number
  arOverdue: number
  apOutstanding: number
  salesRevenue: number
  purchasesReceived: number
  grossMarginEstimate: number
}