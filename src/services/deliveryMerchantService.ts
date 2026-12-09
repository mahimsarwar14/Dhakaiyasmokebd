import { Order } from '../types';
import { openExternalUrl } from '../utils/storage';

export type DeliveryMerchantProvider = 'Pathao' | 'Steadfast' | 'RedX';

export interface MerchantDispatchConfig {
  provider: DeliveryMerchantProvider;
  apiBaseUrl?: string;
  apiToken?: string;
  apiSecret?: string;
  storeId?: string;
  merchantPortalUrl?: string;
  autoSubmitNewOrders?: boolean;
}

export interface MerchantDispatchOptions {
  openPortalOnFallback?: boolean;
}

export interface MerchantDispatchResult {
  ok: boolean;
  provider: DeliveryMerchantProvider;
  trackingCode: string;
  mode: 'api' | 'portal-fallback';
  message: string;
}

const DEFAULT_MERCHANT_PORTALS: Record<DeliveryMerchantProvider, string> = {
  Pathao: 'https://merchant.pathao.com/',
  Steadfast: 'https://steadfast.com.bd/user/login',
  RedX: 'https://redx.com.bd/merchant-login/'
};

export const buildCourierTrackingUrl = (
  courier?: string,
  trackingNumber?: string
): string | null => {
  const code = (trackingNumber || '').trim();
  if (!code) return null;

  const normalized = (courier || '').toLowerCase();
  if (normalized.includes('steadfast')) {
    return `https://steadfast.com.bd/track/${encodeURIComponent(code)}`;
  }
  if (normalized.includes('pathao')) {
    return `https://merchant.pathao.com/public-tracking?consignment_id=${encodeURIComponent(
      code
    )}`;
  }
  if (normalized.includes('redx')) {
    return `https://redx.com.bd/track-parcel/?trackingId=${encodeURIComponent(code)}`;
  }
  return null;
};

export const formatOrderItemsSummary = (order: Order): string =>
  (order.items || [])
    .map((item) => {
      const variants = [item.selectedColor, item.selectedStrength, item.selectedResistance]
        .filter(Boolean)
        .join(', ');
      return `${item.quantity}x ${item.product?.name || 'Item'}${
        variants ? ` (${variants})` : ''
      }`;
    })
    .join('; ');

/**
 * Books a parcel via Vercel serverless proxy (/api/pathao for Pathao) or
 * custom merchant API when configured, or falls back to the merchant portal
 * cleanly without blocking order fulfillment.
 */
export const dispatchOrderToMerchant = async (
  order: Order,
  config: MerchantDispatchConfig,
  options?: MerchantDispatchOptions
): Promise<MerchantDispatchResult> => {
  const shouldOpenPortal = options?.openPortalOnFallback !== false;
  const fallbackCode =
    order.trackingNumber && order.trackingNumber.trim()
      ? order.trackingNumber.trim()
      : `${config.provider.slice(0, 2).toUpperCase()}-${order.orderId}`;

  const itemSummary = formatOrderItemsSummary(order);
  const totalQuantity = Math.max(
    1,
    (order.items || []).reduce((sum, i) => sum + (Number(i.quantity) || 1), 0)
  );
  const codAmount = order.paymentMethod === 'cod' ? Number(order.total) || 0 : 0;

  let lastApiError = '';

  // 1. Pathao live booking via Vercel serverless proxy (/api/pathao)
  if (config.provider === 'Pathao') {
    try {
      const response = await fetch('/api/pathao', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: order.orderId,
          recipientName: order.customer?.fullName || 'Customer',
          recipientPhone: order.customer?.phone || '',
          recipientAddress: order.customer?.address || '',
          cityArea: order.customer?.cityArea || '',
          deliveryZone: order.customer?.deliveryZone || 'inside-dhaka',
          itemQuantity: totalQuantity,
          amountToCollect: codAmount,
          itemDescription: itemSummary || 'Vape Accessories / E-Liquid',
          specialInstruction: order.customer?.notes || ''
        })
      });

      const json = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        trackingCode?: string;
        consignmentId?: string;
        error?: string;
      };

      if (response.ok && json.ok && (json.trackingCode || json.consignmentId)) {
        const issuedCode = json.trackingCode || json.consignmentId || fallbackCode;
        return {
          ok: true,
          provider: 'Pathao',
          trackingCode: issuedCode,
          mode: 'api',
          message: `Booked live with Pathao (#${issuedCode}).`
        };
      }

      if (json.error) {
        lastApiError = json.error;
      }
    } catch {
      lastApiError = 'Could not reach /api/pathao.';
    }
  }

  // 2. Custom API booking (Steadfast, RedX, or custom endpoint)
  if (config.provider !== 'Pathao' && config.apiBaseUrl && config.apiToken) {
    try {
      const response = await fetch(config.apiBaseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.apiToken}`,
          ...(config.apiSecret ? { 'X-Merchant-Secret': config.apiSecret } : {})
        },
        body: JSON.stringify({
          provider: config.provider,
          store_id: config.storeId || undefined,
          merchant_order_id: order.orderId,
          recipient_name: order.customer?.fullName || 'Customer',
          recipient_phone: order.customer?.phone || '',
          recipient_address: order.customer?.address || '',
          recipient_area: order.customer?.cityArea || '',
          delivery_zone: order.customer?.deliveryZone || 'inside-dhaka',
          amount_to_collect: codAmount,
          item_description: itemSummary,
          note: order.customer?.notes || ''
        })
      });

      if (response.ok) {
        const json = (await response.json().catch(() => ({}))) as {
          tracking_code?: string;
          consignment_id?: string;
          trackingCode?: string;
        };
        const issuedCode =
          json.tracking_code || json.consignment_id || json.trackingCode || fallbackCode;

        return {
          ok: true,
          provider: config.provider,
          trackingCode: issuedCode,
          mode: 'api',
          message: `Booked with ${config.provider} (#${issuedCode}).`
        };
      }
    } catch {
      // Fall through to portal fallback
    }
  }

  if (shouldOpenPortal) {
    const portalUrl = config.merchantPortalUrl || DEFAULT_MERCHANT_PORTALS[config.provider];
    if (portalUrl) {
      openExternalUrl(portalUrl);
    }
  }

  return {
    ok: true,
    provider: config.provider,
    trackingCode: fallbackCode,
    mode: 'portal-fallback',
    message: lastApiError
      ? `Pathao API fallback (${lastApiError}). Assigned ${fallbackCode}.`
      : config.apiBaseUrl && config.apiToken
      ? `Queued ${config.provider} tracking code ${fallbackCode}.`
      : `Assigned ${config.provider} tracking code ${fallbackCode}. Add API URL & Token to book live via API.`
  };
};

/**
 * Plays a gentle notification chime using Web Audio API.
 */
export const playNewOrderChime = (): void => {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(990, ctx.currentTime + 0.14);

    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.29);
  } catch {
    // Audio playback may be blocked until user interaction
  }
};

/**
 * Triggers a browser notification if permission has been granted.
 */
export const showBrowserOrderNotification = (order: Order, storeName = 'Dhakaiya Smoke'): void => {
  try {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission === 'granted') {
      new Notification(`${storeName}: New Order #${order.orderId}`, {
        body: `${order.customer?.fullName || 'Customer'} • ৳${(
          Number(order.total) || 0
        ).toLocaleString()} • ${order.customer?.cityArea || 'Bangladesh'}`
      });
    }
  } catch {
    // Ignore notification errors in restricted contexts
  }
};
