import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Search,
  RotateCcw,
  PhoneCall,
  AlertCircle,
  Package
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Order } from '../types';
import { safeReadJSONArray } from '../utils/storage';
import { trackOrderInCloud } from '../services/cloudApi';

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

  const statusRank: Record<Order['status'], number> = {
    Cancelled: 0,
    Pending: 1,
    Confirmed: 2,
    Processing: 3,
    'Out for Delivery': 4,
    Delivered: 5
  };
  const currentRank = searchedOrder ? (statusRank[searchedOrder.status] ?? 1) : 0;

  const steps = [
    { title: 'Order Received', desc: 'Placed online / WhatsApp', completed: currentRank >= 1 },
    { title: 'Payment & Stock Verified', desc: '100% genuine seal check', completed: currentRank >= 2 },
    { title: 'Packed at Central Hub', desc: 'Discreet bubble wrapped', completed: currentRank >= 3 },
    { title: 'Out with Pathao / Steadfast', desc: 'Courier Rider on the way', completed: currentRank >= 4 },
    { title: 'Delivered to Customer', desc: 'Enjoy pure smooth clouds', completed: currentRank >= 5 }
  ];

  const trackedItems = Array.isArray(searchedOrder?.items) ? searchedOrder.items : [];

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
                      className={`px-2.5 py-0.5 rounded-full text
