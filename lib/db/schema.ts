import {
  pgTable,
  text,
  timestamp,
  boolean,
  serial,
  integer,
  numeric,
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
  unitPrice: numeric('unitPrice', { precision: 10, scale: 2 })
    .notNull()
    .default('0'),
  // current stock is derived from the movement ledger, cached here for speed
  stockQty: numeric('stockQty', { precision: 12, scale: 2 })
    .notNull()
    .default('0'),
  reorderLevel: numeric('reorderLevel', { precision: 12, scale: 2 })
    .notNull()
    .default('0'),
  imageUrl: text('imageUrl'),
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
  // staff member who recorded the movement
  recordedBy: text('recordedBy').notNull(),
  expiryDate: timestamp('expiryDate'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
})
