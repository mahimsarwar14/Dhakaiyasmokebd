import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Search,
  RotateCcw,
  PhoneCall,
  AlertCircle,
  Package,
  Copy,
  Check,
  ExternalLink,
  Truck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Order } from '../types';
import { safeReadJSONArray, safeCopyText, openExternalUrl } from '../utils/storage';
import { trackOrderInCloud } from '../services/cloudApi';
import { buildCourierTrackingUrl } from '../services/deliveryMerchantService';

interface OrderTrackerModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultOrderId?: string;
  orders?: Order[];
  whatsAppNumber?: string;
}

export const OrderTrackerModal: React.FC<OrderTrackerModalProps> = ({
  isOpen,
  onClose,
  defaultOrderId = '',
  orders,
  whatsAppNumber = '8801712345678'
}) => {
  const [searchInput, setSearchInput] = useState(defaultOrderId);
  const [searchedOrder, setSearchedOrder] = useState<Order | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const performLookup = useCallback(async (rawQuery: string) => {
    const query = rawQuery.trim().toUpperCase();
    if (!query) {
      setSearchedOrder(null);
      setHasSearched(false);
      return;
    }

    setHasSearched(true);

    const storedOrders: Order[] = Array.isArray(orders)
      ? orders
      : safeReadJSONArray<Order>('dhakaiya_smoke_orders', []);

    const normalizeDigits = (val?: string) =>
      String(val || '').replace(/[^0-9]/g, '').replace(/^88/, '');
    const queryDigits = normalizeDigits(rawQuery);

    const foundLocal = storedOrders.find((o) => {
      const orderIdMatch = (o?.orderId || '').toUpperCase().includes(query);
      const trackingMatch = (o?.trackingNumber || '').toUpperCase().includes(query);
      const phoneDigits = normalizeDigits(o?.customer?.phone);
      const phoneMatch =
        queryDigits.length >= 6 &&
        phoneDigits.length >= 6 &&
        (phoneDigits === queryDigits || phoneDigits.includes(queryDigits));
      return orderIdMatch || trackingMatch || phoneMatch;
    });

    if (foundLocal) {
      setSearchedOrder(foundLocal);
    }

    const lookupOrderId = foundLocal?.orderId || rawQuery.trim();
    if (lookupOrderId && /[A-Za-z]/.test(lookupOrderId)) {
      setIsSearching(true);
      try {
        const live = await trackOrderInCloud(lookupOrderId);
        setSearchedOrder((prev) => {
          if (prev && prev.orderId.toUpperCase() === live.orderId.toUpperCase()) {
            return {
              ...prev,
              status: live.status,
              courier: live.courier ?? prev.courier,
              trackingNumber: live.trackingNumber ?? prev.trackingNumber,
              estimatedDelivery: live.estimatedDelivery || prev.estimatedDelivery
            };
          }
          return {
            orderId: live.orderId,
            createdAt: live.createdAt,
            customer: {
              fullName: 'Verified Order',
              phone: '',
              address: '',
              cityArea: 'Bangladesh',
              deliveryZone: 'inside-dhaka'
            },
            items: [],
            subtotal: live.total,
            deliveryFee: 0,
            discount: 0,
            total: live.total,
            paymentMethod: live.paymentMethod,
            status: live.status,
            courier: live.courier,
            trackingNumber: live.trackingNumber,
            estimatedDelivery: live.estimatedDelivery
          };
        });
      } catch {
        if (!foundLocal) {
          setSearchedOrder(null);
        }
      } finally {
        setIsSearching(false);
      }
    } else if (!foundLocal) {
      setSearchedOrder(null);
    }
  }, [orders]);

  useEffect(() => {
    if (isOpen) {
      setSearchInput(defaultOrderId);
      setCopiedCode(false);
      if (defaultOrderId.trim()) {
        void performLookup(defaultOrderId);
      } else {
        setSearchedOrder(null);
        setHasSearched(false);
      }
    }
  }, [isOpen, defaultOrderId, performLookup]);

  if (!isOpen) return null;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    void performLookup(searchInput);
  };

  const handleCopyTracking = async (code: string) => {
    await safeCopyText(code);
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  const statusStageMap: Record<Order['status'], { label: string; rank: number }> = {
    Cancelled: { label: 'Cancelled', rank: 0 },
    Pending: { label: 'Order Placed', rank: 1 },
    Confirmed: { label: 'On Process', rank: 2 },
    Processing: { label: 'Packed', rank: 3 },
    'Out for Delivery': { label: 'On Delivery', rank: 4 },
    Delivered: { label: 'Delivered', rank: 5 }
  };

  const currentStage = searchedOrder
    ? statusStageMap[searchedOrder.status] || { label: searchedOrder.status, rank: 1 }
    : { label: '', rank: 0 };

  const steps = [
    {
      title: 'Order Placed',
      desc: 'Order received online / WhatsApp',
      completed: currentStage.rank >= 1
    },
    {
      title: 'On Process',
      desc: 'Payment & 100% genuine seal check verified',
      completed: currentStage.rank >= 2
    },
    {
      title: 'Packed',
      desc: 'Discreetly bubble-wrapped & ready for pickup',
      completed: currentStage.rank >= 3
    },
    {
      title: 'On Delivery',
      desc: `Handed over to ${searchedOrder?.courier || 'Pathao / Steadfast'} rider`,
      completed: currentStage.rank >= 4
    },
    {
      title: 'Delivered',
      desc: 'Received by customer',
      completed: currentStage.rank >= 5
    }
  ];

  const trackedItems = Array.isArray(searchedOrder?.items) ? searchedOrder.items : [];
  const externalTrackUrl = searchedOrder
    ? buildCourierTrackingUrl(searchedOrder.courier, searchedOrder.trackingNumber)
    : null;

  return (
    <AnimatePresence>
      <div
        id="order-tracker-backdrop"
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          id="order-tracker-modal"
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-xl my-6 bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden text-neutral-100"
        >
          {/* Header */}
          <div className="p-4 sm:p-5 bg-neutral-950 border-b border-neutral-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <RotateCcw className="w-5 h-5 text-amber-400" />
              <h2 className="text-base sm:text-lg font-bold text-white">
                Live Order & Parcel Tracker
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5 sm:p-6 space-y-6 max-h-[82vh] overflow-y-auto">
            {/* Search Input Box */}
            <form onSubmit={handleSearch} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <input
                  type="text"
                  id="tracker-search-input"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Enter Order ID (e.g. DS-9821) or Mobile Phone..."
                  className="w-full bg-neutral-950 border border-neutral-800 text-xs sm:text-sm text-neutral-100 placeholder-neutral-500 pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>
              <button
                type="submit"
                id="tracker-submit-btn"
                disabled={isSearching}
                className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-black font-bold text-xs sm:text-sm cursor-pointer shadow-md"
              >
                {isSearching ? 'Checking...' : 'Track'}
              </button>
            </form>

            {/* Results Section */}
            {searchedOrder ? (
              <div className="space-y-5">
                <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <span className="text-neutral-500">Order Reference:</span>{' '}
                      <strong className="text-amber-400 font-mono">#{searchedOrder.orderId}</strong>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                        searchedOrder.status === 'Cancelled'
                          ? 'bg-red-500/15 text-red-400 border-red-500/30'
                          : searchedOrder.status === 'Delivered'
                          ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                          : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                      }`}
                    >
                      {currentStage.label}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-neutral-400 pt-2 border-t border-neutral-800/80">
                    <div>
                      <span className="text-neutral-500 block text-[11px]">Recipient:</span>
                      <span className="text-white font-medium">
                        {searchedOrder.customer?.fullName || 'Customer'}
                      </span>
                      <span className="block text-[11px] text-neutral-400">
                        {searchedOrder.customer?.cityArea || 'Dhaka'}
                      </span>
                    </div>
                    <div>
                      <span className="text-neutral-500 block text-[11px]">Delivery Partner:</span>
                      <span className="text-white font-medium">
                        {searchedOrder.courier || 'Standard Courier'}
                      </span>
                      <span className="block text-[11px] text-neutral-400">
                        Est. {searchedOrder.estimatedDelivery || '24-48 Hours'}
                      </span>
                    </div>
                  </div>

                  {/* Courier Tracking Code Card */}
                  <div className="p-3 rounded-xl bg-neutral-900/90 border border-neutral-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400 flex-shrink-0">
                        <Truck className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[11px] text-neutral-400 block">
                          Courier Tracking Code:
                        </span>
                        <span className="text-emerald-400 font-mono font-bold text-xs sm:text-sm truncate block">
                          {searchedOrder.trackingNumber || 'Pending courier assignment'}
                        </span>
                      </div>
                    </div>

                    {searchedOrder.trackingNumber && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleCopyTracking(searchedOrder.trackingNumber!)}
                          className="px-2.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-amber-300 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          {copiedCode ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>

                        {externalTrackUrl && (
                          <button
                            type="button"
                            onClick={() => openExternalUrl(externalTrackUrl)}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Live Map</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {trackedItems.length > 0 && (
                    <div className="pt-2.5 border-t border-neutral-800/80 space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                        <Package className="w-3.5 h-3.5 text-amber-400" />
                        <span>Ordered Products ({trackedItems.length})</span>
                      </div>
                      <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                        {trackedItems.map((it, idx) => {
                          const variantTags = [
                            it.selectedColor,
                            it.selectedStrength,
                            it.selectedResistance
                          ].filter(Boolean);

                          return (
                            <div
                              key={`${it.product?.id || 'item'}-${idx}`}
                              className="flex items-start justify-between gap-2 text-xs bg-neutral-900/70 px-2.5 py-1.5 rounded-lg border border-neutral-800/70"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="text-neutral-200 font-medium truncate">
                                  {it.quantity || 1}x {it.product?.name || 'Product'}
                                </div>
                                {variantTags.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {it.selectedColor && (
                                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-neutral-800 text-amber-300 font-semibold border border-neutral-700">
                                        Color: {it.selectedColor}
                                      </span>
                                    )}
                                    {it.selectedStrength && (
                                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-400 font-semibold border border-amber-500/20">
                                        {it.selectedStrength}
                                      </span>
                                    )}
                                    {it.selectedResistance && (
                                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-neutral-800 text-neutral-300 font-mono">
                                        {it.selectedResistance}
                                      </span>
                                    )}
                                  </div>
                                )}
                              </div>
                              <span className="text-neutral-300 font-mono text-[11px] flex-shrink-0">
                                ৳
                                {(
                                  (Number(it.product?.price) || 0) * (it.quantity || 1)
                                ).toLocaleString()}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Timeline or Cancelled Notice */}
                {searchedOrder.status === 'Cancelled' ? (
                  <div className="p-4 rounded-xl bg-red-950/30 border border-red-500/30 flex items-start gap-3 text-xs">
                    <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-bold text-red-300">This order has been cancelled</p>
                      <p className="text-neutral-400">
                        If you believe this was a mistake or need a refund/reorder, message our
                        support team on WhatsApp with your Order ID.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 px-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                      Order Fulfillment Status
                    </h4>
                    <div className="space-y-3 relative pl-6 border-l-2 border-neutral-800 ml-2">
                      {steps.map((step, index) => (
                        <div key={index} className="relative">
                          <div
                            className={`absolute -left-[31px] top-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                              step.completed
                                ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/30'
                                : 'bg-neutral-800 text-neutral-500 border border-neutral-700'
                            }`}
                          >
                            {step.completed ? '✓' : index + 1}
                          </div>
                          <div>
                            <p
                              className={`text-xs font-bold ${
                                step.completed ? 'text-white' : 'text-neutral-500'
                              }`}
                            >
                              {step.title}
                            </p>
                            <p className="text-[11px] text-neutral-400">{step.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Hotline help */}
                <div className="p-3 rounded-xl bg-neutral-950/60 border border-neutral-800 flex items-center justify-between text-xs">
                  <span className="text-neutral-400">
                    Need urgent address change or dispatch update?
                  </span>
                  <a
                    href={`https://wa.me/${whatsAppNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-amber-400 hover:text-amber-300 font-bold"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    WhatsApp
                  </a>
                </div>
              </div>
            ) : hasSearched ? (
              <div className="text-center py-8 space-y-3">
                <AlertCircle className="w-10 h-10 text-amber-500/60 mx-auto" />
                <p className="text-sm font-bold text-neutral-200">
                  No active orders found matching your search.
                </p>
                <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                  Please verify your Order ID or phone number. If you ordered directly via phone or
                  WhatsApp, message our dispatch team directly!
                </p>
                <a
                  href={`https://wa.me/${whatsAppNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold mt-2"
                >
                  Contact Dispatch Manager
                </a>
              </div>
            ) : (
              <div className="text-center py-6 text-xs text-neutral-500">
                Enter your Order ID (from invoice/SMS) or the 11-digit mobile number you used during
                checkout.
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
