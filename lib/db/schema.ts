import {
  pgTable,
  text,
  timestamp,
  boolean,
  serial,
  integer,
  numeric,
  primaryKey,
  jsonb,
} from 'drizzle-orm/pg-core'

// --- Better Auth required tables -------------------------------------------
// Column names are camelCase to match Better Auth's defaults. Do not rename.

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  image: text('image'),
  // RBAC: super_admin | inventory | procurement | sales | delivery | customer
  role: text('role').notNull().default('customer'),
  /** Set when an admin issues a temporary password; cleared after the user picks their own. */
  mustChangePassword: boolean('mustChangePassword').notNull().default(false),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
})

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').defaultNow(),
  updatedAt: timestamp('updatedAt').defaultNow(),
})

// --- App tables ------------------------------------------------------------
// These are organization-wide operational data (not per-user owned), so no
// userId scoping column. Access is gated by role-based guards in server code.

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  categoryId: integer('categoryId'),
  description: text('description'),
  // grade/variety, e.g. "Export Grade A"
  grade: text('grade'),
  unit: text('unit').notNull().default('kg'), // kg, crate, punnet, piece
  // unitPrice = retail; wholesalePrice for bulk buyers
  unitPrice: numeric('unitPrice', { precision: 10, scale: 2 })
    .notNull()
    .default('0'),
  wholesalePrice: numeric('wholesalePrice', { precision: 10, scale: 2 })
    .notNull()
    .default('0'),
  featured: boolean('featured').notNull().default(false),
  sortOrder: integer('sortOrder').notNull().default(0),
  // current stock is derived from the movement ledger, cached here for speed
  stockQty: numeric('stockQty', { precision: 12, scale: 2 })
    .notNull()
    .default('0'),
  reorderLevel: numeric('reorderLevel', { precision: 12, scale: 2 })
    .notNull()
    .default('0'),
  imageUrl: text('imageUrl'),
  /** KRA eTIMS tax type (A-E). Null = use the business default from Settings. */
  taxCode: text('taxCode'),
  isActive: boolean('isActive').notNull().default(true),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

// Inventory movement ledger — stock is the running sum of these entries.
// type: purchase | sale | adjustment | waste | transfer
export const inventoryMovements = pgTable('inventory_movements', {
  id: serial('id').primaryKey(),
  productId: integer('productId').notNull(),
  type: text('type').notNull(),
  // positive = stock in, negative = stock out
  quantity: numeric('quantity', { precision: 12, scale: 2 }).notNull(),
  note: text('note'),
  orderId: integer('orderId'),
  // staff member who recorded the movement
  recordedBy: text('recordedBy').notNull(),
  expiryDate: timestamp('expiryDate'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

// --- CRM -------------------------------------------------------------------

export const leads = pgTable('leads', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  phone: text('phone').notNull(),
  email: text('email'),
  productInterest: text('productInterest'),
  message: text('message'),
  // website | whatsapp | referral | trade_fair | other
  source: text('source').notNull().default('website'),
  // new | interested | quoted | negotiating | won | lost
  status: text('status').notNull().default('new'),
  assignedTo: text('assignedTo').references(() => user.id, { onDelete: 'set null' }),
  notes: text('notes'),
  customerId: integer('customerId'),
  /** retail | wholesale | export | other — from quote form when available */
  buyerSegment: text('buyerSegment'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const customers = pgTable('customers', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  businessName: text('businessName'),
  phone: text('phone').notNull(),
  email: text('email'),
  location: text('location'),
  // retail | wholesale | hotel | restaurant | supermarket | export
  segment: text('segment').notNull().default('retail'),
  /** Buyer's KRA PIN, printed on invoices and keyed into eTIMS. */
  kraPin: text('kraPin'),
  notes: text('notes'),
  leadId: integer('leadId'),
  userId: text('userId').references(() => user.id, { onDelete: 'set null' }),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

// --- Sales -----------------------------------------------------------------

export const quotations = pgTable('quotations', {
  id: serial('id').primaryKey(),
  quoteNumber: text('quoteNumber').notNull().unique(),
  customerId: integer('customerId').notNull(),
  leadId: integer('leadId'),
  // draft | sent | accepted | rejected | expired
  status: text('status').notNull().default('draft'),
  subtotal: numeric('subtotal', { precision: 12, scale: 2 }).notNull().default('0'),
  total: numeric('total', { precision: 12, scale: 2 }).notNull().default('0'),
  notes: text('notes'),
  validUntil: timestamp('validUntil'),
  createdBy: text('createdBy').notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const quotationItems = pgTable('quotation_items', {
  id: serial('id').primaryKey(),
  quotationId: integer('quotationId').notNull(),
  productId: integer('productId'),
  description: text('description').notNull(),
  quantity: numeric('quantity', { precision: 12, scale: 2 }).notNull(),
  unit: text('unit').notNull().default('kg'),
  unitPrice: numeric('unitPrice', { precision: 10, scale: 2 }).notNull(),
  lineTotal: numeric('lineTotal', { precision: 12, scale: 2 }).notNull(),
})

export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  orderNumber: text('orderNumber').notNull().unique(),
  customerId: integer('customerId').notNull(),
  quotationId: integer('quotationId'),
  // draft | confirmed | packed | dispatched | delivered | completed | cancelled
  status: text('status').notNull().default('draft'),
  subtotal: numeric('subtotal', { precision: 12, scale: 2 }).notNull().default('0'),
  total: numeric('total', { precision: 12, scale: 2 }).notNull().default('0'),
  notes: text('notes'),
  deliveryAddress: text('deliveryAddress'),
  /** Buyer's purchase-order (LPO) number, captured at order time and copied to the invoice. */
  lpoReference: text('lpoReference'),
  awaitingStockConfirm: boolean('awaitingStockConfirm').notNull().default(false),
  stockDeductedAt: timestamp('stockDeductedAt'),
  createdBy: text('createdBy').notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const orderItems = pgTable('order_items', {
  id: serial('id').primaryKey(),
  orderId: integer('orderId').notNull(),
  productId: integer('productId'),
  description: text('description').notNull(),
  quantity: numeric('quantity', { precision: 12, scale: 2 }).notNull(),
  unit: text('unit').notNull().default('kg'),
  unitPrice: numeric('unitPrice', { precision: 10, scale: 2 }).notNull(),
  lineTotal: numeric('lineTotal', { precision: 12, scale: 2 }).notNull(),
})

export const invoiceOrders = pgTable(
  'invoice_orders',
  {
    invoiceId: integer('invoiceId').notNull(),
    orderId: integer('orderId').notNull().unique(),
  },
  (t) => [primaryKey({ columns: [t.invoiceId, t.orderId] })],
)

export const invoices = pgTable('invoices', {
  id: serial('id').primaryKey(),
  invoiceNumber: text('invoiceNumber').notNull().unique(),
  /** Primary order when single-order invoice; null when consolidated */
  orderId: integer('orderId'),
  customerId: integer('customerId').notNull(),
  isConsolidated: boolean('isConsolidated').notNull().default(false),
  lpoReference: text('lpoReference'),
  /** Buyer's goods-received note number (supermarkets issue one on delivery). */
  grnReference: text('grnReference'),
  // draft | sent | paid | overdue | cancelled
  status: text('status').notNull().default('draft'),
  /** Net of VAT. Equals total when no VAT applies. */
  subtotal: numeric('subtotal', { precision: 12, scale: 2 }).notNull().default('0'),
  taxTotal: numeric('taxTotal', { precision: 12, scale: 2 }).notNull().default('0'),
  total: numeric('total', { precision: 12, scale: 2 }).notNull().default('0'),
  amountPaid: numeric('amountPaid', { precision: 12, scale: 2 }).notNull().default('0'),
  dueDate: timestamp('dueDate'),
  notes: text('notes'),
  // KRA eTIMS workflow: pending | downloaded | signed | sent
  etimsStatus: text('etimsStatus').notNull().default('pending'),
  etimsInvoiceNumber: text('etimsInvoiceNumber'),
  etimsCuSerial: text('etimsCuSerial'),
  etimsDownloadedAt: timestamp('etimsDownloadedAt'),
  etimsSignedAt: timestamp('etimsSignedAt'),
  sentToCustomerAt: timestamp('sentToCustomerAt'),
  sentToCustomerTo: text('sentToCustomerTo'),
  lastReminderAt: timestamp('lastReminderAt'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const invoiceItems = pgTable('invoice_items', {
  id: serial('id').primaryKey(),
  invoiceId: integer('invoiceId').notNull(),
  productId: integer('productId'),
  description: text('description').notNull(),
  quantity: numeric('quantity', { precision: 12, scale: 2 }).notNull(),
  unit: text('unit').notNull().default('kg'),
  unitPrice: numeric('unitPrice', { precision: 10, scale: 2 }).notNull(),
  lineTotal: numeric('lineTotal', { precision: 12, scale: 2 }).notNull(),
  /** eTIMS tax type frozen at invoice time (A-E); rate in percent. */
  taxCode: text('taxCode'),
  taxRate: numeric('taxRate', { precision: 5, scale: 2 }).notNull().default('0'),
  taxAmount: numeric('taxAmount', { precision: 12, scale: 2 }).notNull().default('0'),
})

/** Files attached to an invoice: KRA-signed eTIMS copy, LPO, signed delivery note, GRN... */
export const invoiceDocuments = pgTable('invoice_documents', {
  id: serial('id').primaryKey(),
  invoiceId: integer('invoiceId').notNull(),
  // etims_invoice | lpo | delivery_note | grn | proof_of_delivery | statement | other
  kind: text('kind').notNull(),
  fileName: text('fileName').notNull(),
  mimeType: text('mimeType').notNull(),
  sizeBytes: integer('sizeBytes').notNull().default(0),
  // cloudinary (authenticated, served via /api/documents/[id]) | url (e.g. delivery POD photo)
  storage: text('storage').notNull().default('cloudinary'),
  publicId: text('publicId'),
  resourceType: text('resourceType'),
  url: text('url'),
  /** Document number, e.g. LPO or GRN number. */
  reference: text('reference'),
  uploadedBy: text('uploadedBy').notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

/** Per-customer invoice delivery setup: who receives invoices and which documents they require. */
export const customerBillingProfiles = pgTable('customer_billing_profiles', {
  customerId: integer('customerId').primaryKey(),
  contactName: text('contactName'),
  toEmails: text('toEmails'),
  ccEmails: text('ccEmails'),
  /** Comma list of document kinds that must be attached before sending. */
  requiredDocs: text('requiredDocs').notNull().default('etims_invoice'),
  /** Attach DOFVICTO's own invoice PDF as well. */
  attachSystemPdf: boolean('attachSystemPdf').notNull().default(false),
  subjectTemplate: text('subjectTemplate'),
  bodyTemplate: text('bodyTemplate'),
  autoSend: boolean('autoSend').notNull().default(false),
  paymentTermsDays: integer('paymentTermsDays').notNull().default(0),
  overdueReminders: boolean('overdueReminders').notNull().default(false),
  notes: text('notes'),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

/** Every email the system sends, for audit, troubleshooting and resend. */
export const emailLog = pgTable('email_log', {
  id: serial('id').primaryKey(),
  kind: text('kind').notNull(),
  toAddr: text('toAddr').notNull(),
  ccAddr: text('ccAddr'),
  subject: text('subject').notNull(),
  // sent | failed
  status: text('status').notNull(),
  provider: text('provider'),
  error: text('error'),
  attempts: integer('attempts').notNull().default(1),
  relatedType: text('relatedType'),
  relatedId: integer('relatedId'),
  html: text('html'),
  textBody: text('textBody'),
  replyTo: text('replyTo'),
  /** Attachment recipe so a resend can rebuild the files. */
  attachments: jsonb('attachments'),
  sentBy: text('sentBy'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

/** Business-wide settings (company tax details, invoice footer, email options). */
export const appSettings = pgTable('app_settings', {
  key: text('key').primaryKey(),
  value: jsonb('value').notNull(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

// --- Procurement -----------------------------------------------------------

export const suppliers = pgTable('suppliers', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  farmName: text('farmName'),
  location: text('location'),
  phone: text('phone').notNull(),
  email: text('email'),
  productsSupplied: text('productsSupplied'),
  rating: numeric('rating', { precision: 3, scale: 1 }),
  notes: text('notes'),
  isActive: boolean('isActive').notNull().default(true),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const purchaseOrders = pgTable('purchase_orders', {
  id: serial('id').primaryKey(),
  poNumber: text('poNumber').notNull().unique(),
  supplierId: integer('supplierId').notNull(),
  // draft | approved | sent | received | cancelled
  status: text('status').notNull().default('draft'),
  subtotal: numeric('subtotal', { precision: 12, scale: 2 }).notNull().default('0'),
  total: numeric('total', { precision: 12, scale: 2 }).notNull().default('0'),
  notes: text('notes'),
  expectedDate: timestamp('expectedDate'),
  receivedAt: timestamp('receivedAt'),
  amountPaid: numeric('amountPaid', { precision: 12, scale: 2 }).notNull().default('0'),
  createdBy: text('createdBy').notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

/** Public website & brand media — editable by super_admin in /dashboard/website */
export const marketingMediaSlots = pgTable('marketing_media_slots', {
  slot: text('slot').primaryKey(),
  label: text('label').notNull(),
  description: text('description'),
  usageHint: text('usageHint'),
  mediaType: text('mediaType').notNull().default('image'),
  url: text('url').notNull(),
  cloudinaryPublicId: text('cloudinaryPublicId'),
  alt: text('alt'),
  sortOrder: integer('sortOrder').notNull().default(0),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const purchaseOrderItems = pgTable('purchase_order_items', {
  id: serial('id').primaryKey(),
  purchaseOrderId: integer('purchaseOrderId').notNull(),
  productId: integer('productId'),
  description: text('description').notNull(),
  quantity: numeric('quantity', { precision: 12, scale: 2 }).notNull(),
  unit: text('unit').notNull().default('kg'),
  unitCost: numeric('unitCost', { precision: 10, scale: 2 }).notNull(),
  lineTotal: numeric('lineTotal', { precision: 12, scale: 2 }).notNull(),
  quantityReceived: numeric('quantityReceived', { precision: 12, scale: 2 })
    .notNull()
    .default('0'),
})

// --- Books (Finance) — Nairobi single branch --------------------------------

export const expenses = pgTable('expenses', {
  id: serial('id').primaryKey(),
  // transport | labour | packaging | utilities | fuel | rent | marketing | other
  category: text('category').notNull(),
  amount: numeric('amount', { precision: 12, scale: 2 }).notNull(),
  description: text('description').notNull(),
  payee: text('payee'),
  expenseDate: timestamp('expenseDate').notNull(),
  branch: text('branch').notNull().default('Nairobi'),
  notes: text('notes'),
  recordedBy: text('recordedBy').notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

/** Cash in (customer) or cash out (supplier / expense). */
export const payments = pgTable('payments', {
  id: serial('id').primaryKey(),
  direction: text('direction').notNull(), // in | out
  amount: numeric('amount', { precision: 12, scale: 2 }).notNull(),
  // cash | mpesa | bank | other
  method: text('method').notNull().default('mpesa'),
  referenceType: text('referenceType').notNull(), // invoice | purchase_order | expense | general
  invoiceId: integer('invoiceId'),
  purchaseOrderId: integer('purchaseOrderId'),
  expenseId: integer('expenseId'),
  customerId: integer('customerId'),
  supplierId: integer('supplierId'),
  payee: text('payee'),
  notes: text('notes'),
  paidAt: timestamp('paidAt').notNull(),
  branch: text('branch').notNull().default('Nairobi'),
  recordedBy: text('recordedBy').notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})

// --- Deliveries (Nairobi) ----------------------------------------------------

export const deliveries = pgTable('deliveries', {
  id: serial('id').primaryKey(),
  deliveryNumber: text('deliveryNumber').notNull().unique(),
  orderId: integer('orderId').notNull().unique(),
  // scheduled | in_transit | delivered | failed | cancelled
  status: text('status').notNull().default('scheduled'),
  assignedTo: text('assignedTo').references(() => user.id, { onDelete: 'set null' }),
  scheduledDate: timestamp('scheduledDate'),
  dispatchedAt: timestamp('dispatchedAt'),
  deliveredAt: timestamp('deliveredAt'),
  deliveryAddress: text('deliveryAddress'),
  recipientPhone: text('recipientPhone'),
  driverNotes: text('driverNotes'),
  proofImageUrl: text('proofImageUrl'),
  proofNotes: text('proofNotes'),
  branch: text('branch').notNull().default('Nairobi'),
  createdBy: text('createdBy').notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

// --- Marketing campaigns (WhatsApp / email outreach) -----------------------

export const campaigns = pgTable('campaigns', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  /** all | retail | wholesale | hotel | restaurant | supermarket | export | other */
  segment: text('segment').notNull().default('all'),
  /** whatsapp | email */
  channel: text('channel').notNull().default('whatsapp'),
  /** draft | active | paused | completed */
  status: text('status').notNull().default('draft'),
  subject: text('subject'),
  messageTemplate: text('messageTemplate').notNull(),
  startsAt: timestamp('startsAt'),
  endsAt: timestamp('endsAt'),
  notes: text('notes'),
  createdBy: text('createdBy').notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})
