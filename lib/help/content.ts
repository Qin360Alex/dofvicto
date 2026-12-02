import type { HelpArticle } from '@/lib/help/types'
import { STAFF_ROLES } from '@/lib/roles'

const SALES = ['super_admin', 'sales'] as const
const ADMIN = ['super_admin'] as const

/**
 * Help centre content. Every `go.target` must match a `data-guide="…"` attribute on the
 * destination page (generic ones: page-intro, page-primary-action, page-stats, page-list, form-save).
 */
export const HELP_ARTICLES: HelpArticle[] = [
  // ── Start here ────────────────────────────────────────────────────────────────
  {
    slug: 'getting-started',
    title: 'How DOFVICTO works, end to end',
    summary: 'The whole journey from a buyer’s first message to cash in the bank — and which page handles each step.',
    icon: 'Route',
    group: 'start',
    kind: 'workflow',
    roles: STAFF_ROLES,
    keywords: ['overview', 'flow', 'process', 'start', 'new staff', 'onboarding'],
    sections: [
      {
        heading: 'Sell',
        steps: [
          {
            text: 'A buyer asks for produce — from the website, WhatsApp or a call. It lands in Leads.',
            go: { href: '/dashboard/leads', target: 'lead-pipeline', tip: 'New enquiries arrive in the first column.' },
          },
          {
            text: 'Turn serious buyers into Customers and record their KRA PIN.',
            go: { href: '/dashboard/customers', target: 'page-primary-action', tip: 'Add the buyer here.' },
          },
          {
            text: 'Send a Quotation if they want prices first, then convert it to an order.',
            go: { href: '/dashboard/quotations', target: 'page-primary-action' },
          },
        ],
      },
      {
        heading: 'Fulfil',
        steps: [
          { text: 'Create the Order (or convert the quote). Confirming it schedules a delivery.', go: { href: '/dashboard/orders/new', target: 'sales-doc-form' } },
          {
            text: 'The driver takes the printed delivery note, gets it signed and stamped, and marks the run delivered with a photo.',
            go: { href: '/dashboard/deliveries', target: 'page-list' },
          },
        ],
      },
      {
        heading: 'Get paid',
        steps: [
          { text: 'Generate the Invoice from the order (or consolidate several orders under one LPO).', go: { href: '/dashboard/invoices', target: 'invoice-from-order' } },
          {
            text: 'Run it through KRA eTIMS and email the signed copy with the documents the buyer needs.',
            go: { href: '/dashboard/etims', target: 'etims-tabs', tip: 'Work left to right through these stages.' },
          },
          { text: 'Record the payment when the money arrives — Books keeps receivables up to date.', go: { href: '/dashboard/books/payments/new', target: 'payment-form' } },
        ],
      },
    ],
    related: ['etims', 'orders', 'invoices'],
  },
  {
    slug: 'documents',
    title: 'Documents & downloads (PDF, Word, Excel)',
    summary: 'Every business document carries your logo and details — download it in the format you need.',
    icon: 'FileText',
    group: 'start',
    kind: 'workflow',
    roles: ['super_admin', 'sales', 'procurement', 'inventory', 'delivery'],
    keywords: ['pdf', 'word', 'docx', 'excel', 'xlsx', 'download', 'print', 'logo', 'statement', 'export'],
    sections: [
      {
        heading: 'Which document where',
        steps: [
          { text: 'Invoice — open it and tap Download.', go: { href: '/dashboard/invoices', target: 'page-list', tip: 'Open an invoice — Download is in the header.' } },
          { text: 'Quotation — open it and tap Download (or Duplicate to start a similar one).', go: { href: '/dashboard/quotations', target: 'page-list' } },
          { text: 'Purchase order — open it and tap Download to send the farmer a copy.', go: { href: '/dashboard/procurement', target: 'page-list' } },
          { text: 'Delivery note — on the delivery run, tap Delivery note (drivers too).', go: { href: '/dashboard/deliveries', target: 'page-list' } },
          { text: 'Customer statement — on the customer page, tap Statement.', go: { href: '/dashboard/customers', target: 'page-list' } },
          { text: 'Reports and Books — Excel workbooks with totals and filters.', go: { href: '/dashboard/reports', target: 'report-exports' } },
        ],
      },
      {
        heading: 'Which format',
        steps: [
          { text: 'PDF — to print, share on WhatsApp or attach to an email. “Open PDF in a new tab” is quickest for printing.' },
          { text: 'Word — when you want to edit wording before sending.' },
          { text: 'Excel — when the numbers need working with (totals, filters, pivot tables).' },
        ],
      },
    ],
    tips: ['Company name, KRA PIN, address and payment details on every document come from Settings.'],
    related: ['etims', 'customers'],
  },
  {
    slug: 'etims',
    title: 'eTIMS & sending invoices to buyers (e.g. Naivas)',
    summary:
      'Download → key into the KRA eTIMS client → upload the signed PDF → email it with the LPO, signed delivery note or GRN. Set each buyer up once.',
    icon: 'ShieldCheck',
    group: 'money',
    kind: 'workflow',
    roles: SALES,
    pagePath: '/dashboard/etims',
    keywords: ['kra', 'etims', 'tax', 'vat', 'signed', 'naivas', 'supermarket', 'lpo', 'grn', 'delivery note', 'email invoice', 'send invoice'],
    sections: [
      {
        heading: 'One-time setup',
        steps: [
          {
            text: 'Add the company KRA PIN, Paybill/bank details and your eTIMS CU serial in Settings.',
            detail: 'These print on every invoice. The CU serial pre-fills each upload.',
            go: { href: '/dashboard/settings', target: 'settings-business', tip: 'Fill in the KRA PIN here, then scroll for payment details.' },
          },
          {
            text: 'For each buyer, open their customer page and set up Invoice delivery.',
            detail:
              'Pick “Supermarket chain” for Naivas-type buyers: requires the eTIMS invoice, the LPO and the signed delivery note. Add their accounts email(s). Turn on auto-send if you want invoices to go out by themselves once everything is uploaded.',
            go: { href: '/dashboard/customers', target: 'page-list', tip: 'Open the buyer, then “Set up” under Invoice delivery.' },
          },
          {
            text: 'Give every product the right eTIMS tax type (A exempt for most fresh produce, B 16% for taxable goods).',
            go: { href: '/dashboard/products', target: 'page-list', tip: 'Open a product → eTIMS tax type.' },
          },
        ],
      },
      {
        heading: 'Every invoice',
        steps: [
          {
            text: 'Download invoices for eTIMS — one at a time or tick several and download a ZIP.',
            detail:
              'The ZIP includes each PDF plus an “eTIMS keying sheet” (CSV) listing buyer PIN, items, quantities, prices and tax types — everything you type into the eTIMS client.',
            go: { href: '/dashboard/etims?tab=submit', target: 'etims-bulk-actions', tip: 'Tick invoices, then Download for eTIMS.' },
          },
          {
            text: 'Key each invoice into the KRA eTIMS client on your computer and save the signed PDF it produces.',
            detail: 'Tip: save it with our invoice number in the file name (e.g. INV-2026-0042.pdf) — uploads then match automatically.',
          },
          {
            text: 'Upload the signed PDFs. Several at once is fine — the system matches them by file name.',
            go: { href: '/dashboard/etims?tab=signed', target: 'etims-bulk-upload', tip: 'Drop all the signed PDFs here.' },
          },
          {
            text: 'Attach anything else the buyer requires (LPO, signed delivery note, GRN) on the invoice page.',
            detail: 'If the driver photographed the signed delivery note, use “Use as signed DN” — no scanning needed.',
            go: { href: '/dashboard/etims?tab=docs', target: 'etims-tabs', tip: 'Invoices here are missing a document — open one to add it.' },
          },
          {
            text: 'Send. Tick the ready invoices and send them in one go, or review each one first.',
            detail: 'The email uses the buyer’s saved recipients, subject and wording, and attaches exactly the documents they need.',
            go: { href: '/dashboard/etims?tab=ready', target: 'etims-bulk-actions', tip: 'Tick and send — every send is logged.' },
          },
        ],
      },
    ],
    tips: [
      'A buyer on auto-send gets the invoice the moment the last required document is uploaded.',
      'Made a mistake in eTIMS? Issue a credit note in the eTIMS client, then use “Reset steps” on the invoice.',
      'Every email is in Settings → Email with a Retry button if anything failed.',
    ],
    faqs: [
      {
        q: 'What if a buyer wants a different set of documents?',
        a: 'Open their Invoice delivery setup and tick exactly what they need — eTIMS invoice, LPO, signed delivery note, GRN, POD photo. Every buyer can be different.',
      },
      {
        q: 'Can I still send an invoice if a document is missing?',
        a: 'Yes. The send window warns you and asks you to tick “Send anyway”, so nothing goes out incomplete by accident.',
      },
      {
        q: 'Where do I enter the eTIMS invoice number?',
        a: 'When uploading the signed copy, or later with “Add eTIMS number” in step 2 on the invoice page. It prints on our PDF and can go in the email subject.',
      },
    ],
    related: ['invoices', 'customers', 'settings'],
  },

  // ── Today ─────────────────────────────────────────────────────────────────────
  {
    slug: 'overview',
    title: 'Overview (Today)',
    summary: 'Your daily starting point: what needs attention, key numbers and shortcuts for your role.',
    icon: 'LayoutDashboard',
    group: 'today',
    kind: 'page',
    roles: STAFF_ROLES,
    pagePath: '/dashboard',
    sections: [
      {
        heading: 'Use it to',
        steps: [
          { text: 'Check the numbers at the top — tap any tile to jump to the full list.', go: { href: '/dashboard', target: 'page-stats' } },
          { text: 'Clear the attention items (stock to confirm, invoices to send) before starting new work.' },
          { text: 'On a phone, the bar at the bottom holds your four most-used pages; “More” opens everything else.' },
        ],
      },
    ],
  },

  // ── Sell ──────────────────────────────────────────────────────────────────────
  {
    slug: 'leads',
    title: 'Leads',
    summary: 'Every enquiry — website basket, WhatsApp, calls — tracked from New to Won or Lost.',
    icon: 'Megaphone',
    group: 'sell',
    kind: 'page',
    roles: SALES,
    pagePath: '/dashboard/leads',
    keywords: ['enquiry', 'pipeline', 'prospect'],
    sections: [
      {
        heading: 'Work the pipeline',
        steps: [
          { text: 'Add a lead from a phone call or WhatsApp with “Add lead”.', go: { href: '/dashboard/leads', target: 'page-intro' } },
          {
            text: 'Open a lead to call or WhatsApp them, add notes and move it along the stages.',
            go: { href: '/dashboard/leads', target: 'lead-pipeline', tip: 'Tap a card to open the lead.' },
          },
          { text: 'When they’re ready to buy, convert the lead into a customer, then quote or order.' },
        ],
      },
    ],
    related: ['customers', 'quotations'],
  },
  {
    slug: 'customers',
    title: 'Customers, statements & invoice delivery',
    summary: 'Buyer accounts with their KRA PIN and full history — repeat their last order, download a statement, and set how invoices reach them.',
    icon: 'Users',
    group: 'sell',
    kind: 'page',
    roles: SALES,
    pagePath: '/dashboard/customers',
    keywords: ['buyer', 'client', 'kra pin', 'billing', 'accounts email', 'naivas', 'statement', 'balance', 'ageing'],
    sections: [
      {
        heading: 'Add and manage buyers',
        steps: [
          {
            text: 'Add a customer with business name, phone, email and KRA PIN.',
            detail: 'In a hurry? While creating an order, type a new name in the customer search and choose “Add a new customer”.',
            go: { href: '/dashboard/customers/new', target: 'form-save', tip: 'Fill in the form, then save here.' },
          },
          { text: 'Open any customer to see every order, quote and invoice, plus what they owe.', go: { href: '/dashboard/customers', target: 'page-list' } },
          { text: 'From the customer page: New order, Repeat last, New quote — all pre-filled for that buyer.' },
        ],
      },
      {
        heading: 'Statement of account',
        steps: [
          {
            text: 'Tap “Statement” on the customer page and choose PDF, Word or Excel.',
            detail: 'It lists invoices and payments with a running balance and an ageing summary (not yet due, 1–30, 31–60, over 60 days).',
            go: { href: '/dashboard/customers', target: 'page-list', tip: 'Open a customer — Statement is in the top buttons.' },
          },
        ],
      },
      {
        heading: 'Set up invoice delivery (once per buyer)',
        steps: [
          {
            text: 'On the customer page, tap “Set up” under Invoice delivery.',
            go: { href: '/dashboard/customers', target: 'page-list', tip: 'Open a customer — the Invoice delivery card is at the top.' },
          },
          { text: 'Start from a template (Supermarket chain, with GRN, Hotel, Invoice only) and adjust.' },
          { text: 'Enter the accounts emails, tick the documents they require, set payment terms and, if you like, auto-send.' },
        ],
      },
    ],
    related: ['etims', 'invoices', 'documents'],
  },
  {
    slug: 'quotations',
    title: 'Quotations',
    summary: 'Price offers to buyers — download as PDF/Word/Excel, email, duplicate, and convert accepted ones straight into orders.',
    icon: 'FileText',
    group: 'sell',
    kind: 'page',
    roles: SALES,
    pagePath: '/dashboard/quotations',
    keywords: ['quote', 'price offer', 'proforma'],
    sections: [
      {
        heading: 'Quote a buyer',
        steps: [
          {
            text: 'Create a quotation: search the customer, then type products — prices fill in from their last order or the price list.',
            detail: 'Pick “Valid until” with one tap (7, 14 or 30 days).',
            go: { href: '/dashboard/quotations/new', target: 'sales-doc-form' },
          },
          { text: 'Open it and tap “Email to customer”, or Download for a branded PDF / Word / Excel copy.', go: { href: '/dashboard/quotations', target: 'page-list' } },
          { text: 'Need a similar quote for someone else? Tap “Duplicate” and change the customer.' },
          { text: 'When they accept, tap “Convert to order” — the order is confirmed and delivery scheduled.' },
        ],
      },
    ],
    related: ['orders', 'documents'],
  },
  {
    slug: 'campaigns',
    title: 'Campaigns',
    summary: 'Segmented WhatsApp or email outreach to retail, hotels, supermarkets and more.',
    icon: 'Send',
    group: 'sell',
    kind: 'page',
    roles: SALES,
    pagePath: '/dashboard/campaigns',
    sections: [
      {
        heading: 'Reach a segment',
        steps: [
          { text: 'Create a campaign: choose the audience, channel and message.', go: { href: '/dashboard/campaigns/new', target: 'form-save' } },
          { text: 'Open it to message each buyer in the audience one by one.', go: { href: '/dashboard/campaigns', target: 'page-list' } },
        ],
      },
    ],
  },

  // ── Fulfil ────────────────────────────────────────────────────────────────────
  {
    slug: 'orders',
    title: 'Orders',
    summary: 'Fast order entry with price memory and repeat orders. Confirming schedules the delivery; delivered orders get invoiced.',
    icon: 'ShoppingCart',
    group: 'fulfil',
    kind: 'page',
    roles: ['super_admin', 'sales', 'delivery'],
    pagePath: '/dashboard/orders',
    keywords: ['new order', 'repeat', 'lpo', 'price', 'line items'],
    sections: [
      {
        heading: 'Enter an order in seconds',
        steps: [
          {
            text: 'Search the customer by name, phone or email — or add a new one without leaving the page.',
            detail: 'Their delivery address, price tier, payment terms and required documents appear straight away.',
            go: { href: '/dashboard/orders/new', target: 'sales-doc-form', tip: 'Start by searching the customer here.' },
          },
          {
            text: 'Regular buyer? Tap “Repeat last order” to load everything they had last time, then adjust.',
            go: { href: '/dashboard/orders/new', target: 'sales-doc-form', tip: 'Pick a customer with past orders — the Repeat button appears.' },
          },
          {
            text: 'Type a product name; the price fills in from what this buyer paid last time (or the price list). Use + / − or the arrow keys for quantity, Enter for the next line.',
            detail: 'Tap a “Usual” product chip to add it in one tap. Picking the same product twice just adds to its quantity.',
            go: { href: '/dashboard/orders/new', target: 'line-items' },
          },
          {
            text: 'Product with no price yet? Type the price and tick “Save as … price” — it is filled in on the product for next time.',
          },
          { text: 'Add the buyer’s LPO number — it is copied onto the invoice automatically.' },
          { text: 'Leave “Confirm now” on to schedule the delivery immediately, or switch it off to keep a draft.' },
        ],
      },
      {
        heading: 'After the order',
        steps: [
          { text: 'Change the status from the Orders list or open the order.', go: { href: '/dashboard/orders', target: 'page-list' } },
          { text: 'Print the delivery note from the order or delivery run.' },
          { text: 'After delivery, confirm the stock deduction so inventory stays correct.' },
          {
            text: 'Tap “Generate invoice” — you’re taken straight to the new invoice. “Repeat order” starts a copy for next time.',
            go: { href: '/dashboard/orders', target: 'page-list', tip: 'Open a delivered order, then Generate invoice.' },
          },
        ],
      },
    ],
    related: ['deliveries', 'invoices', 'documents'],
  },
  {
    slug: 'deliveries',
    title: 'Deliveries (drivers)',
    summary: 'Delivery runs, drivers, the printable delivery note and proof of delivery.',
    icon: 'Truck',
    group: 'fulfil',
    kind: 'page',
    roles: ['super_admin', 'sales', 'delivery'],
    pagePath: '/dashboard/deliveries',
    keywords: ['driver', 'pod', 'delivery note', 'dn', 'proof'],
    sections: [
      {
        heading: 'For drivers',
        steps: [
          { text: 'Open your run from the list — only runs assigned to you appear.', go: { href: '/dashboard/deliveries', target: 'page-list' } },
          { text: 'Tap “Delivery note” to print it (PDF) or download Word/Excel, and take it with the goods.', go: { href: '/dashboard/deliveries', target: 'page-list', tip: 'Open a run — Delivery note is at the top.' } },
          { text: 'Tap “Start run” when you leave; use Directions and Call if needed.' },
          {
            text: 'At drop-off get the note signed and stamped, photograph it, then “Mark delivered”.',
            detail: 'A photo or a note is required. The office can attach your photo as the signed delivery note for the buyer.',
          },
        ],
      },
      {
        heading: 'For the office',
        steps: [
          { text: 'Assign or reassign drivers and dates on each run.', go: { href: '/dashboard/deliveries', target: 'page-list' } },
        ],
      },
    ],
    related: ['orders', 'etims'],
  },

  // ── Money ─────────────────────────────────────────────────────────────────────
  {
    slug: 'invoices',
    title: 'Invoices',
    summary: 'Invoices from orders (or several orders under one LPO), with VAT, PDFs, documents and sending.',
    icon: 'Receipt',
    group: 'money',
    kind: 'page',
    roles: SALES,
    pagePath: '/dashboard/invoices',
    keywords: ['bill', 'pdf', 'download', 'consolidated', 'lpo', 'vat'],
    sections: [
      {
        heading: 'Create',
        steps: [
          { text: 'Invoice delivered orders straight from “Ready to invoice”.', go: { href: '/dashboard/invoices', target: 'invoice-from-order' } },
          {
            text: 'Supermarket with one LPO for several drops? Consolidate those orders into one invoice.',
            go: { href: '/dashboard/invoices', target: 'invoice-consolidate' },
          },
        ],
      },
      {
        heading: 'On each invoice',
        steps: [
          { text: 'Download the invoice as PDF, Word or Excel (KRA PINs, VAT summary, payment details and your logo).', go: { href: '/dashboard/invoices', target: 'page-list', tip: 'Open any invoice — Download is at the top.' } },
          { text: 'Follow the four eTIMS steps on the invoice page — download, key in, upload, send.' },
          { text: 'Add documents (LPO, GRN, signed delivery note) in the Documents panel.' },
          { text: 'Mark paid (cash or M-Pesa) or record part-payments in Books.' },
        ],
      },
    ],
    related: ['etims', 'books'],
  },
  {
    slug: 'books',
    title: 'Books',
    summary: 'Money in and out for the Nairobi branch: payments, receivables, payables, expenses and exports.',
    icon: 'Landmark',
    group: 'money',
    kind: 'page',
    roles: ['super_admin', 'sales', 'procurement', 'inventory'],
    pagePath: '/dashboard/books',
    sections: [
      {
        heading: 'Daily money tasks',
        steps: [
          { text: 'Record a customer or supplier payment.', go: { href: '/dashboard/books/payments/new', target: 'payment-form' } },
          { text: 'Log an expense (fuel, labour, packaging…).', go: { href: '/dashboard/books/expenses/new', target: 'form-save' } },
          { text: 'See who owes us in Receivable, and who we owe in Payable.', go: { href: '/dashboard/books', target: 'books-subnav' } },
          {
            text: 'Download Excel (with totals and filters) or CSV for your accountant — pick This month, Last month, Quarter or Year first.',
            go: { href: '/dashboard/books/reports', target: 'books-exports' },
          },
        ],
      },
    ],
  },

  // ── Stock ─────────────────────────────────────────────────────────────────────
  {
    slug: 'products',
    title: 'Products',
    summary: 'Your catalogue: names, units, retail & wholesale prices, photos and the eTIMS tax type.',
    icon: 'Package',
    group: 'stock',
    kind: 'page',
    roles: ['super_admin', 'inventory', 'sales'],
    pagePath: '/dashboard/products',
    sections: [
      {
        heading: 'Keep the catalogue right',
        steps: [
          {
            text: 'Set all prices at once with “Edit all prices” — type down the column, Enter jumps to the next product, then Save.',
            detail: 'Orders and quotes fill prices from this list (retail for retail buyers, wholesale for everyone else).',
            go: { href: '/dashboard/products', target: 'edit-prices' },
          },
          { text: 'Add a product with unit, prices, reorder level and photo.', go: { href: '/dashboard/products/new', target: 'form-save' } },
          { text: 'Set its eTIMS tax type so invoices print the right VAT.', go: { href: '/dashboard/products', target: 'page-list', tip: 'Open a product → eTIMS tax type.' } },
        ],
      },
    ],
  },
  {
    slug: 'inventory',
    title: 'Inventory',
    summary: 'Stock levels from the movement ledger: purchases, sales, waste and adjustments.',
    icon: 'Warehouse',
    group: 'stock',
    kind: 'page',
    roles: ['super_admin', 'inventory'],
    pagePath: '/dashboard/inventory',
    sections: [
      {
        heading: 'Record stock changes',
        steps: [
          { text: 'Record a movement — stock in, waste or adjustment.', go: { href: '/dashboard/inventory', target: 'inventory-movement' } },
          { text: 'Watch low-stock items and reorder before you run out.', go: { href: '/dashboard/inventory', target: 'low-stock' } },
        ],
      },
    ],
  },
  {
    slug: 'procurement',
    title: 'Purchase orders',
    summary: 'Buying from farmers and suppliers: draft → approve → receive stock → pay. Repeat last PO and last-paid costs speed it up.',
    icon: 'ClipboardList',
    group: 'stock',
    kind: 'page',
    roles: ['super_admin', 'procurement'],
    pagePath: '/dashboard/procurement',
    alsoFor: ['/dashboard/procurement/new'],
    sections: [
      {
        heading: 'Buy produce',
        steps: [
          {
            text: 'Create a PO: search the supplier (or add one), pick the delivery day with one tap.',
            detail: '“Repeat last PO” loads what you bought last time; each product shows what you last paid.',
            go: { href: '/dashboard/procurement/new', target: 'line-items' },
          },
          { text: 'Approve it, then “Receive stock” when the goods arrive — inventory updates automatically.', go: { href: '/dashboard/procurement', target: 'page-list' } },
          { text: 'Download the PO as PDF, Word or Excel to send to the farmer.', go: { href: '/dashboard/procurement', target: 'page-list', tip: 'Open a PO — Download is at the top.' } },
          { text: 'Pay the supplier and record it in Books.', go: { href: '/dashboard/books/payments/new', target: 'payment-form' } },
        ],
      },
    ],
    related: ['documents'],
  },
  {
    slug: 'suppliers',
    title: 'Suppliers',
    summary: 'Farmers and vendors you buy from, with what they supply and their rating.',
    icon: 'Tractor',
    group: 'stock',
    kind: 'page',
    roles: ['super_admin', 'procurement'],
    pagePath: '/dashboard/procurement/suppliers',
    sections: [
      {
        heading: 'Manage suppliers',
        steps: [
          { text: 'Add a supplier.', go: { href: '/dashboard/procurement/suppliers', target: 'page-primary-action' } },
          { text: 'Keep notes and ratings up to date so buying decisions are easy.', go: { href: '/dashboard/procurement/suppliers', target: 'page-list' } },
        ],
      },
    ],
  },

  // ── Manage ────────────────────────────────────────────────────────────────────
  {
    slug: 'reports',
    title: 'Ops reports',
    summary: 'Operations KPIs plus branded Excel (or CSV) exports for sales, stock, purchasing and leads.',
    icon: 'BarChart3',
    group: 'manage',
    kind: 'page',
    roles: ['super_admin', 'sales', 'inventory', 'procurement'],
    pagePath: '/dashboard/reports',
    sections: [
      {
        heading: 'Use it to',
        steps: [
          { text: 'Check the KPIs at the top.', go: { href: '/dashboard/reports', target: 'page-stats' } },
          {
            text: 'Download Excel — logo, totals row, filters and frozen headers ready — or plain CSV.',
            go: { href: '/dashboard/reports', target: 'report-exports' },
          },
        ],
      },
    ],
    related: ['documents'],
  },
  {
    slug: 'team',
    title: 'Team',
    summary: 'Add staff, choose their role, and reset passwords. New staff get their sign-in details by email.',
    icon: 'UserCog',
    group: 'manage',
    kind: 'page',
    roles: ADMIN,
    pagePath: '/dashboard/users',
    keywords: ['staff', 'user', 'invite', 'password', 'role', 'access'],
    sections: [
      {
        heading: 'Add someone',
        steps: [
          {
            text: 'Fill in name, work email and role. A strong temporary password is generated for you.',
            go: { href: '/dashboard/users', target: 'team-invite-form' },
          },
          {
            text: 'Tap “Create account & email details”. They get the sign-in link and temporary password by email.',
            detail: 'If the email can’t be delivered you see the details once, with Copy and WhatsApp buttons.',
          },
          { text: 'At first sign-in they must choose their own password — the temporary one stops working.' },
        ],
      },
      {
        heading: 'Manage access',
        steps: [
          { text: 'Change someone’s role from the dropdown next to their name.', go: { href: '/dashboard/users', target: 'team-role-select' } },
          {
            text: 'Forgot their password? “Reset password” signs them out everywhere and emails a new temporary one.',
            go: { href: '/dashboard/users', target: 'team-reset-password' },
          },
        ],
      },
    ],
  },
  {
    slug: 'website',
    title: 'Website',
    summary: 'Change the photos, logo and video on the public website.',
    icon: 'Globe',
    group: 'manage',
    kind: 'page',
    roles: ADMIN,
    pagePath: '/dashboard/website',
    sections: [{ heading: 'Update media', steps: [{ text: 'Pick a slot and upload a new image or video.', go: { href: '/dashboard/website', target: 'website-media' } }] }],
  },
  {
    slug: 'settings',
    title: 'Settings & email',
    summary: 'Company details, KRA PIN, VAT defaults, payment instructions, eTIMS CU serial, email options and the email log.',
    icon: 'Settings',
    group: 'manage',
    kind: 'page',
    roles: ADMIN,
    pagePath: '/dashboard/settings',
    alsoFor: ['/dashboard/settings/email'],
    keywords: ['kra pin', 'vat', 'paybill', 'bank', 'email log', 'failed email', 'test email', 'digest'],
    sections: [
      {
        heading: 'Business, tax & payments',
        steps: [
          { text: 'Company name, KRA PIN and contacts (printed on every document).', go: { href: '/dashboard/settings', target: 'settings-business' } },
          { text: 'Default eTIMS tax type and whether prices include VAT.', go: { href: '/dashboard/settings', target: 'settings-tax' } },
          { text: 'M-Pesa Paybill/Till and bank details for “How to pay”.', go: { href: '/dashboard/settings', target: 'settings-payment' } },
          { text: 'Your eTIMS control-unit serial.', go: { href: '/dashboard/settings', target: 'settings-etims' } },
        ],
      },
      {
        heading: 'Email',
        steps: [
          { text: 'Send a test email to confirm delivery works.', go: { href: '/dashboard/settings/email', target: 'settings-test-email' } },
          {
            text: 'Choose a reply-to address, BCC your accounts mailbox on every invoice, and turn the morning digest on or off.',
            go: { href: '/dashboard/settings/email', target: 'settings-email-options' },
          },
          { text: 'See every email the system sent — and Retry any that failed.', go: { href: '/dashboard/settings/email', target: 'settings-email-log' } },
        ],
      },
    ],
  },
  {
    slug: 'account',
    title: 'Your account & password',
    summary: 'Signing in for the first time, changing your password and signing out.',
    icon: 'KeyRound',
    group: 'start',
    kind: 'workflow',
    roles: STAFF_ROLES,
    keywords: ['password', 'login', 'sign in', 'forgot'],
    sections: [
      {
        heading: 'First sign-in',
        steps: [
          { text: 'Use the email and temporary password from your welcome email.' },
          { text: 'Choose your own password when asked (at least 8 characters, mixed case and a number).' },
        ],
      },
      {
        heading: 'Later',
        steps: [
          { text: 'Change your password any time from the account menu (top right).', go: { href: '/change-password' } },
          { text: 'Forgot it? Ask a Super Admin to use “Reset password” on the Team page.' },
        ],
      },
    ],
  },
]

export function getHelpArticle(slug: string): HelpArticle | undefined {
  return HELP_ARTICLES.find((a) => a.slug === slug)
}

/** Best guide for a dashboard path (header "?" button). Longest matching pagePath wins. */
export function helpForPath(pathname: string): HelpArticle | undefined {
  let best: { a: HelpArticle; len: number } | undefined
  for (const a of HELP_ARTICLES) {
    for (const p of [a.pagePath, ...(a.alsoFor ?? [])]) {
      if (!p) continue
      const hit = p === '/dashboard' ? pathname === '/dashboard' : pathname === p || pathname.startsWith(`${p}/`)
      if (hit && (!best || p.length > best.len)) best = { a, len: p.length }
    }
  }
  return best?.a
}
