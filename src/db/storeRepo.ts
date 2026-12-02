import { desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  storefrontConfig,
  products,
  users,
  orders,
  coupons,
  reviews,
  customers,
  posSales,
  stockMovements
} from './schema.ts';
import type {
  Product,
  Order,
  Coupon,
  CustomerReview,
  POSSale,
  StockMovement,
  CustomerRecord,
  CustomerAccount
} from '../types.ts';
import { DEFAULT_LAYOUT_CONFIG, type SiteLayoutConfig } from '../config/layoutConfig.ts';

const clampStr = (val: unknown, maxLen: number): string => String(val ?? '').slice(0, maxLen);

const clampOptStr = (val: unknown, maxLen: number): string | null => {
  if (val === undefined || val === null || val === '') return null;
  return String(val).slice(0, maxLen);
};

const clampNum = (val: unknown, min: number, max: number, fallback = 0): number => {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
};

const clampInt = (val: unknown, min: number, max: number, fallback = 0): number =>
  Math.round(clampNum(val, min, max, fallback));

const safeId = (raw: unknown, prefix = 'id'): string => {
  const cleaned = String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, 128);
  return cleaned || `${prefix}-${Date.now()}`;
};

const PRODUCT_SPEC_KEYS = [
  'strengthOptions',
  'defaultStrength',
  'bottleSize',
  'vgPgRatio',
  'flavorProfile',
  'flavorNotes',
  'deviceType',
  'batteryCapacity',
  'maxWattage',
  'screenDisplay',
  'chargingPort',
  'compatibleSeries',
  'colorOptions',
  'puffCount',
  'eLiquidCapacity',
  'coilType',
  'nicotinePercentage',
  'resistanceOptions',
  'packSize',
  'compatibleDevices',
  'cottonType',
  'wickingSpeed',
  'heatResistance'
] as const;

function rowToProduct(row: typeof products.$inferSelect): Product {
  const specs = (row.specs && typeof row.specs === 'object' ? row.specs : {}) as Record<string, unknown>;
  const base: Record<string, unknown> = {
    ...specs,
    id: row.id,
    name: row.name,
    category: row.category,
    brand: row.brand,
    price: row.price,
    rating: row.rating,
    reviewCount: row.reviewCount,
    image: row.image,
    inStock: row.inStock,
    description: row.description,
    features: Array.isArray(row.features) ? row.features : []
  };
  if (row.costPrice !== null) base.costPrice = row.costPrice;
  if (row.originalPrice !== null) base.originalPrice = row.originalPrice;
  if (row.stockCount !== null) base.stockCount = row.stockCount;
  if (row.minStockAlert !== null) base.minStockAlert = row.minStockAlert;
  if (row.sku !== null) base.sku = row.sku;
  if (Array.isArray(row.images)) base.images = row.images;
  if (row.isBestSeller !== null) base.isBestSeller = row.isBestSeller;
  if (row.isNewArrival !== null) base.isNewArrival = row.isNewArrival;
  return base as unknown as Product;
}

function productToRow(product: Product): typeof products.$inferInsert {
  const rec = product as unknown as Record<string, unknown>;
  const specs: Record<string, unknown> = {};
  for (const key of PRODUCT_SPEC_KEYS) {
    if (rec[key] !== undefined) {
      specs[key] = rec[key];
    }
  }
  return {
    id: safeId(product.id, 'prod'),
    name: clampStr(product.name || 'Untitled Product', 200),
    category: clampStr(product.category || 'nicsalts', 60),
    brand: clampStr(product.brand || 'Generic', 100),
    price: clampNum(product.price, 0, 1000000, 0),
    costPrice: product.costPrice !== undefined ? clampNum(product.costPrice, 0, 1000000, 0) : null,
    originalPrice:
      product.originalPrice !== undefined ? clampNum(product.originalPrice, 0, 1000000, 0) : null,
    stockCount: product.stockCount !== undefined ? clampInt(product.stockCount, 0, 1000000, 0) : null,
    minStockAlert:
      product.minStockAlert !== undefined ? clampInt(product.minStockAlert, 0, 100000, 8) : null,
    sku: clampOptStr(product.sku, 80),
    rating: clampNum(product.rating, 0, 5, 4.8),
    reviewCount: clampInt(product.reviewCount, 0, 1000000, 0),
    image: clampStr(product.image || '', 800000),
    images: Array.isArray(product.images)
      ? product.images.slice(0, 8).map((s) => clampStr(s, 800000))
      : null,
    inStock: Boolean(product.inStock),
    isBestSeller: product.isBestSeller !== undefined ? Boolean(product.isBestSeller) : null,
    isNewArrival: product.isNewArrival !== undefined ? Boolean(product.isNewArrival) : null,
    description: clampStr(product.description || '', 2500),
    features: Array.isArray(product.features)
      ? product.features.slice(0, 20).map((f) => clampStr(f, 200))
      : [],
    specs,
    updatedAt: new Date()
  };
}

function rowToUserAccount(row: typeof users.$inferSelect): CustomerAccount {
  return {
    id: row.uid,
    fullName: row.fullName,
    phone: row.phone,
    email: row.email || undefined,
    primaryChannel: row.primaryChannel === 'phone' ? 'phone' : 'email',
    address: row.address,
    cityArea: row.cityArea,
    deliveryZone:
      row.deliveryZone === 'sub-dhaka' || row.deliveryZone === 'outside-dhaka'
        ? row.deliveryZone
        : 'inside-dhaka',
    pointsBalance: row.pointsBalance,
    totalPointsEarned: row.totalPointsEarned,
    totalPointsRedeemed: row.totalPointsRedeemed,
    pointsHistory: Array.isArray(row.pointsHistory)
      ? (row.pointsHistory as unknown as CustomerAccount['pointsHistory'])
      : [],
    verifiedAt: row.verifiedAt || row.createdAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString()
  };
}

function rowToOrder(row: typeof orders.$inferSelect): Order {
  return {
    orderId: row.orderId,
    createdAt: row.createdAtDisplay,
    customer: row.customer as unknown as Order['customer'],
    items: row.items as unknown as Order['items'],
    subtotal: row.subtotal,
    deliveryFee: row.deliveryFee,
    discount: row.discount,
    couponCode: row.couponCode || undefined,
    total: row.total,
    paymentMethod: row.paymentMethod as Order['paymentMethod'],
    trxId: row.trxId || undefined,
    senderNumber: row.senderNumber || undefined,
    bankSenderName: row.bankSenderName || undefined,
    bankReference: row.bankReference || undefined,
    paymentReceiptImage: row.paymentReceiptImage || undefined,
    status: row.status as Order['status'],
    trackingNumber: row.trackingNumber || undefined,
    courier: (row.courier as Order['courier']) || undefined,
    estimatedDelivery: row.estimatedDelivery,
    customerAccountId: row.customerAccountId || row.customerUid || undefined,
    pointsEarned: row.pointsEarned ?? undefined,
    pointsRedeemed: row.pointsRedeemed ?? undefined,
    pointsDiscount: row.pointsDiscount ?? undefined
  };
}

function rowToCoupon(row: typeof coupons.$inferSelect): Coupon {
  return {
    id: row.id,
    code: row.code,
    discountType: row.discountType === 'fixed' ? 'fixed' : 'percentage',
    discountValue: row.discountValue,
    minSpend: row.minSpend ?? undefined,
    maxDiscount: row.maxDiscount ?? undefined,
    active: row.active,
    usageCount: row.usageCount,
    description: row.description,
    expiryDate: row.expiryDate || undefined
  };
}

function rowToReview(row: typeof reviews.$inferSelect): CustomerReview {
  return {
    id: row.id,
    author: row.author,
    location: row.location,
    rating: row.rating,
    date: row.date,
    productName: row.productName,
    productCategory: row.productCategory,
    title: row.title,
    comment: row.comment,
    verifiedBuyer: row.verifiedBuyer,
    likes: row.likes,
    flavorRating: row.flavorRating ?? undefined,
    smoothnessRating: row.smoothnessRating ?? undefined
  };
}

function rowToCustomer(row: typeof customers.$inferSelect): CustomerRecord {
  return {
    id: row.id,
    fullName: row.fullName,
    phone: row.phone,
    email: row.email || undefined,
    address: row.address,
    cityArea: row.cityArea,
    deliveryZone:
      row.deliveryZone === 'sub-dhaka' || row.deliveryZone === 'outside-dhaka'
        ? row.deliveryZone
        : 'inside-dhaka',
    preferredStrength: row.preferredStrength || undefined,
    preferredFlavor: row.preferredFlavor || undefined,
    favoriteDevice: row.favoriteDevice || undefined,
    notes: row.notes || undefined,
    tags: Array.isArray(row.tags) ? row.tags : undefined,
    pointsBalance: row.pointsBalance ?? undefined,
    createdAt: row.createdAtDisplay,
    updatedAt: row.updatedAt.toISOString()
  };
}

function rowToPOSSale(row: typeof posSales.$inferSelect): POSSale {
  return {
    id: row.id,
    receiptNo: row.receiptNo,
    timestamp: row.timestampLabel,
    date: row.dateLabel,
    items: row.items as unknown as POSSale['items'],
    subtotal: row.subtotal,
    discount: row.discount,
    total: row.total,
    totalCost: row.totalCost,
    netProfit: row.netProfit,
    profitMargin: row.profitMargin,
    paymentMethod: row.paymentMethod as POSSale['paymentMethod'],
    cashReceived: row.cashReceived ?? undefined,
    changeGiven: row.changeGiven ?? undefined,
    customerName: row.customerName || undefined,
    customerPhone: row.customerPhone || undefined,
    cashier: row.cashier,
    notes: row.notes || undefined
  };
}

function rowToStockMovement(row: typeof stockMovements.$inferSelect): StockMovement {
  return {
    id: row.id,
    productId: row.productId,
    productName: row.productName,
    category: row.category,
    type: row.type as StockMovement['type'],
    quantity: row.quantity,
    previousStock: row.previousStock,
    newStock: row.newStock,
    unitCost: row.unitCost ?? undefined,
    unitPrice: row.unitPrice ?? undefined,
    totalCostOrValue: row.totalCostOrValue ?? undefined,
    note: row.note,
    reference: row.reference || undefined,
    timestamp: row.timestampLabel,
    date: row.dateLabel,
    user: row.actor
  };
}

function mergeLayoutConfig(raw: Record<string, unknown>): SiteLayoutConfig {
  const r = raw as Partial<SiteLayoutConfig>;
  return {
    ...DEFAULT_LAYOUT_CONFIG,
    ...r,
    store: { ...DEFAULT_LAYOUT_CONFIG.store, ...(r.store || {}) },
    payments: { ...DEFAULT_LAYOUT_CONFIG.payments, ...(r.payments || {}) },
    delivery: { ...DEFAULT_LAYOUT_CONFIG.delivery, ...(r.delivery || {}) },
    announcementBar: { ...DEFAULT_LAYOUT_CONFIG.announcementBar, ...(r.announcementBar || {}) },
    splashAnimation: { ...DEFAULT_LAYOUT_CONFIG.splashAnimation, ...(r.splashAnimation || {}) },
    hero: { ...DEFAULT_LAYOUT_CONFIG.hero, ...(r.hero || {}) },
    navigation: { ...DEFAULT_LAYOUT_CONFIG.navigation, ...(r.navigation || {}) },
    categoryLabels: { ...DEFAULT_LAYOUT_CONFIG.categoryLabels, ...(r.categoryLabels || {}) },
    productCatalog: { ...DEFAULT_LAYOUT_CONFIG.productCatalog, ...(r.productCatalog || {}) },
    trustBadges: { ...DEFAULT_LAYOUT_CONFIG.trustBadges, ...(r.trustBadges || {}) },
    compatibilityChecker: {
      ...DEFAULT_LAYOUT_CONFIG.compatibilityChecker,
      ...(r.compatibilityChecker || {})
    },
    testimonials: { ...DEFAULT_LAYOUT_CONFIG.testimonials, ...(r.testimonials || {}) },
    floatingWhatsApp: {
      ...DEFAULT_LAYOUT_CONFIG.floatingWhatsApp,
      ...(r.floatingWhatsApp || {})
    },
    footer: { ...DEFAULT_LAYOUT_CONFIG.footer, ...(r.footer || {}) }
  };
}

// =========================================================================
// Public Storefront Reads
// =========================================================================

export async function getPublicBootstrapData() {
  try {
    const [configRows, productRows, reviewRows, couponRows] = await Promise.all([
      db.select().from(storefrontConfig).where(eq(storefrontConfig.id, 'main')).limit(1),
      db.select().from(products).orderBy(desc(products.updatedAt)),
      db.select().from(reviews).orderBy(desc(reviews.createdAt)),
      db.select().from(coupons).where(eq(coupons.active, true))
    ]);

    return {
      hasCloudData: configRows.length > 0 || productRows.length > 0 || reviewRows.length > 0 || couponRows.length > 0,
      layoutConfig: configRows.length > 0 ? mergeLayoutConfig(configRows[0].config) : null,
      products: productRows.map(rowToProduct),
      reviews: reviewRows.map(rowToReview),
      coupons: couponRows.map(rowToCoupon)
    };
  } catch (error) {
    console.error('Database query failed (getPublicBootstrapData):', error);
    throw new Error('Could not load storefront data. Please try again later.', { cause: error });
  }
}

export async function getSanitizedOrderTracking(orderId: string) {
  try {
    const cleanId = safeId(orderId, 'ORD');
    const rows = await db.select().from(orders).where(eq(orders.orderId, cleanId)).limit(1);
    if (rows.length === 0) return null;
    const ord = rows[0];
    const items = Array.isArray(ord.items) ? ord.items : [];
    return {
      orderId: ord.orderId,
      status: ord.status,
      courier: ord.courier || undefined,
      trackingNumber: ord.trackingNumber || undefined,
      estimatedDelivery: ord.estimatedDelivery,
      createdAt: ord.createdAtDisplay,
      total: ord.total,
      paymentMethod: ord.paymentMethod,
      itemCount: items.reduce((sum, it) => sum + Number((it as { quantity?: unknown }).quantity || 1), 0)
    };
  } catch (error) {
    console.error('Database query failed (getSanitizedOrderTracking):', error);
    throw new Error('Could not track order right now.', { cause: error });
  }
}

// =========================================================================
// Authenticated User Profile & Orders
// =========================================================================

export async function getOrCreateUserAccount(params: {
  uid: string;
  email?: string;
  fullName?: string;
  role?: string;
}): Promise<CustomerAccount> {
  try {
    const cleanUid = safeId(params.uid, 'usr');
    const existing = await db.select().from(users).where(eq(users.uid, cleanUid)).limit(1);
    if (existing.length > 0) {
      if (params.email && !existing[0].email) {
        const updated = await db
          .update(users)
          .set({ email: clampOptStr(params.email, 160), updatedAt: new Date() })
          .where(eq(users.uid, cleanUid))
          .returning();
        return rowToUserAccount(updated[0]);
      }
      return rowToUserAccount(existing[0]);
    }

    const now = new Date();
    const inserted = await db
      .insert(users)
      .values({
        uid: cleanUid,
        email: clampOptStr(params.email, 160),
        fullName: clampStr(params.fullName || (params.email ? params.email.split('@')[0] : 'Customer'), 120),
        phone: '',
        primaryChannel: 'email',
        address: '',
        cityArea: 'Dhanmondi / Shankar / Zigatola',
        deliveryZone: 'inside-dhaka',
        pointsBalance: 0,
        totalPointsEarned: 0,
        totalPointsRedeemed: 0,
        pointsHistory: [],
        verifiedAt: now.toISOString(),
        role: params.role || 'customer',
        createdAt: now,
        updatedAt: now
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: clampOptStr(params.email, 160),
          updatedAt: now
        }
      })
      .returning();

    return rowToUserAccount(inserted[0]);
  } catch (error) {
    console.error('Database query failed (getOrCreateUserAccount):', error);
    throw new Error('Could not load user profile.', { cause: error });
  }
}

export async function updateUserProfile(
  uid: string,
  patch: Partial<CustomerAccount>
): Promise<CustomerAccount> {
  try {
    const cleanUid = safeId(uid, 'usr');
    await getOrCreateUserAccount({
      uid: cleanUid,
      email: patch.email,
      fullName: patch.fullName
    });

    const updated = await db
      .update(users)
      .set({
        fullName: patch.fullName !== undefined ? clampStr(patch.fullName, 120) : undefined,
        phone: patch.phone !== undefined ? clampStr(patch.phone, 30) : undefined,
        email: patch.email !== undefined ? clampOptStr(patch.email, 160) : undefined,
        address: patch.address !== undefined ? clampStr(patch.address, 400) : undefined,
        cityArea: patch.cityArea !== undefined ? clampStr(patch.cityArea, 100) : undefined,
        deliveryZone:
          patch.deliveryZone === 'sub-dhaka' ||
          patch.deliveryZone === 'outside-dhaka' ||
          patch.deliveryZone === 'inside-dhaka'
            ? patch.deliveryZone
            : undefined,
        updatedAt: new Date()
      })
      .where(eq(users.uid, cleanUid))
      .returning();

    return rowToUserAccount(updated[0]);
  } catch (error) {
    console.error('Database query failed (updateUserProfile):', error);
    throw new Error('Could not save profile changes.', { cause: error });
  }
}

export async function getOrdersForUser(uid: string): Promise<Order[]> {
  try {
    const rows = await db
      .select()
      .from(orders)
      .where(eq(orders.customerUid, safeId(uid, 'usr')))
      .orderBy(desc(orders.createdAt));
    return rows.map(rowToOrder);
  } catch (error) {
    console.error('Database query failed (getOrdersForUser):', error);
    throw new Error('Could not load your orders.', { cause: error });
  }
}

// =========================================================================
// Order Creation (Atomic Loyalty Points + Order Insert + Inventory Sync)
// =========================================================================

export async function createOrderInDb(params: {
  order: Order;
  authenticatedUid: string | null;
  sourceLabel?: string;
}): Promise<{ order: Order; updatedAccount: CustomerAccount | null }> {
  try {
    const incoming = params.order;
    const orderId = safeId(incoming.orderId, 'ORD');
    const cleanUid = params.authenticatedUid ? safeId(params.authenticatedUid, 'usr') : null;
    const now = new Date();
    const total = clampNum(incoming.total, 0, 5000000, 0);

    let updatedAccount: CustomerAccount | null = null;
    let pointsRedeemed = 0;
    let pointsEarned = 0;

    if (cleanUid) {
      const existingUserRows = await db.select().from(users).where(eq(users.uid, cleanUid)).limit(1);
      if (existingUserRows.length > 0) {
        const u = existingUserRows[0];
        const requestedRedeem = clampInt(incoming.pointsRedeemed || 0, 0, u.pointsBalance, 0);
        pointsRedeemed = requestedRedeem >= 200 ? requestedRedeem : 0;
        pointsEarned = Math.max(0, Math.floor(total / 100));

        const nextHistory = Array.isArray(u.pointsHistory) ? [...u.pointsHistory] : [];
        if (pointsRedeemed > 0) {
          nextHistory.unshift({
            id: `pts-red-${Date.now()}`,
            type: 'redeemed',
            points: -pointsRedeemed,
            orderId,
            description: `Redeemed ${pointsRedeemed} pts (৳${pointsRedeemed} off) on Order #${orderId}`,
            createdAt: now.toISOString()
          });
        }
        if (pointsEarned > 0) {
          nextHistory.unshift({
            id: `pts-earn-${Date.now() + 1}`,
            type: 'earned',
            points: pointsEarned,
            orderId,
            description: `Earned ${pointsEarned} pts from Order #${orderId}`,
            createdAt: now.toISOString()
          });
        }

        const nextBalance = Math.max(0, u.pointsBalance - pointsRedeemed + pointsEarned);
        const updatedRows = await db
          .update(users)
          .set({
            pointsBalance: nextBalance,
            totalPointsEarned: u.totalPointsEarned + pointsEarned,
            totalPointsRedeemed: u.totalPointsRedeemed + pointsRedeemed,
            pointsHistory: nextHistory.slice(0, 100),
            updatedAt: now
          })
          .where(eq(users.uid, cleanUid))
          .returning();
        updatedAccount = rowToUserAccount(updatedRows[0]);
      }
    }

    const insertedOrderRows = await db
      .insert(orders)
      .values({
        orderId,
        customerUid: cleanUid,
        createdAtDisplay: clampStr(incoming.createdAt || now.toLocaleString(), 80),
        customer: incoming.customer as unknown as Record<string, unknown>,
        items: (incoming.items || []).slice(0, 50) as unknown as Array<Record<string, unknown>>,
        subtotal: clampNum(incoming.subtotal, 0, 5000000, 0),
        deliveryFee: clampNum(incoming.deliveryFee, 0, 50000, 0),
        discount: clampNum(incoming.discount, 0, 5000000, 0),
        couponCode: clampOptStr(incoming.couponCode, 40),
        total,
        paymentMethod: clampStr(incoming.paymentMethod || 'cod', 30),
        trxId: clampOptStr(incoming.trxId, 80),
        senderNumber: clampOptStr(incoming.senderNumber, 30),
        bankSenderName: clampOptStr(incoming.bankSenderName, 120),
        bankReference: clampOptStr(incoming.bankReference, 120),
        paymentReceiptImage: clampOptStr(incoming.paymentReceiptImage, 800000),
        status: 'Pending',
        trackingNumber: clampOptStr(incoming.trackingNumber, 80),
        courier: clampOptStr(incoming.courier, 80),
        estimatedDelivery: clampStr(incoming.estimatedDelivery || 'Same Day / 24h', 100),
        customerAccountId: cleanUid || clampOptStr(incoming.customerAccountId, 128),
        pointsEarned: cleanUid ? pointsEarned : clampInt(incoming.pointsEarned || 0, 0, 50000, 0),
        pointsRedeemed: cleanUid ? pointsRedeemed : clampInt(incoming.pointsRedeemed || 0, 0, 500000, 0),
        pointsDiscount: cleanUid ? pointsRedeemed : clampNum(incoming.pointsDiscount || 0, 0, 500000, 0),
        createdAt: now,
        updatedAt: now
      })
      .onConflictDoNothing()
      .returning();

    // Update stock counts for ordered items in PostgreSQL
    const qtyByProd = new Map<string, number>();
    for (const it of incoming.items || []) {
      const pid = safeId(it.product?.id, 'prod');
      qtyByProd.set(pid, (qtyByProd.get(pid) || 0) + clampInt(it.quantity, 1, 999, 1));
    }
    for (const [pid, qty] of qtyByProd.entries()) {
      const existingProd = await db.select().from(products).where(eq(products.id, pid)).limit(1);
      if (existingProd.length > 0) {
        const curr = existingProd[0].stockCount ?? (existingProd[0].inStock ? 20 : 0);
        const next = Math.max(0, curr - qty);
        await db
          .update(products)
          .set({ stockCount: next, inStock: next > 0, updatedAt: now })
          .where(eq(products.id, pid));
      }
    }

    // Increment coupon usage if applied
    if (incoming.couponCode) {
      const upper = incoming.couponCode.trim().toUpperCase();
      const allCoupons = await db.select().from(coupons);
      const matched = allCoupons.find((c) => c.code.toUpperCase() === upper);
      if (matched) {
        await db
          .update(coupons)
          .set({ usageCount: matched.usageCount + 1, updatedAt: now })
          .where(eq(coupons.id, matched.id));
      }
    }

    // Upsert customer CRM directory entry
    const custPhone = clampStr(incoming.customer?.phone || '', 30);
    const crmId = safeId(`cust-${custPhone || incoming.customer?.email || orderId}`, 'cust');
    await db
      .insert(customers)
      .values({
        id: crmId,
        fullName: clampStr(incoming.customer?.fullName || 'Customer', 120),
        phone: custPhone,
        email: clampOptStr(incoming.customer?.email, 160),
        address: clampStr(incoming.customer?.address || '', 400),
        cityArea: clampStr(incoming.customer?.cityArea || 'Dhaka', 100),
        deliveryZone: clampStr(incoming.customer?.deliveryZone || 'inside-dhaka', 40),
        pointsBalance: updatedAccount ? updatedAccount.pointsBalance : null,
        createdAtDisplay: now.toISOString(),
        updatedAt: now
      })
      .onConflictDoUpdate({
        target: customers.id,
        set: {
          fullName: clampStr(incoming.customer?.fullName || 'Customer', 120),
          email: clampOptStr(incoming.customer?.email, 160),
          address: clampStr(incoming.customer?.address || '', 400),
          cityArea: clampStr(incoming.customer?.cityArea || 'Dhaka', 100),
          deliveryZone: clampStr(incoming.customer?.deliveryZone || 'inside-dhaka', 40),
          pointsBalance: updatedAccount ? updatedAccount.pointsBalance : undefined,
          updatedAt: now
        }
      });

    const savedOrder = insertedOrderRows.length > 0 ? rowToOrder(insertedOrderRows[0]) : incoming;
    return { order: savedOrder, updatedAccount };
  } catch (error) {
    console.error('Database query failed (createOrderInDb):', error);
    throw new Error('Could not submit your order right now.', { cause: error });
  }
}

export async function createReviewInDb(
  review: CustomerReview,
  authorUid: string | null,
  isAdmin: boolean
): Promise<CustomerReview> {
  try {
    const id = safeId(review.id, 'rev');
    const now = new Date();
    const inserted = await db
      .insert(reviews)
      .values({
        id,
        authorUid: authorUid ? safeId(authorUid, 'usr') : null,
        author: clampStr(review.author || 'Customer', 100),
        location: clampStr(review.location || 'Dhaka', 120),
        rating: clampInt(review.rating, 1, 5, 5),
        date: clampStr(review.date || 'Just now', 60),
        productName: clampStr(review.productName || 'Product', 200),
        productCategory: clampStr(review.productCategory || 'nicsalts', 60),
        title: clampStr(review.title || 'Review', 160),
        comment: clampStr(review.comment || '', 2000),
        verifiedBuyer: isAdmin ? Boolean(review.verifiedBuyer) : false,
        likes: isAdmin ? clampInt(review.likes, 0, 1000000, 0) : 0,
        flavorRating:
          review.flavorRating !== undefined ? clampInt(review.flavorRating, 1, 5, 5) : null,
        smoothnessRating:
          review.smoothnessRating !== undefined ? clampInt(review.smoothnessRating, 1, 5, 5) : null,
        createdAt: now,
        updatedAt: now
      })
      .onConflictDoNothing()
      .returning();

    return inserted.length > 0 ? rowToReview(inserted[0]) : review;
  } catch (error) {
    console.error('Database query failed (createReviewInDb):', error);
    throw new Error('Could not post your review right now.', { cause: error });
  }
}

// =========================================================================
// Admin Full Operations (Protected by requireAdmin)
// =========================================================================

export async function getAdminBundleData() {
  try {
    const [
      configRows,
      productRows,
      orderRows,
      couponRows,
      reviewRows,
      customerRows,
      userRows,
      saleRows,
      movementRows
    ] = await Promise.all([
      db.select().from(storefrontConfig).where(eq(storefrontConfig.id, 'main')).limit(1),
      db.select().from(products).orderBy(desc(products.updatedAt)),
      db.select().from(orders).orderBy(desc(orders.createdAt)),
      db.select().from(coupons).orderBy(desc(coupons.updatedAt)),
      db.select().from(reviews).orderBy(desc(reviews.createdAt)),
      db.select().from(customers).orderBy(desc(customers.updatedAt)),
      db.select().from(users).orderBy(desc(users.updatedAt)),
      db.select().from(posSales).orderBy(desc(posSales.createdAt)),
      db.select().from(stockMovements).orderBy(desc(stockMovements.createdAt))
    ]);

    const hasCloudData =
      configRows.length > 0 ||
      productRows.length > 0 ||
      orderRows.length > 0 ||
      couponRows.length > 0 ||
      reviewRows.length > 0 ||
      customerRows.length > 0 ||
      saleRows.length > 0 ||
      movementRows.length > 0;

    return {
      hasCloudData,
      layoutConfig: configRows.length > 0 ? mergeLayoutConfig(configRows[0].config) : null,
      products: productRows.map(rowToProduct),
      orders: orderRows.map(rowToOrder),
      coupons: couponRows.map(rowToCoupon),
      reviews: reviewRows.map(rowToReview),
      customers: customerRows.map(rowToCustomer),
      customerAccounts: userRows.map(rowToUserAccount),
      posSales: saleRows.map(rowToPOSSale),
      stockMovements: movementRows.map(rowToStockMovement)
    };
  } catch (error) {
    console.error('Database query failed (getAdminBundleData):', error);
    throw new Error('Could not load owner studio data.', { cause: error });
  }
}

export async function saveStorefrontConfigInDb(config: SiteLayoutConfig): Promise<void> {
  try {
    const now = new Date();
    await db
      .insert(storefrontConfig)
      .values({
        id: 'main',
        config: config as unknown as Record<string, unknown>,
        updatedAt: now
      })
      .onConflictDoUpdate({
        target: storefrontConfig.id,
        set: {
          config: config as unknown as Record<string, unknown>,
          updatedAt: now
        }
      });
  } catch (error) {
    console.error('Database query failed (saveStorefrontConfigInDb):', error);
    throw new Error('Could not save storefront configuration.', { cause: error });
  }
}

export async function upsertProductInDb(product: Product): Promise<void> {
  try {
    const row = productToRow(product);
    await db
      .insert(products)
      .values(row)
      .onConflictDoUpdate({
        target: products.id,
        set: {
          name: row.name,
          category: row.category,
          brand: row.brand,
          price: row.price,
          costPrice: row.costPrice,
          originalPrice: row.originalPrice,
          stockCount: row.stockCount,
          minStockAlert: row.minStockAlert,
          sku: row.sku,
          rating: row.rating,
          reviewCount: row.reviewCount,
          image: row.image,
          images: row.images,
          inStock: row.inStock,
          isBestSeller: row.isBestSeller,
          isNewArrival: row.isNewArrival,
          description: row.description,
          features: row.features,
          specs: row.specs,
          updatedAt: new Date()
        }
      });
  } catch (error) {
    console.error('Database query failed (upsertProductInDb):', error);
    throw new Error('Could not save product.', { cause: error });
  }
}

export async function deleteProductInDb(productId: string): Promise<void> {
  try {
    await db.delete(products).where(eq(products.id, safeId(productId, 'prod')));
  } catch (error) {
    console.error('Database query failed (deleteProductInDb):', error);
    throw new Error('Could not delete product.', { cause: error });
  }
}

export async function updateOrderStatusInDb(
  orderId: string,
  status: Order['status'],
  courier?: Order['courier'],
  trackingNumber?: string
): Promise<void> {
  try {
    await db
      .update(orders)
      .set({
        status: clampStr(status, 40),
        courier: courier !== undefined ? clampOptStr(courier, 80) : undefined,
        trackingNumber: trackingNumber !== undefined ? clampOptStr(trackingNumber, 80) : undefined,
        updatedAt: new Date()
      })
      .where(eq(orders.orderId, safeId(orderId, 'ORD')));
  } catch (error) {
    console.error('Database query failed (updateOrderStatusInDb):', error);
    throw new Error('Could not update order status.', { cause: error });
  }
}

export async function upsertCouponInDb(coupon: Coupon): Promise<void> {
  try {
    const id = safeId(coupon.id, 'cpn');
    const now = new Date();
    await db
      .insert(coupons)
      .values({
        id,
        code: clampStr(coupon.code || 'PROMO', 40).toUpperCase(),
        discountType: coupon.discountType === 'fixed' ? 'fixed' : 'percentage',
        discountValue: clampNum(coupon.discountValue, 0, 100000, 0),
        minSpend: coupon.minSpend !== undefined ? clampNum(coupon.minSpend, 0, 1000000, 0) : null,
        maxDiscount:
          coupon.maxDiscount !== undefined ? clampNum(coupon.maxDiscount, 0, 1000000, 0) : null,
        active: Boolean(coupon.active),
        usageCount: clampInt(coupon.usageCount, 0, 10000000, 0),
        description: clampStr(coupon.description || '', 300),
        expiryDate: clampOptStr(coupon.expiryDate, 40),
        updatedAt: now
      })
      .onConflictDoUpdate({
        target: coupons.id,
        set: {
          code: clampStr(coupon.code || 'PROMO', 40).toUpperCase(),
          discountType: coupon.discountType === 'fixed' ? 'fixed' : 'percentage',
          discountValue: clampNum(coupon.discountValue, 0, 100000, 0),
          minSpend: coupon.minSpend !== undefined ? clampNum(coupon.minSpend, 0, 1000000, 0) : null,
          maxDiscount:
            coupon.maxDiscount !== undefined ? clampNum(coupon.maxDiscount, 0, 1000000, 0) : null,
          active: Boolean(coupon.active),
          usageCount: clampInt(coupon.usageCount, 0, 10000000, 0),
          description: clampStr(coupon.description || '', 300),
          expiryDate: clampOptStr(coupon.expiryDate, 40),
          updatedAt: now
        }
      });
  } catch (error) {
    console.error('Database query failed (upsertCouponInDb):', error);
    throw new Error('Could not save coupon.', { cause: error });
  }
}

export async function deleteCouponInDb(couponId: string): Promise<void> {
  try {
    await db.delete(coupons).where(eq(coupons.id, safeId(couponId, 'cpn')));
  } catch (error) {
    console.error('Database query failed (deleteCouponInDb):', error);
    throw new Error('Could not delete coupon.', { cause: error });
  }
}

export async function toggleReviewVerifiedInDb(
  reviewId: string,
  verifiedBuyer: boolean
): Promise<void> {
  try {
    await db
      .update(reviews)
      .set({ verifiedBuyer: Boolean(verifiedBuyer), updatedAt: new Date() })
      .where(eq(reviews.id, safeId(reviewId, 'rev')));
  } catch (error) {
    console.error('Database query failed (toggleReviewVerifiedInDb):', error);
    throw new Error('Could not update review status.', { cause: error });
  }
}

export async function deleteReviewInDb(reviewId: string): Promise<void> {
  try {
    await db.delete(reviews).where(eq(reviews.id, safeId(reviewId, 'rev')));
  } catch (error) {
    console.error('Database query failed (deleteReviewInDb):', error);
    throw new Error('Could not delete review.', { cause: error });
  }
}

export async function upsertCustomerInDb(record: CustomerRecord): Promise<void> {
  try {
    const id = safeId(record.id, 'cust');
    const now = new Date();
    await db
      .insert(customers)
      .values({
        id,
        fullName: clampStr(record.fullName || 'Customer', 120),
        phone: clampStr(record.phone || '', 30),
        email: clampOptStr(record.email, 160),
        address: clampStr(record.address || '', 400),
        cityArea: clampStr(record.cityArea || 'Dhaka', 100),
        deliveryZone: clampStr(record.deliveryZone || 'inside-dhaka', 40),
        preferredStrength: clampOptStr(record.preferredStrength, 40),
        preferredFlavor: clampOptStr(record.preferredFlavor, 80),
        favoriteDevice: clampOptStr(record.favoriteDevice, 120),
        notes: clampOptStr(record.notes, 1000),
        tags: Array.isArray(record.tags) ? record.tags.slice(0, 15).map((t) => clampStr(t, 40)) : null,
        pointsBalance:
          record.pointsBalance !== undefined ? clampInt(record.pointsBalance, 0, 1000000, 0) : null,
        createdAtDisplay: clampStr(record.createdAt || now.toISOString(), 60),
        updatedAt: now
      })
      .onConflictDoUpdate({
        target: customers.id,
        set: {
          fullName: clampStr(record.fullName || 'Customer', 120),
          phone: clampStr(record.phone || '', 30),
          email: clampOptStr(record.email, 160),
          address: clampStr(record.address || '', 400),
          cityArea: clampStr(record.cityArea || 'Dhaka', 100),
          deliveryZone: clampStr(record.deliveryZone || 'inside-dhaka', 40),
          preferredStrength: clampOptStr(record.preferredStrength, 40),
          preferredFlavor: clampOptStr(record.preferredFlavor, 80),
          favoriteDevice: clampOptStr(record.favoriteDevice, 120),
          notes: clampOptStr(record.notes, 1000),
          tags: Array.isArray(record.tags) ? record.tags.slice(0, 15).map((t) => clampStr(t, 40)) : null,
          pointsBalance:
            record.pointsBalance !== undefined ? clampInt(record.pointsBalance, 0, 1000000, 0) : null,
          updatedAt: now
        }
      });
  } catch (error) {
    console.error('Database query failed (upsertCustomerInDb):', error);
    throw new Error('Could not save customer record.', { cause: error });
  }
}

export async function deleteCustomerInDb(customerId: string): Promise<void> {
  try {
    await db.delete(customers).where(eq(customers.id, safeId(customerId, 'cust')));
  } catch (error) {
    console.error('Database query failed (deleteCustomerInDb):', error);
    throw new Error('Could not delete customer record.', { cause: error });
  }
}

export async function savePOSSaleInDb(sale: POSSale): Promise<void> {
  try {
    const id = safeId(sale.id, 'sale');
    await db
      .insert(posSales)
      .values({
        id,
        receiptNo: clampStr(sale.receiptNo || id, 80),
        timestampLabel: clampStr(sale.timestamp || '', 40),
        dateLabel: clampStr(sale.date || '', 40),
        items: (sale.items || []).slice(0, 60) as unknown as Array<Record<string, unknown>>,
        subtotal: clampNum(sale.subtotal, 0, 5000000, 0),
        discount: clampNum(sale.discount, 0, 5000000, 0),
        total: clampNum(sale.total, 0, 5000000, 0),
        totalCost: clampNum(sale.totalCost, 0, 5000000, 0),
        netProfit: clampNum(sale.netProfit, -5000000, 5000000, 0),
        profitMargin: clampNum(sale.profitMargin, -1000, 1000, 0),
        paymentMethod: clampStr(sale.paymentMethod || 'cash', 30),
        cashReceived:
          sale.cashReceived !== undefined ? clampNum(sale.cashReceived, 0, 5000000, 0) : null,
        changeGiven:
          sale.changeGiven !== undefined ? clampNum(sale.changeGiven, 0, 5000000, 0) : null,
        customerName: clampOptStr(sale.customerName, 120),
        customerPhone: clampOptStr(sale.customerPhone, 30),
        cashier: clampStr(sale.cashier || 'Store Owner', 100),
        notes: clampOptStr(sale.notes, 600),
        createdAt: new Date()
      })
      .onConflictDoNothing();
  } catch (error) {
    console.error('Database query failed (savePOSSaleInDb):', error);
    throw new Error('Could not record POS sale.', { cause: error });
  }
}

export async function saveStockMovementInDb(movement: StockMovement): Promise<void> {
  try {
    const id = safeId(movement.id, 'mov');
    await db
      .insert(stockMovements)
      .values({
        id,
        productId: clampStr(movement.productId || '', 128),
        productName: clampStr(movement.productName || 'Product', 200),
        category: clampStr(movement.category || 'nicsalts', 60),
        type: clampStr(movement.type || 'adjustment', 40),
        quantity: clampInt(movement.quantity, -100000, 100000, 0),
        previousStock: clampInt(movement.previousStock, 0, 1000000, 0),
        newStock: clampInt(movement.newStock, 0, 1000000, 0),
        unitCost: movement.unitCost !== undefined ? clampNum(movement.unitCost, 0, 1000000, 0) : null,
        unitPrice:
          movement.unitPrice !== undefined ? clampNum(movement.unitPrice, 0, 1000000, 0) : null,
        totalCostOrValue:
          movement.totalCostOrValue !== undefined
            ? clampNum(movement.totalCostOrValue, 0, 10000000, 0)
            : null,
        note: clampStr(movement.note || '', 500),
        reference: clampOptStr(movement.reference, 120),
        timestampLabel: clampStr(movement.timestamp || '', 40),
        dateLabel: clampStr(movement.date || '', 40),
        actor: clampStr(movement.user || 'Store Owner', 100),
        createdAt: new Date()
      })
      .onConflictDoNothing();
  } catch (error) {
    console.error('Database query failed (saveStockMovementInDb):', error);
    throw new Error('Could not record stock movement.', { cause: error });
  }
}

export async function clearDataScopeInDb(scope: string): Promise<void> {
  try {
    if (scope === 'all' || scope === 'products') {
      await db.delete(products);
    }
    if (scope === 'all' || scope === 'orders') {
      await db.delete(orders);
    }
    if (scope === 'all' || scope === 'customers') {
      await db.delete(customers);
    }
    if (scope === 'all' || scope === 'pos') {
      await db.delete(posSales);
      await db.delete(stockMovements);
    }
    if (scope === 'all' || scope === 'coupons') {
      await db.delete(coupons);
    }
    if (scope === 'all' || scope === 'reviews') {
      await db.delete(reviews);
    }
  } catch (error) {
    console.error('Database query failed (clearDataScopeInDb):', error);
    throw new Error('Could not clear requested records.', { cause: error });
  }
}

export async function syncAllStoreDataInDb(payload: {
  layoutConfig?: SiteLayoutConfig;
  products?: Product[];
  coupons?: Coupon[];
  reviews?: CustomerReview[];
  orders?: Order[];
  customers?: CustomerRecord[];
  posSales?: POSSale[];
  stockMovements?: StockMovement[];
  adminUid: string;
}): Promise<void> {
  try {
    if (payload.layoutConfig) {
      await saveStorefrontConfigInDb(payload.layoutConfig);
    }
    if (Array.isArray(payload.products)) {
      for (const p of payload.products) {
        await upsertProductInDb(p);
      }
    }
    if (Array.isArray(payload.coupons)) {
      for (const c of payload.coupons) {
        await upsertCouponInDb(c);
      }
    }
    if (Array.isArray(payload.reviews)) {
      for (const r of payload.reviews) {
        await createReviewInDb(r, payload.adminUid, true);
      }
    }
    if (Array.isArray(payload.customers)) {
      for (const cust of payload.customers) {
        await upsertCustomerInDb(cust);
      }
    }
    if (Array.isArray(payload.posSales)) {
      for (const s of payload.posSales) {
        await savePOSSaleInDb(s);
      }
    }
    if (Array.isArray(payload.stockMovements)) {
      for (const m of payload.stockMovements) {
        await saveStockMovementInDb(m);
      }
    }
    if (Array.isArray(payload.orders)) {
      for (const ord of payload.orders) {
        const orderId = safeId(ord.orderId, 'ORD');
        const now = new Date();
        await db
          .insert(orders)
          .values({
            orderId,
            customerUid: null,
            createdAtDisplay: clampStr(ord.createdAt || now.toLocaleString(), 80),
            customer: ord.customer as unknown as Record<string, unknown>,
            items: (ord.items || []).slice(0, 50) as unknown as Array<Record<string, unknown>>,
            subtotal: clampNum(ord.subtotal, 0, 5000000, 0),
            deliveryFee: clampNum(ord.deliveryFee, 0, 50000, 0),
            discount: clampNum(ord.discount, 0, 5000000, 0),
            couponCode: clampOptStr(ord.couponCode, 40),
            total: clampNum(ord.total, 0, 5000000, 0),
            paymentMethod: clampStr(ord.paymentMethod || 'cod', 30),
            trxId: clampOptStr(ord.trxId, 80),
            senderNumber: clampOptStr(ord.senderNumber, 30),
            bankSenderName: clampOptStr(ord.bankSenderName, 120),
            bankReference: clampOptStr(ord.bankReference, 120),
            paymentReceiptImage: clampOptStr(ord.paymentReceiptImage, 800000),
            status: clampStr(ord.status || 'Pending', 40),
            trackingNumber: clampOptStr(ord.trackingNumber, 80),
            courier: clampOptStr(ord.courier, 80),
            estimatedDelivery: clampStr(ord.estimatedDelivery || 'Same Day / 24h', 100),
            customerAccountId: clampOptStr(ord.customerAccountId, 128),
            pointsEarned: clampInt(ord.pointsEarned || 0, 0, 50000, 0),
            pointsRedeemed: clampInt(ord.pointsRedeemed || 0, 0, 500000, 0),
            pointsDiscount: clampNum(ord.pointsDiscount || 0, 0, 500000, 0),
            createdAt: now,
            updatedAt: now
          })
          .onConflictDoNothing();
      }
    }
  } catch (error) {
    console.error('Database query failed (syncAllStoreDataInDb):', error);
    throw new Error('Could not sync store data to cloud.', { cause: error });
  }
}
