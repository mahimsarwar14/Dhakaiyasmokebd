import { supabase } from '../lib/supabase';
import {
  Product,
  Order,
  Coupon,
  CustomerReview,
  POSSale,
  StockMovement,
  CustomerRecord,
  CustomerAccount
} from '../types';
import { SiteLayoutConfig } from '../config/layoutConfig';

export interface PublicBootstrapResponse {
  hasCloudData: boolean;
  layoutConfig: SiteLayoutConfig | null;
  products: Product[];
  reviews: CustomerReview[];
  coupons: Coupon[];
}

export interface AdminBundleResponse {
  hasCloudData: boolean;
  layoutConfig: SiteLayoutConfig | null;
  products: Product[];
  orders: Order[];
  coupons: Coupon[];
  reviews: CustomerReview[];
  customers: CustomerRecord[];
  customerAccounts: CustomerAccount[];
  posSales: POSSale[];
  stockMovements: StockMovement[];
}

export interface SanitizedOrderTracking {
  orderId: string;
  status: Order['status'];
  courier?: Order['courier'];
  trackingNumber?: string;
  estimatedDelivery: string;
  createdAt: string;
  total: number;
  paymentMethod: Order['paymentMethod'];
  itemCount: number;
}

// Public Storefront Reads
export const fetchPublicBootstrap = async (): Promise<PublicBootstrapResponse> => {
  const [configRes, prodRes, revRes, coupRes] = await Promise.all([
    supabase.from('storefront_config').select('data').eq('id', 'main').maybeSingle(),
    supabase.from('products').select('data'),
    supabase.from('reviews').select('data'),
    supabase.from('coupons').select('data')
  ]);

  const layoutConfig = (configRes.data?.data as SiteLayoutConfig) || null;
  const products = (prodRes.data || []).map((r) => r.data as Product);
  const reviews = (revRes.data || []).map((r) => r.data as CustomerReview);
  const coupons = (coupRes.data || []).map((r) => r.data as Coupon);

  const hasCloudData =
    !!layoutConfig || products.length > 0 || reviews.length > 0 || coupons.length > 0;

  return { hasCloudData, layoutConfig, products, reviews, coupons };
};

export const trackOrderInCloud = async (orderId: string): Promise<SanitizedOrderTracking> => {
  const { data, error } = await supabase
    .from('orders')
    .select('data')
    .eq('order_id', orderId.trim())
    .maybeSingle();

  if (error || !data?.data) {
    throw new Error('Order not found');
  }

  const order = data.data as Order;
  return {
    orderId: order.orderId,
    status: order.status,
    courier: order.courier,
    trackingNumber: order.trackingNumber,
    estimatedDelivery: order.estimatedDelivery,
    createdAt: order.createdAt,
    total: order.total,
    paymentMethod: order.paymentMethod,
    itemCount: order.items.reduce((sum, i) => sum + i.quantity, 0)
  };
};

// Customer Orders & Reviews
export const submitOrderToCloud = async (
  order: Order,
  _sourceLabel: string,
  _token: string | null
): Promise<{ order: Order; updatedAccount: CustomerAccount | null }> => {
  const { data: sessionData } = await supabase.auth.getSession();
  const userId = sessionData.session?.user?.id || order.customerAccountId || null;

  const { error } = await supabase.from('orders').upsert({
    order_id: order.orderId,
    user_id: userId,
    data: order
  });

  if (error) throw new Error(error.message);
  return { order, updatedAccount: null };
};

export const submitReviewToCloud = async (
  review: CustomerReview,
  _token: string | null
): Promise<CustomerReview> => {
  const { error } = await supabase.from('reviews').upsert({
    id: review.id,
    data: review
  });
  if (error) throw new Error(error.message);
  return review;
};

// Authenticated User Profile & Orders
export const updateUserProfileInCloud = async (
  profile: Partial<CustomerAccount>,
  _token: string
): Promise<CustomerAccount> => {
  const { data: sessionData } = await supabase.auth.getSession();
  const uid = profile.id || sessionData.session?.user?.id;
  if (!uid) throw new Error('Not signed in');

  const { error } = await supabase.from('customer_accounts').upsert({
    id: uid,
    data: profile,
    updated_at: new Date().toISOString()
  });

  if (error) throw new Error(error.message);
  return profile as CustomerAccount;
};

export const fetchMyOrdersFromCloud = async (_token: string): Promise<{ orders: Order[] }> => {
  const { data: sessionData } = await supabase.auth.getSession();
  const uid = sessionData.session?.user?.id;
  if (!uid) return { orders: [] };

  const { data, error } = await supabase
    .from('orders')
    .select('data')
    .eq('user_id', uid);

  if (error) throw new Error(error.message);
  return { orders: (data || []).map((r) => r.data as Order) };
};

// Owner Admin Operations
export const fetchAdminBundleFromCloud = async (_token: string): Promise<AdminBundleResponse> => {
  const [
    configRes,
    prodRes,
    ordRes,
    coupRes,
    revRes,
    custRes,
    accRes,
    posRes,
    movRes
  ] = await Promise.all([
    supabase.from('storefront_config').select('data').eq('id', 'main').maybeSingle(),
    supabase.from('products').select('data'),
    supabase.from('orders').select('data'),
    supabase.from('coupons').select('data'),
    supabase.from('reviews').select('data'),
    supabase.from('customers').select('data'),
    supabase.from('customer_accounts').select('data'),
    supabase.from('pos_sales').select('data'),
    supabase.from('stock_movements').select('data')
  ]);

  const layoutConfig = (configRes.data?.data as SiteLayoutConfig) || null;
  const products = (prodRes.data || []).map((r) => r.data as Product);
  const orders = (ordRes.data || []).map((r) => r.data as Order);
  const coupons = (coupRes.data || []).map((r) => r.data as Coupon);
  const reviews = (revRes.data || []).map((r) => r.data as CustomerReview);
  const customers = (custRes.data || []).map((r) => r.data as CustomerRecord);
  const customerAccounts = (accRes.data || []).map((r) => r.data as CustomerAccount);
  const posSales = (posRes.data || []).map((r) => r.data as POSSale);
  const stockMovements = (movRes.data || []).map((r) => r.data as StockMovement);

  const hasCloudData =
    !!layoutConfig ||
    products.length > 0 ||
    orders.length > 0 ||
    coupons.length > 0 ||
    reviews.length > 0;

  return {
    hasCloudData,
    layoutConfig,
    products,
    orders,
    coupons,
    reviews,
    customers,
    customerAccounts,
    posSales,
    stockMovements
  };
};

export const saveStorefrontConfigCloud = async (
  config: SiteLayoutConfig,
  _token: string
): Promise<{ ok: boolean }> => {
  const { error } = await supabase.from('storefront_config').upsert({
    id: 'main',
    data: config,
    updated_at: new Date().toISOString()
  });
  if (error) throw new Error(error.message);
  return { ok: true };
};

export const saveProductCloud = async (
  product: Product,
  _token: string
): Promise<{ ok: boolean }> => {
  const { error } = await supabase.from('products').upsert({
    id: product.id,
    data: product,
    updated_at: new Date().toISOString()
  });
  if (error) throw new Error(error.message);
  return { ok: true };
};

export const deleteProductCloud = async (
  productId: string,
  _token: string
): Promise<{ ok: boolean }> => {
  const { error } = await supabase.from('products').delete().eq('id', productId);
  if (error) throw new Error(error.message);
  return { ok: true };
};

export const updateOrderStatusCloud = async (
  orderId: string,
  status: Order['status'],
  courier: Order['courier'] | undefined,
  trackingNumber: string | undefined,
  _token: string
): Promise<{ ok: boolean }> => {
  const { data } = await supabase
    .from('orders')
    .select('data')
    .eq('order_id', orderId)
    .maybeSingle();

  if (!data?.data) return { ok: false };
  const existing = data.data as Order;
  const updated: Order = {
    ...existing,
    status,
    courier: courier || existing.courier,
    trackingNumber: trackingNumber !== undefined ? trackingNumber : existing.trackingNumber
  };

  const { error } = await supabase
    .from('orders')
    .update({ data: updated })
    .eq('order_id', orderId);

  if (error) throw new Error(error.message);
  return { ok: true };
};

export const saveCouponCloud = async (
  coupon: Coupon,
  _token: string
): Promise<{ ok: boolean }> => {
  const { error } = await supabase.from('coupons').upsert({
    id: coupon.id,
    data: coupon,
    updated_at: new Date().toISOString()
  });
  if (error) throw new Error(error.message);
  return { ok: true };
};

export const deleteCouponCloud = async (
  couponId: string,
  _token: string
): Promise<{ ok: boolean }> => {
  const { error } = await supabase.from('coupons').delete().eq('id', couponId);
  if (error) throw new Error(error.message);
  return { ok: true };
};

export const toggleReviewVerifiedCloud = async (
  reviewId: string,
  verifiedBuyer: boolean,
  _token: string
): Promise<{ ok: boolean }> => {
  const { data } = await supabase
    .from('reviews')
    .select('data')
    .eq('id', reviewId)
    .maybeSingle();

  if (!data?.data) return { ok: false };
  const updated = { ...(data.data as CustomerReview), verifiedBuyer };

  const { error } = await supabase
    .from('reviews')
    .update({ data: updated })
    .eq('id', reviewId);

  if (error) throw new Error(error.message);
  return { ok: true };
};

export const deleteReviewCloud = async (
  reviewId: string,
  _token: string
): Promise<{ ok: boolean }> => {
  const { error } = await supabase.from('reviews').delete().eq('id', reviewId);
  if (error) throw new Error(error.message);
  return { ok: true };
};

export const saveCustomerRecordCloud = async (
  record: CustomerRecord,
  _token: string
): Promise<{ ok: boolean }> => {
  const { error } = await supabase.from('customers').upsert({
    id: record.id,
    data: record,
    updated_at: new Date().toISOString()
  });
  if (error) throw new Error(error.message);
  return { ok: true };
};

export const deleteCustomerRecordCloud = async (
  customerId: string,
  _token: string
): Promise<{ ok: boolean }> => {
  const { error } = await supabase.from('customers').delete().eq('id', customerId);
  if (error) throw new Error(error.message);
  return { ok: true };
};

export const savePOSSaleCloud = async (
  sale: POSSale,
  _token: string
): Promise<{ ok: boolean }> => {
  const { error } = await supabase.from('pos_sales').upsert({
    id: sale.id,
    data: sale
  });
  if (error) throw new Error(error.message);
  return { ok: true };
};

export const saveStockMovementCloud = async (
  movement: StockMovement,
  _token: string
): Promise<{ ok: boolean }> => {
  const { error } = await supabase.from('stock_movements').upsert({
    id: movement.id,
    data: movement
  });
  if (error) throw new Error(error.message);
  return { ok: true };
};

export const clearDataScopeCloud = async (
  scope: string,
  _token: string
): Promise<{ ok: boolean }> => {
  const clearTable = async (table: string, col = 'id') => {
    await supabase.from(table).delete().neq(col, '__never_match__');
  };

  if (scope === 'all' || scope === 'products') await clearTable('products');
  if (scope === 'all' || scope === 'orders') await clearTable('orders', 'order_id');
  if (scope === 'all' || scope === 'customers') {
    await clearTable('customers');
    await clearTable('customer_accounts');
  }
  if (scope === 'all' || scope === 'pos') {
    await clearTable('pos_sales');
    await clearTable('stock_movements');
  }
  if (scope === 'all' || scope === 'coupons') await clearTable('coupons');
  if (scope === 'all' || scope === 'reviews') await clearTable('reviews');

  return { ok: true };
};

export const syncAllStoreDataCloud = async (
  payload: {
    layoutConfig: SiteLayoutConfig;
    products: Product[];
    coupons: Coupon[];
    reviews: CustomerReview[];
    orders: Order[];
    customers: CustomerRecord[];
    posSales: POSSale[];
    stockMovements: StockMovement[];
  },
  _token: string
): Promise<{ ok: boolean }> => {
  const now = new Date().toISOString();

  await supabase.from('storefront_config').upsert({
    id: 'main',
    data: payload.layoutConfig,
    updated_at: now
  });

  if (payload.products.length > 0) {
    await supabase.from('products').upsert(
      payload.products.map((p) => ({ id: p.id, data: p, updated_at: now }))
    );
  }
  if (payload.coupons.length > 0) {
    await supabase.from('coupons').upsert(
      payload.coupons.map((c) => ({ id: c.id, data: c, updated_at: now }))
    );
  }
  if (payload.reviews.length > 0) {
    await supabase.from('reviews').upsert(
      payload.reviews.map((r) => ({ id: r.id, data: r }))
    );
  }
  if (payload.orders.length > 0) {
    await supabase.from('orders').upsert(
      payload.orders.map((o) => ({
        order_id: o.orderId,
        user_id: o.customerAccountId || null,
        data: o
      }))
    );
  }
  if (payload.customers.length > 0) {
    await supabase.from('customers').upsert(
      payload.customers.map((c) => ({ id: c.id, data: c, updated_at: now }))
    );
  }
  if (payload.posSales.length > 0) {
    await supabase.from('pos_sales').upsert(
      payload.posSales.map((s) => ({ id: s.id, data: s }))
    );
  }
  if (payload.stockMovements.length > 0) {
    await supabase.from('stock_movements').upsert(
      payload.stockMovements.map((m) => ({ id: m.id, data: m }))
    );
  }

  return { ok: true };
};
