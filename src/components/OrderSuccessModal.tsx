import React, { useEffect } from 'react';
import { 
  CheckCircle2, 
  Truck, 
  Printer, 
  MessageCircle, 
  RotateCcw, 
  X, 
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { DhakaiyaLogo } from './DhakaiyaLogo';
import { Order } from '../types';
import { openExternalUrl } from '../utils/storage';

interface OrderSuccessModalProps {
  order: Order | null;
  onClose: () => void;
  onTrackOrder: (orderId: string) => void;
  whatsAppNumber?: string;
  logoUrl?: string;
  storeName?: string;
}

export const OrderSuccessModal: React.FC<OrderSuccessModalProps> = ({
  order,
  onClose,
  onTrackOrder,
  whatsAppNumber = '8801712345678',
  logoUrl,
  storeName = 'Dhakaiya Smoke'
}) => {
  useEffect(() => {
    if (order) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch {
        // Ignore confetti failures in headless or restricted environments
      }
    }
  }, [order]);

  if (!order) return null;

  const handlePrintReceipt = () => {
    try {
      window.print();
    } catch {
      // Ignore if print is blocked
    }
  };

  const handleWhatsAppConfirm = () => {
    const itemsSummary = (order.items || [])
      .map((it) => {
        const variantParts = [
          it.selectedColor,
          it.selectedStrength,
          it.selectedResistance
        ].filter(Boolean);
        const variantStr = variantParts.length > 0 ? ` [${variantParts.join(', ')}]` : '';
        return `• ${it.quantity || 1}x ${it.product?.name || 'Product'}${variantStr}`;
      })
      .join('\n');

    const text =
      `Hi ${storeName}! I just placed Order #${order.orderId} for ৳${(
        Number(order.total) || 0
      ).toLocaleString()} (${(order.paymentMethod || 'cod').toUpperCase()}).\n` +
      (itemsSummary ? `\nItems:\n${itemsSummary}\n` : '') +
      `\nPlease verify and dispatch!`;
    openExternalUrl(`https://wa.me/${whatsAppNumber}?text=${encodeURIComponent(text)}`);
  };

  return (
    <AnimatePresence>
      <div
        id="order-success-backdrop"
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/90 backdrop-blur-md overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          id="order-success-modal"
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-xl my-6 bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden text-neutral-100"
        >
          {/* Top glow */}
          <div className="h-2 bg-gradient-to-r from-emerald-500 via-amber-400 to-emerald-500" />

          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Store Branding & Success Icon */}
            <div className="text-center space-y-3 flex flex-col items-center">
              <DhakaiyaLogo
                variant="full"
                size="sm"
                showTagline={true}
                logoUrl={logoUrl}
                storeName={storeName}
              />

              <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 mx-auto flex items-center justify-center shadow-lg shadow-emerald-500/10 mt-1">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-2xl font-extrabold text-white">
                  Order Confirmed!
                </h2>
                <p className="text-xs sm:text-sm text-neutral-400 mt-1">
                  Thank you, <strong className="text-white">{order.customer?.fullName || 'Customer'}</strong>. Your order is being dispatched from our Central Warehouse!
                </p>
              </div>
            </div>

            {/* Order Meta Box */}
            <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-neutral-800 text-xs">
                <div>
                  <span className="text-neutral-500">Order ID:</span>{' '}
                  <span className="font-mono font-bold text-amber-400 text-sm">#{order.orderId}</span>
                </div>
                <div className="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-300 font-bold border border-amber-500/30">
                  Status: {order.status}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs text-neutral-400">
                <div>
                  <span className="text-neutral-500 block">Delivery To:</span>
                  <span className="text-neutral-200 font-medium">{order.customer?.cityArea || 'Dhaka'}</span>
                  <span className="block text-[11px] truncate text-neutral-400">{order.customer?.address || ''}</span>
                </div>
                <div>
                  <span className="text-neutral-500 block">Payment:</span>
                  <span className="text-neutral-200 font-medium uppercase">
                    {order.paymentMethod === 'bank' ? 'Bank Transfer' : order.paymentMethod}
                  </span>
                  {order.trxId && (
                    <span className="block text-[11px] font-mono text-emerald-400">Trx: {order.trxId}</span>
                  )}
                  {order.bankReference && (
                    <span className="block text-[11px] font-mono text-sky-400">
                      Ref: {order.bankReference}
                    </span>
                  )}
                  {order.bankSenderName && (
                    <span className="block text-[10px] text-neutral-400">
                      Sender: {order.bankSenderName}
                    </span>
                  )}
                </div>
              </div>

              {/* Items in receipt */}
              <div className="pt-2 border-t border-neutral-800/80 space-y-1.5 max-h-36 overflow-y-auto">
                {(order.items || []).map((it, idx) => {
                  const variantTags = [
                    it.selectedColor,
                    it.selectedStrength,
                    it.selectedResistance
                  ].filter(Boolean);

                  return (
                    <div key={idx} className="flex justify-between items-start text-xs gap-2">
                      <div className="min-w-0 flex-1">
                        <span className="text-neutral-300 block truncate">
                          {it.quantity || 1}x {it.product?.name || 'Product'}
                        </span>
                        {variantTags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-0.5">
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
                      <span className="text-neutral-400 font-mono flex-shrink-0">
                        ৳{((Number(it.product?.price) || 0) * (it.quantity || 1)).toLocaleString()}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-neutral-800 text-sm font-bold">
                <span className="text-white">Total Amount Paid / COD</span>
                <span className="text-amber-400 font-mono text-base">৳{(Number(order.total) || 0).toLocaleString()}</span>
              </div>

              {((order.pointsEarned || 0) > 0 || (order.pointsRedeemed || 0) > 0) && (
                <div className="pt-2 border-t border-neutral-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
                  {(order.pointsEarned || 0) > 0 && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold">
                      <Sparkles className="w-3.5 h-3.5" />
                      +{order.pointsEarned} Reward Points Added to Your Account!
                    </span>
                  )}
                  {(order.pointsRedeemed || 0) > 0 && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 font-mono font-bold">
                      -{order.pointsRedeemed} pts redeemed (৳{order.pointsDiscount || order.pointsRedeemed} saved)
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Delivery Estimation Box */}
            <div className="p-3.5 rounded-xl bg-neutral-950/60 border border-neutral-800 flex items-center gap-3">
              <Truck className="w-5 h-5 text-amber-400 flex-shrink-0" />
              <div className="text-xs">
                <span className="text-neutral-200 font-semibold block">
                  Estimated Delivery: {order.estimatedDelivery}
                </span>
                <span className="text-neutral-400">
                  Carrier: {order.courier} (Tracking: {order.trackingNumber})
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => onTrackOrder(order.orderId)}
                className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-amber-500/20"
              >
                <RotateCcw className="w-4 h-4" />
                Track Live Order Status
              </button>

              <button
                type="button"
                onClick={handleWhatsAppConfirm}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                Send Receipt to WhatsApp Support
              </button>

              <button
                type="button"
                onClick={handlePrintReceipt}
                className="w-full py-2 px-4 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-medium text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Print / Save Invoice
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
