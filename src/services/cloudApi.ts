import { supabase } from '../lib/supabase';
import {
  Product,
  Order,
  Coupon,
  CustomerReview,
  POSSale,
  StockMovement,
  CustomerRecord,
  CustomerAccount,
  CartItem
} from '../types';
import { SiteLayoutConfig } from '../config/layoutConfig';
import { uploadProductImage } from '../utils/imageUpload';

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

const PUBLIC_CACHE_KEY = 'ds_public_bootstrap_v1';

const normalizeProduct = (raw: Product): Product => {
  const cleanColorOptions = Array.isArray(raw.colorOptions)
    ? Array.from(new Set(raw.colorOptions.map((c) => String(c).trim()).filter(Boolean)))
    : undefined;

  const cleanColorImages: Record<string, string> = {};
  if (raw.colorImages && typeof raw.colorImages === 'object') {
    for (const [color, url] of Object.entries(raw.colorImages)) {
      const key = color.trim();
      const val = typeof url === 'string' ? url.trim() : '';
      if (key && val && (!cleanColorOptions || cleanColorOptions.includes(key))) {
        cleanColorImages[key] = val;
      }
    }
  }

  const cleanColorStock: Record<string, number> = {};
  if (raw.colorStock && typeof raw.colorStock === 'object') {
    for (const [color, qty] of Object.entries(raw.colorStock)) {
      const key = color.trim();
      const parsedQty = Number(qty);
      if (
        key &&
        !Number.isNaN(parsedQty) &&
        (!cleanColorOptions || cleanColorOptions.includes(key))
      ) {
        cleanColorStock[key] = Math.max(0, Math.floor(parsedQty));
      }
    }
  }

  const colorStockVals = Object.values(cleanColorStock);
  const resolvedStockCount =
    raw.category === 'device' && colorStockVals.length > 0
      ? colorStockVals.reduce((sum, n) => sum + n, 0)
      : Math.max(0, Math.floor(Number(raw.stockCount) || 0));

  return {
    ...raw,
    colorOptions: cleanColorOptions && cleanColorOptions.length > 0 ? cleanColorOptions : undefined,
    colorImages:
      Object.keys(cleanColorImages).length > 0 ? cleanColorImages : undefined,
    colorStock: Object.keys(cleanColorStock).length > 0 ? cleanColorStock : undefined,
    stockCount: resolvedStockCount,
    inStock: Boolean(raw.inStock) && resolvedStockCount > 0
  };
};

const normalizeOrderItem = (item: CartItem): CartItem => ({
  ...item,
  quantity: Math.max(1, Math.floor(Number(item.quantity) || 1)),
  selectedColor: item.selectedColor ? String(item.selectedColor).trim() : undefined,
  selectedStrength: item.selectedStrength,
  selectedResistance: item.selectedResistance
});

const normalizeOrder = (raw: Order): Order => ({
  ...raw,
  items: Array.isArray(raw.items) ? raw.items.map(normalizeOrderItem) : []
});

const migrateProductImagesToStorage = async (product: Product): Promise<Product> => {
  let image = product.image;
  if (typeof image === 'string' && image.startsWith('data:image/')) {
    image = await uploadProductImage(image, `products/${product.id}`);
  }

  const colorImages = product.colorImages ? { ...product.colorImages } : undefined;
  if (colorImages) {
    for (const [color, val] of Object.entries(colorImages)) {
      if (typeof val === 'string' && val.startsWith('data:image/')) {
        colorImages[color] = await uploadProductImage(val, `products/${product.id}`);
      }
    }
  }

  return {
    ...product,
    image,
    ...(colorImages ? { colorImages } : {})
  };
};

export const readCachedPublicBootstrap = (): PublicBootstrapResponse | null => {
  try {
    const raw = sessionStorage.getItem(PUBLIC_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PublicBootstrapResponse;
    return parsed && parsed.hasCloudData ? parsed : null;
  } catch {
    return null;
  }
};

// Public Storefront Reads
export const fetchPublicBootstrap = async (): Promise<PublicBootstrapResponse> => {
  const [configRes, prodRes, revRes, coupRes] = await Promise.all([
    supabase.from('storefront_config').select('data').eq('id', 'main').maybeSingle(),
    supabase.from('products').select('data'),
    supabase.from('reviews').select('data'),
    supabase.from('coupons').select('data')
  ]);

  const layoutConfig = (configRes.data?.data as SiteLayoutConfig) || null;
  const products = (prodRes.data || [])
    .filter((r) => r?.data)
    .map((r) => normalizeProduct(r.data as Product));
  const reviews = (revRes.data || []).filter((r) => r?.data).map((r) => r.data as CustomerReview);
  const coupons = (coupRes.data || []).filter((r) => r?.data).map((r) => r.data as Coupon);

  const hasCloudData =
    !!layoutConfig || products.length > 0 || reviews.length > 0 || coupons.length > 0;

  const result: PublicBootstrapResponse = {
    hasCloudData,
    layoutConfig,
    products,
    reviews,
    coupons
  };

  try {
    sessionStorage.setItem(PUBLIC_CACHE_KEY, JSON.stringify(result));
  } catch {
    // Ignore storage quota errors if legacy base64 images are still large
  }

  return result;
};

export const trackOrderInCloud = async (orderId: string): Promise<SanitizedOrderTracking> => {
  const { data, error } = await supabase.rpc('get_order_tracking', {
    p_order_id: orderId.trim()
  });

  if (error || !data) {
    throw new Error('Order not found');
  }

  const tracked = data as Partial<SanitizedOrderTracking>;
  if (!tracked.orderId) {
    throw new Error('Order not found');
  }

  return {
    orderId: tracked.orderId,
    status: (tracked.status || 'Pending') as Order['status'],
    courier: tracked.courier,
    trackingNumber: tracked.trackingNumber,
    estimatedDelivery: tracked.estimatedDelivery || '',
    createdAt: tracked.createdAt || '',
    total: Number(tracked.total) || 0,
    paymentMethod: (tracked.paymentMethod || 'cod') as Order['paymentMethod'],
    itemCount: Number(tracked.itemCount) || 0
  };
};

// Customer Orders & Reviews
export const submitOrderToCloud = async (
  order: Order,
  sourceLabel: string,
  _token: string | null
): Promise<{ order: Order; updatedAccount: CustomerAccount | null }> => {
  const { data: sessionData } = await supabase.auth.getSession();
  const userId = sessionData.session?.user?.id || order.customerAccountId || '';
  const normalizedOrder = normalizeOrder(order);

  const { error: rpcError } = await supabase.rpc('place_online_order', {
    p_order_id: normalizedOrder.orderId,
    p_user_id: userId,
    p_order_data: normalizedOrder,
    p_source_label: sourceLabel || 'Online Web Store'
  });

  if (rpcError) {
    const { error: insertError } = await supabase.from('orders').insert({
      order_id: normalizedOrder.orderId,
      user_id: userId || null,
      data: normalizedOrder
    });
    if (insertError) throw new Error(insertError.message);
  }

  try {
    sessionStorage.removeItem(PUBLIC_CACHE_KEY);
  } catch {}

  return { order: normalizedOrder, updatedAccount: null };
};
  if (error) throw new Error(error.message);
  return { order: normalizedOrder, updatedAccount: null };
};

export const submitReviewToCloud = async (
  review: CustomerReview,
  _token: string | null
): Promise<CustomerReview> => {
  const { error } = await supabase.from('reviews').insert({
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
  return {
    orders: (data || [])
      .filter((r) => r?.data)
      .map((r) => normalizeOrder(r.data as Order))
  };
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
  const products = (prodRes.data || [])
    .filter((r) => r?.data)
    .map((r) => normalizeProduct(r.data as Product));
  const orders = (ordRes.data || [])
    .filter((r) => r?.data)
    .map((r) => normalizeOrder(r.data as Order));
  const coupons = (coupRes.data || []).filter((r) => r?.data).map((r) => r.data as Coupon);
  const reviews = (revRes.data || []).filter((r) => r?.data).map((r) => r.data as CustomerReview);
  const customers = (custRes.data || []).filter((r) => r?.data).map((r) => r.data as CustomerRecord);
  const customerAccounts = (accRes.data || [])
    .filter((r) => r?.data)
    .map((r) => r.data as CustomerAccount);
  const posSales = (posRes.data || []).filter((r) => r?.data).map((r) => r.data as POSSale);
  const stockMovements = (movRes.data || [])
    .filter((r) => r?.data)
    .map((r) => r.data as StockMovement);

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
  try {
    sessionStorage.removeItem(PUBLIC_CACHE_KEY);
  } catch {}
  return { ok: true };
};

export const saveProductCloud = async (
  product: Product,
  _token: string
): Promise<{ ok: boolean }> => {
  const withHostedImages = await migrateProductImagesToStorage(product);
  const normalized = normalizeProduct(withHostedImages);
  const { error } = await supabase.from('products').upsert({
    id: normalized.id,
    data: normalized,
    updated_at: new Date().toISOString()
  });
  if (error) throw new Error(error.message);
  try {
    sessionStorage.removeItem(PUBLIC_CACHE_KEY);
  } catch {}
  return { ok: true };
};

export const deleteProductCloud = async (
  productId: string,
  _token: string
): Promise<{ ok: boolean }> => {
  const { error } = await supabase.from('products').delete().eq('id', productId);
  if (error) throw new Error(error.message);
  try {
    sessionStorage.removeItem(PUBLIC_CACHE_KEY);
  } catch {}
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
  const existing = normalizeOrder(data.data as Order);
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
  try {
    sessionStorage.removeItem(PUBLIC_CACHE_KEY);
  } catch {}
  return { ok: true };
};

export const deleteCouponCloud = async (
  couponId: string,
  _token: string
): Promise<{ ok: boolean }> => {
  const { error } = await supabase.from('coupons').delete().eq('id', couponId);
  if (error) throw new Error(error.message);
  try {
    sessionStorage.removeItem(PUBLIC_CACHE_KEY);
  } catch {}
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
  try {
    sessionStorage.removeItem(PUBLIC_CACHE_KEY);
  } catch {}
  return { ok: true };
};

export const deleteReviewCloud = async (
  reviewId: string,
  _token: string
): Promise<{ ok: boolean }> => {
  const { error } = await supabase.from('reviews').delete().eq('id', reviewId);
  if (error) throw new Error(error.message);
  try {
    sessionStorage.removeItem(PUBLIC_CACHE_KEY);
  } catch {}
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
    const { error } = await supabase.from(table).delete().neq(col, '__never_match__');
    if (error) throw new Error(error.message);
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

  try {
    sessionStorage.removeItem(PUBLIC_CACHE_KEY);
  } catch {}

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

  const { error: configError } = await supabase.from('storefront_config').upsert({
    id: 'main',
    data: payload.layoutConfig,
    updated_at: now
  });
  if (configError) throw new Error(configError.message);

  if (payload.products.length > 0) {
    const migratedProducts = await Promise.all(
      payload.products.map(async (p) => normalizeProduct(await migrateProductImagesToStorage(p)))
    );
    const { error } = await supabase.from('products').upsert(
      migratedProducts.map((clean) => ({
        id: clean.id,
        data: clean,
        updated_at: now
      }))
    );
    if (error) throw new Error(error.message);
  }
  if (payload.coupons.length > 0) {
    const { error } = await supabase.from('coupons').upsert(
      payload.coupons.map((c) => ({ id: c.id, data: c, updated_at: now }))
    );
    if (error) throw new Error(error.message);
  }
  if (payload.reviews.length > 0) {
    const { error } = await supabase.from('reviews').upsert(
      payload.reviews.map((r) => ({ id: r.id, data: r }))
    );
    if (error) throw new Error(error.message);
  }
  if (payload.orders.length > 0) {
    const { error } = await supabase.from('orders').upsert(
      payload.orders.map((o) => {
        const clean = normalizeOrder(o);
        return {
          order_id: clean.orderId,
          user_id: clean.customerAccountId || null,
          data: clean
        };
      })
    );
    if (error) throw new Error(error.message);
  }
  if (payload.customers.length > 0) {
    const { error } = await supabase.from('customers').upsert(
      payload.customers.map((c) => ({ id: c.id, data: c, updated_at: now }))
    );
    if (error) throw new Error(error.message);
  }
  if (payload.posSales.length > 0) {
    const { error } = await supabase.from('pos_sales').upsert(
      payload.posSales.map((s) => ({ id: s.id, data: s }))
    );
    if (error) throw new Error(error.message);
  }
  if (payload.stockMovements.length > 0) {
    const { error } = await supabase.from('stock_movements').upsert(
      payload.stockMovements.map((m) => ({ id: m.id, data: m }))
    );
    if (error) throw new Error(error.message);
  }

  try {
    sessionStorage.removeItem(PUBLIC_CACHE_KEY);
  } catch {}

  return { ok: true };
};
export const submitOrderToCloud = async (
  order: Order,
  sourceLabel: string,
  _token: string | null
): Promise<{ order: Order; updatedAccount: CustomerAccount | null }> => {
  const { data: sessionData } = await supabase.auth.getSession();
  const userId = sessionData.session?.user?.id || order.customerAccountId || '';
  const normalizedOrder = normalizeOrder(order);

  const { error: rpcError } = await supabase.rpc('place_online_order', {
    p_order_id: normalizedOrder.orderId,
    p_user_id: userId,
    p_order_data: normalizedOrder,
    p_source_label: sourceLabel || 'Online Web Store'
  });

  if (rpcError) {
    const { error: insertError } = await supabase.from('orders').insert({
      order_id: normalizedOrder.orderId,
      user_id: userId || null,
      data: normalizedOrder
    });
    if (insertError) throw new Error(insertError.message);
  }

  try {
    sessionStorage.removeItem(PUBLIC_CACHE_KEY);
  } catch {}

  return { order: normalizedOrder, updatedAccount: null };
};
