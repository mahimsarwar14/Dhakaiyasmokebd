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

async function apiFetch<T>(
  url: string,
  options: {
    method?: string;
    body?: unknown;
    token?: string | null;
  } = {}
): Promise<T> {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const res = await fetch(url, {
    method: options.method || 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined
  });

  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const errBody = (await res.json()) as { error?: string };
      if (errBody?.error) msg = errBody.error;
    } catch {
      // Ignore JSON parse errors
    }
    throw new Error(msg);
  }

  return (await res.json()) as T;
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
export const fetchPublicBootstrap = (): Promise<PublicBootstrapResponse> =>
  apiFetch<PublicBootstrapResponse>('/api/storefront/bootstrap');

export const trackOrderInCloud = (orderId: string): Promise<SanitizedOrderTracking> =>
  apiFetch<SanitizedOrderTracking>(`/api/orders/track/${encodeURIComponent(orderId.trim())}`);

// Customer Orders & Reviews
export const submitOrderToCloud = (
  order: Order,
  sourceLabel: string,
  token: string | null
): Promise<{ order: Order; updatedAccount: CustomerAccount | null }> =>
  apiFetch('/api/orders', {
    method: 'POST',
    body: { order, sourceLabel },
    token
  });

export const submitReviewToCloud = (
  review: CustomerReview,
  token: string | null
): Promise<CustomerReview> =>
  apiFetch('/api/reviews', {
    method: 'POST',
    body: review,
    token
  });

// Authenticated User Profile & Orders
export const updateUserProfileInCloud = (
  profile: Partial<CustomerAccount>,
  token: string
): Promise<CustomerAccount> =>
  apiFetch('/api/user/profile', {
    method: 'PUT',
    body: profile,
    token
  });

export const fetchMyOrdersFromCloud = (token: string): Promise<{ orders: Order[] }> =>
  apiFetch('/api/orders/mine', { token });

// Owner Admin Operations
export const fetchAdminBundleFromCloud = (token: string): Promise<AdminBundleResponse> =>
  apiFetch('/api/admin/data', { token });

export const saveStorefrontConfigCloud = (
  config: SiteLayoutConfig,
  token: string
): Promise<{ ok: boolean }> =>
  apiFetch('/api/admin/storefront', { method: 'PUT', body: config, token });

export const saveProductCloud = (
  product: Product,
  token: string
): Promise<{ ok: boolean }> =>
  apiFetch(`/api/admin/products/${encodeURIComponent(product.id)}`, {
    method: 'PUT',
    body: product,
    token
  });

export const deleteProductCloud = (
  productId: string,
  token: string
): Promise<{ ok: boolean }> =>
  apiFetch(`/api/admin/products/${encodeURIComponent(productId)}`, {
    method: 'DELETE',
    token
  });

export const updateOrderStatusCloud = (
  orderId: string,
  status: Order['status'],
  courier: Order['courier'] | undefined,
  trackingNumber: string | undefined,
  token: string
): Promise<{ ok: boolean }> =>
  apiFetch(`/api/admin/orders/${encodeURIComponent(orderId)}/status`, {
    method: 'PATCH',
    body: { status, courier, trackingNumber },
    token
  });

export const saveCouponCloud = (
  coupon: Coupon,
  token: string
): Promise<{ ok: boolean }> =>
  apiFetch(`/api/admin/coupons/${encodeURIComponent(coupon.id)}`, {
    method: 'PUT',
    body: coupon,
    token
  });

export const deleteCouponCloud = (
  couponId: string,
  token: string
): Promise<{ ok: boolean }> =>
  apiFetch(`/api/admin/coupons/${encodeURIComponent(couponId)}`, {
    method: 'DELETE',
    token
  });

export const toggleReviewVerifiedCloud = (
  reviewId: string,
  verifiedBuyer: boolean,
  token: string
): Promise<{ ok: boolean }> =>
  apiFetch(`/api/admin/reviews/${encodeURIComponent(reviewId)}/verified`, {
    method: 'PATCH',
    body: { verifiedBuyer },
    token
  });

export const deleteReviewCloud = (
  reviewId: string,
  token: string
): Promise<{ ok: boolean }> =>
  apiFetch(`/api/admin/reviews/${encodeURIComponent(reviewId)}`, {
    method: 'DELETE',
    token
  });

export const saveCustomerRecordCloud = (
  record: CustomerRecord,
  token: string
): Promise<{ ok: boolean }> =>
  apiFetch(`/api/admin/customers/${encodeURIComponent(record.id)}`, {
    method: 'PUT',
    body: record,
    token
  });

export const deleteCustomerRecordCloud = (
  customerId: string,
  token: string
): Promise<{ ok: boolean }> =>
  apiFetch(`/api/admin/customers/${encodeURIComponent(customerId)}`, {
    method: 'DELETE',
    token
  });

export const savePOSSaleCloud = (
  sale: POSSale,
  token: string
): Promise<{ ok: boolean }> =>
  apiFetch('/api/admin/pos-sales', { method: 'POST', body: sale, token });

export const saveStockMovementCloud = (
  movement: StockMovement,
  token: string
): Promise<{ ok: boolean }> =>
  apiFetch('/api/admin/stock-movements', { method: 'POST', body: movement, token });

export const clearDataScopeCloud = (
  scope: string,
  token: string
): Promise<{ ok: boolean }> =>
  apiFetch('/api/admin/clear', { method: 'POST', body: { scope }, token });

export const syncAllStoreDataCloud = (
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
  token: string
): Promise<{ ok: boolean }> =>
  apiFetch('/api/admin/sync-all', { method: 'POST', body: payload, token });
