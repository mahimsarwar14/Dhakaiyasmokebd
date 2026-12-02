import {
  pgTable,
  text,
  integer,
  real,
  boolean,
  jsonb,
  timestamp
} from 'drizzle-orm/pg-core';

export const storefrontConfig = pgTable('storefront_config', {
  id: text('id').primaryKey(),
  config: jsonb('config').$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const products = pgTable('products', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  brand: text('brand').notNull(),
  price: real('price').notNull(),
  costPrice: real('cost_price'),
  originalPrice: real('original_price'),
  stockCount: integer('stock_count'),
  minStockAlert: integer('min_stock_alert'),
  sku: text('sku'),
  rating: real('rating').notNull().default(4.8),
  reviewCount: integer('review_count').notNull().default(0),
  image: text('image').notNull().default(''),
  images: jsonb('images').$type<string[]>(),
  inStock: boolean('in_stock').notNull().default(true),
  isBestSeller: boolean('is_best_seller'),
  isNewArrival: boolean('is_new_arrival'),
  description: text('description').notNull().default(''),
  features: jsonb('features').$type<string[]>().notNull().default([]),
  specs: jsonb('specs').$type<Record<string, unknown>>().notNull().default({}),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const users = pgTable('users', {
  uid: text('uid').primaryKey(),
  email: text('email'),
  fullName: text('full_name').notNull(),
  phone: text('phone').notNull().default(''),
  primaryChannel: text('primary_channel').notNull().default('email'),
  address: text('address').notNull().default(''),
  cityArea: text('city_area').notNull().default('Dhanmondi / Shankar / Zigatola'),
  deliveryZone: text('delivery_zone').notNull().default('inside-dhaka'),
  pointsBalance: integer('points_balance').notNull().default(0),
  totalPointsEarned: integer('total_points_earned').notNull().default(0),
  totalPointsRedeemed: integer('total_points_redeemed').notNull().default(0),
  pointsHistory: jsonb('points_history').$type<Array<Record<string, unknown>>>().notNull().default([]),
  verifiedAt: text('verified_at').notNull().default(''),
  role: text('role').notNull().default('customer'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const orders = pgTable('orders', {
  orderId: text('order_id').primaryKey(),
  customerUid: text('customer_uid').references(() => users.uid, { onDelete: 'set null' }),
  createdAtDisplay: text('created_at_display').notNull(),
  customer: jsonb('customer').$type<Record<string, unknown>>().notNull(),
  items: jsonb('items').$type<Array<Record<string, unknown>>>().notNull(),
  subtotal: real('subtotal').notNull(),
  deliveryFee: real('delivery_fee').notNull().default(0),
  discount: real('discount').notNull().default(0),
  couponCode: text('coupon_code'),
  total: real('total').notNull(),
  paymentMethod: text('payment_method').notNull(),
  trxId: text('trx_id'),
  senderNumber: text('sender_number'),
  bankSenderName: text('bank_sender_name'),
  bankReference: text('bank_reference'),
  paymentReceiptImage: text('payment_receipt_image'),
  status: text('status').notNull().default('Pending'),
  trackingNumber: text('tracking_number'),
  courier: text('courier'),
  estimatedDelivery: text('estimated_delivery').notNull().default('Same Day / 24h'),
  customerAccountId: text('customer_account_id'),
  pointsEarned: integer('points_earned').default(0),
  pointsRedeemed: integer('points_redeemed').default(0),
  pointsDiscount: real('points_discount').default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const coupons = pgTable('coupons', {
  id: text('id').primaryKey(),
  code: text('code').notNull(),
  discountType: text('discount_type').notNull(),
  discountValue: real('discount_value').notNull(),
  minSpend: real('min_spend'),
  maxDiscount: real('max_discount'),
  active: boolean('active').notNull().default(true),
  usageCount: integer('usage_count').notNull().default(0),
  description: text('description').notNull().default(''),
  expiryDate: text('expiry_date'),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const reviews = pgTable('reviews', {
  id: text('id').primaryKey(),
  authorUid: text('author_uid'),
  author: text('author').notNull(),
  location: text('location').notNull().default('Dhaka'),
  rating: integer('rating').notNull().default(5),
  date: text('date').notNull().default('Just now'),
  productName: text('product_name').notNull(),
  productCategory: text('product_category').notNull().default('nicsalts'),
  title: text('title').notNull(),
  comment: text('comment').notNull(),
  verifiedBuyer: boolean('verified_buyer').notNull().default(false),
  likes: integer('likes').notNull().default(0),
  flavorRating: integer('flavor_rating'),
  smoothnessRating: integer('smoothness_rating'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const customers = pgTable('customers', {
  id: text('id').primaryKey(),
  fullName: text('full_name').notNull(),
  phone: text('phone').notNull().default(''),
  email: text('email'),
  address: text('address').notNull().default(''),
  cityArea: text('city_area').notNull().default('Dhanmondi / Shankar / Zigatola'),
  deliveryZone: text('delivery_zone').notNull().default('inside-dhaka'),
  preferredStrength: text('preferred_strength'),
  preferredFlavor: text('preferred_flavor'),
  favoriteDevice: text('favorite_device'),
  notes: text('notes'),
  tags: jsonb('tags').$type<string[]>(),
  pointsBalance: integer('points_balance'),
  createdAtDisplay: text('created_at_display').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull()
});

export const posSales = pgTable('pos_sales', {
  id: text('id').primaryKey(),
  receiptNo: text('receipt_no').notNull(),
  timestampLabel: text('timestamp_label').notNull(),
  dateLabel: text('date_label').notNull(),
  items: jsonb('items').$type<Array<Record<string, unknown>>>().notNull(),
  subtotal: real('subtotal').notNull(),
  discount: real('discount').notNull().default(0),
  total: real('total').notNull(),
  totalCost: real('total_cost').notNull().default(0),
  netProfit: real('net_profit').notNull().default(0),
  profitMargin: real('profit_margin').notNull().default(0),
  paymentMethod: text('payment_method').notNull().default('cash'),
  cashReceived: real('cash_received'),
  changeGiven: real('change_given'),
  customerName: text('customer_name'),
  customerPhone: text('customer_phone'),
  cashier: text('cashier').notNull().default('Store Owner'),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull()
});

export const stockMovements = pgTable('stock_movements', {
  id: text('id').primaryKey(),
  productId: text('product_id').notNull(),
  productName: text('product_name').notNull(),
  category: text('category').notNull(),
  type: text('type').notNull(),
  quantity: integer('quantity').notNull(),
  previousStock: integer('previous_stock').notNull(),
  newStock: integer('new_stock').notNull(),
  unitCost: real('unit_cost'),
  unitPrice: real('unit_price'),
  totalCostOrValue: real('total_cost_or_value'),
  note: text('note').notNull().default(''),
  reference: text('reference'),
  timestampLabel: text('timestamp_label').notNull(),
  dateLabel: text('date_label').notNull(),
  actor: text('actor').notNull().default('Store Owner'),
  createdAt: timestamp('created_at').defaultNow().notNull()
});
