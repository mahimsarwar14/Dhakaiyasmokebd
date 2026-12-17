import React, { useState } from 'react';
import {
  Truck,
  Send,
  Copy,
  Check,
  ExternalLink,
  KeyRound,
  PackageCheck
} from 'lucide-react';
import { Order } from '../../types';
import {
  DeliveryMerchantProvider,
  MerchantDispatchConfig,
  dispatchOrderToMerchant,
  formatOrderItemsSummary,
  buildCourierTrackingUrl
} from '../../services/deliveryMerchantService';
import { safeCopyText, openExternalUrl } from '../../utils/storage';

interface DeliveryMerchantPanelProps {
  orders: Order[];
  onAssignCourierTracking: (
    orderId: string,
    courier: Order['courier'],
    trackingNumber: string,
    nextStatus?: Order['status']
  ) => void;
}

const STORAGE_KEY = 'dhakaiya_smoke_merchant_config';

export const loadMerchantConfig = (): MerchantDispatchConfig => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return {
        provider: 'Pathao',
        autoSubmitNewOrders: true,
        ...(JSON.parse(raw) as Partial<MerchantDispatchConfig>)
      };
    }
  } catch {
    // Ignore storage errors
  }
  return { provider: 'Pathao', autoSubmitNewOrders: true };
};

export const DeliveryMerchantPanel: React.FC<DeliveryMerchantPanelProps> = ({
  orders,
  onAssignCourierTracking
}) => {
  const [config, setConfig] = useState<MerchantDispatchConfig>(loadMerchantConfig);
  const [selectedOrderId, setSelectedOrderId] = useState<string>(orders[0]?.orderId || '');
  const [customTrackingCode, setCustomTrackingCode] = useState<string>('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isDispatching, setIsDispatching] = useState(false);
  const [copiedPayload, setCopiedPayload] = useState(false);

  const activeOrder =
    orders.find((o) => o.orderId === selectedOrderId) || orders[0] || null;

  const updateConfig = (patch: Partial<MerchantDispatchConfig>) => {
    setConfig((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const mapProviderToCourier = (provider: DeliveryMerchantProvider): Order['courier'] => {
    if (provider === 'Steadfast') return 'Steadfast Courier';
    if (provider === 'RedX') return 'RedX';
    return 'Pathao Express';
  };

  const buildMerchantBrief = (order: Order, provider: DeliveryMerchantProvider) => {
    const codAmount = order.paymentMethod === 'cod' ? Number(order.total) || 0 : 0;
    return [
      `Merchant: ${provider}`,
      `Order ID: #${order.orderId}`,
      `Recipient: ${order.customer?.fullName || 'Customer'}`,
      `Phone: ${order.customer?.phone || ''}`,
      `Area: ${order.customer?.cityArea || ''} (${order.customer?.deliveryZone || ''})`,
      `Address: ${order.customer?.address || ''}`,
      `Items: ${formatOrderItemsSummary(order)}`,
      `COD Amount: ৳${codAmount}`
    ].join('\n');
  };

  const handleCopyBrief = async () => {
    if (!activeOrder) return;
    await safeCopyText(buildMerchantBrief(activeOrder, config.provider));
    setCopiedPayload(true);
    window.setTimeout(() => setCopiedPayload(false), 1800);
  };

  const handleSendToMerchant = async () => {
    if (!activeOrder || isDispatching) return;
    setIsDispatching(true);
    setStatusMessage(null);

    try {
      const seedOrder: Order = customTrackingCode.trim()
        ? { ...activeOrder, trackingNumber: customTrackingCode.trim() }
        : activeOrder;

      const result = await dispatchOrderToMerchant(seedOrder, config, {
        openPortalOnFallback: true
      });
      const isLiveBooked = result.mode === 'api';
      onAssignCourierTracking(
        activeOrder.orderId,
        mapProviderToCourier(config.provider),
        result.trackingCode,
        isLiveBooked ? 'Out for Delivery' : undefined
      );
      setCustomTrackingCode('');
      setStatusMessage(
        isLiveBooked
          ? result.message
          : `Fallback only (not live-booked): ${result.message}`
      );
    } finally {
      setIsDispatching(false);
    }
  };

  const trackingUrl = activeOrder
    ? buildCourierTrackingUrl(activeOrder.courier, activeOrder.trackingNumber)
    : null;

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-neutral-800">
        <div className="flex items-center gap-2">
          <Truck className="w-5 h-5 text-amber-400" />
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white">
              Direct Delivery Merchant Connect
            </h3>
            <p className="text-[11px] text-neutral-400">
              Automatically push new delivery orders to Pathao, Steadfast, or RedX and sync
              tracking codes
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-neutral-950 border border-neutral-800 hover:border-amber-500/40 text-xs font-bold text-neutral-200 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(config.autoSubmitNewOrders)}
              onChange={(e) => updateConfig({ autoSubmitNewOrders: e.target.checked })}
              className="rounded border-neutral-700 bg-neutral-900 text-amber-500"
            />
            <span>Auto-Add on New Order</span>
          </label>
          <span className="px-2.5 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold">
            Active: {config.provider}
          </span>
        </div>
      </div>

      {/* Merchant & Credentials Setup */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
        <div>
          <label className="block text-[11px] text-neutral-400 mb-1">Delivery Merchant</label>
          <select
            value={config.provider}
            onChange={(e) =>
              updateConfig({ provider: e.target.value as DeliveryMerchantProvider })
            }
            className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white font-bold focus:outline-none focus:border-amber-500"
          >
            <option value="Pathao">Pathao Courier</option>
            <option value="Steadfast">Steadfast Courier</option>
            <option value="RedX">RedX</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] text-neutral-400 mb-1 flex items-center gap-1">
            <KeyRound className="w-3 h-3 text-amber-400" /> Merchant API URL (Optional)
          </label>
          <input
            type="url"
            value={config.apiBaseUrl || ''}
            onChange={(e) => updateConfig({ apiBaseUrl: e.target.value })}
            placeholder="https://your-webhook-or-merchant-api"
            className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
          />
        </div>

        <div>
          <label className="block text-[11px] text-neutral-400 mb-1">API Token / Key (Optional)</label>
          <input
            type="password"
            value={config.apiToken || ''}
            onChange={(e) => updateConfig({ apiToken: e.target.value })}
            placeholder="Bearer token"
            className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-amber-500"
          />
        </div>

        <div>
          <label className="block text-[11px] text-neutral-400 mb-1">Store / Hub ID (Optional)</label>
          <input
            type="text"
            value={config.storeId || ''}
            onChange={(e) => updateConfig({ storeId: e.target.value })}
            placeholder="e.g. DHAKA-HUB-01"
            className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* Order Selection & Dispatch */}
      {activeOrder ? (
        <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 space-y-3 text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-neutral-400 mb-1">Select Order</label>
              <select
                value={activeOrder.orderId}
                onChange={(e) => setSelectedOrderId(e.target.value)}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-amber-500"
              >
                {orders.map((ord) => (
                  <option key={ord.orderId} value={ord.orderId}>
                    #{ord.orderId} — {ord.customer?.fullName || 'Customer'} (৳
                    {(Number(ord.total) || 0).toLocaleString()}) • {ord.status}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-neutral-400 mb-1">
                Courier Tracking / Consignment Code (Auto-generated if left blank)
              </label>
              <input
                type="text"
                value={customTrackingCode}
                onChange={(e) => setCustomTrackingCode(e.target.value)}
                placeholder={activeOrder.trackingNumber || 'e.g. SF-8849201'}
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-emerald-300 font-mono focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-neutral-800/80">
            <div className="text-[11px] text-neutral-400">
              Current Tracking:{' '}
              <strong className="text-emerald-400 font-mono">
                {activeOrder.trackingNumber || 'Not assigned yet'}
              </strong>{' '}
              ({activeOrder.courier || 'Unassigned'})
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void handleCopyBrief()}
                className="px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                {copiedPayload ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied Parcel Info</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-amber-400" />
                    <span>Copy Parcel Info</span>
                  </>
                )}
              </button>

              {trackingUrl && (
                <button
                  type="button"
                  onClick={() => openExternalUrl(trackingUrl)}
                  className="px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-cyan-500/30 text-cyan-300 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Live Tracking</span>
                </button>
              )}

              <button
                type="button"
                disabled={isDispatching}
                onClick={() => void handleSendToMerchant()}
                className="px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {isDispatching ? 'Sending...' : `Send to ${config.provider}`}
                </span>
              </button>
            </div>
          </div>

          {statusMessage && (
            <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[11px] flex items-center gap-2">
              <PackageCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}
        </div>
      ) : (
        <p className="text-xs text-neutral-400">No orders available to dispatch yet.</p>
      )}
    </div>
  );
};
