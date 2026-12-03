import React from 'react';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  Truck,
  MessageCircle,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CartItem, Product } from '../types';
import { FALLBACK_PRODUCT_IMAGE, handleImageFallback } from '../utils/storage';
import { VariantSwapBadge } from './VibeEffects';
import '../styles/vibeEffects.css';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  products?: Product[];
  onUpdateQuantity: (index: number, quantity: number) => void;
  onRemoveItem: (index: number) => void;
  onClearCart: () => void;
  onProceedToCheckout: () => void;
  onOrderViaWhatsApp: () => void;
  freeDeliveryThreshold?: number;
  insideDhakaFee?: number;
}

interface ItemStockStatus {
  isOutOfStock: boolean;
  exceedsStock: boolean;
  maxAvailable?: number;
  warningLabel?: string;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items = [],
  products = [],
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onProceedToCheckout,
  onOrderViaWhatsApp,
  freeDeliveryThreshold = 3500,
  insideDhakaFee = 80
}) => {
  const safeItems = Array.isArray(items) ? items.filter((item) => item && item.product) : [];

  const getItemStockStatus = (item: CartItem): ItemStockStatus => {
    const liveProduct = products.find((p) => p.id === item.product.id) || item.product;

    if (!liveProduct.inStock) {
      return {
        isOutOfStock: true,
        exceedsStock: true,
        maxAvailable: 0,
        warningLabel: 'Out of Stock'
      };
    }

    if (item.selectedColor && liveProduct.colorStock) {
      const colorQty = liveProduct.colorStock[item.selectedColor];
      if (typeof colorQty === 'number') {
        if (colorQty <= 0) {
          return {
            isOutOfStock: true,
            exceedsStock: true,
            maxAvailable: 0,
            warningLabel: `${item.selectedColor} Out of Stock`
          };
        }
        if (item.quantity > colorQty) {
          return {
            isOutOfStock: false,
            exceedsStock: true,
            maxAvailable: colorQty,
            warningLabel: `Only ${colorQty} left in ${item.selectedColor}`
          };
        }
        return {
          isOutOfStock: false,
          exceedsStock: false,
          maxAvailable: colorQty
        };
      }
    }

    if (typeof liveProduct.stockCount === 'number') {
      if (liveProduct.stockCount <= 0) {
        return {
          isOutOfStock: true,
          exceedsStock: true,
          maxAvailable: 0,
          warningLabel: 'Out of Stock'
        };
      }
      if (item.quantity > liveProduct.stockCount) {
        return {
          isOutOfStock: false,
          exceedsStock: true,
          maxAvailable: liveProduct.stockCount,
          warningLabel: `Only ${liveProduct.stockCount} left in stock`
        };
      }
      return {
        isOutOfStock: false,
        exceedsStock: false,
        maxAvailable: liveProduct.stockCount
      };
    }

    return { isOutOfStock: false, exceedsStock: false };
  };

  const itemStatuses = safeItems.map((item) => getItemStockStatus(item));
  const hasStockIssues = itemStatuses.some((s) => s.isOutOfStock || s.exceedsStock);

  const subtotal = safeItems.reduce(
    (sum, item) => sum + (Number(item.product?.price) || 0) * (item.quantity || 0),
    0
  );
  const FREE_SHIPPING_THRESHOLD = Math.max(1, freeDeliveryThreshold);
  const progressToFreeShipping = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div
        id="cart-drawer-backdrop"
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex justify-end"
        onClick={onClose}
      >
        <motion.div
          id="cart-drawer"
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md h-full bg-neutral-950 border-l border-neutral-800 flex flex-col justify-between text-neutral-100 shadow-2xl"
        >
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-neutral-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-amber-400" />
              <h2 className="text-base sm:text-lg font-bold text-white">
                Your Vape Cart ({safeItems.reduce((s, i) => s + (i.quantity || 0), 0)})
              </h2>
            </div>
            <div className="flex items-center gap-3">
              {safeItems.length > 0 && (
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-xs text-neutral-500 hover:text-red-400 transition-colors cursor-pointer"
                >
                  Clear All
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                id="close-cart-drawer-btn"
                className="p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Free Shipping Progress Indicator */}
          <div className="px-4 py-3 bg-neutral-900/60 border-b border-neutral-800/80 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-neutral-300">
                <Truck className="w-3.5 h-3.5 text-amber-400" />
                {remainingForFreeShipping === 0 ? (
                  <span className="text-emerald-400 font-bold">
                    You unlocked FREE Dhaka Delivery!
                  </span>
                ) : (
                  <span>
                    Add{' '}
                    <strong className="text-amber-400">
                      ৳{remainingForFreeShipping.toLocaleString()}
                    </strong>{' '}
                    more for FREE Dhaka Delivery!
                  </span>
                )}
              </span>
              <span className="text-neutral-500">{Math.round(progressToFreeShipping)}%</span>
            </div>
            <div className="w-full h-1.5 bg-neutral-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-300 rounded-full"
                style={{ width: `${progressToFreeShipping}%` }}
              />
            </div>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {safeItems.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                <div className="w-16 h-16 rounded-full bg-neutral-900 flex items-center justify-center text-neutral-600">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-white">Your cart is empty</h3>
                  <p className="text-xs text-neutral-400 max-w-xs">
                    Explore top rated nic salts, disposables, pod systems and coils.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="vibe-detent px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs shadow-md cursor-pointer"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              safeItems.map((item, index) => {
                const status = itemStatuses[index];
                const liveProduct = products.find((p) => p.id === item.product.id) || item.product;
                const displayImage =
                  (item.selectedColor && liveProduct.colorImages?.[item.selectedColor]) ||
                  liveProduct.image ||
                  FALLBACK_PRODUCT_IMAGE;
                const hasIssue = status.isOutOfStock || status.exceedsStock;
                const atMaxStock =
                  status.maxAvailable !== undefined && item.quantity >= status.maxAvailable;

                return (
                  <div
                    key={`${item.product.id}-${item.selectedColor || ''}-${
                      item.selectedStrength || ''
                    }-${item.selectedResistance || ''}-${index}`}
                    className={`flex gap-3 p-3 rounded-xl bg-neutral-900/80 border transition-colors ${
                      hasIssue
                        ? 'border-red-500/45 bg-red-950/15'
                        : 'border-neutral-800/80 hover:border-neutral-700'
                    }`}
                  >
                    <img
                      src={displayImage}
                      alt={
                        item.selectedColor
                          ? `${item.product.name} - ${item.selectedColor}`
                          : item.product.name
                      }
                      onError={handleImageFallback}
                      className={`w-16 h-16 rounded-lg object-cover bg-neutral-950 flex-shrink-0 ${
                        status.isOutOfStock ? 'opacity-60' : ''
                      }`}
                    />
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="text-xs sm:text-sm font-bold text-white line-clamp-1">
                            {item.product.name}
                          </h4>
                          <div className="flex flex-wrap gap-1 mt-0.5">
                            {item.selectedColor && (
                              <span
                                className={`text-[10px] px-1.5 py-0.2 rounded font-semibold ${
                                  status.isOutOfStock
                                    ? 'bg-red-500/20 text-red-300 border border-red-500/40 line-through'
                                    : 'bg-neutral-800 text-amber-300 border border-neutral-700'
                                }`}
                              >
                                Color: {item.selectedColor}
                              </span>
                            )}
                            {item.selectedStrength && (
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-400 font-semibold border border-amber-500/20">
                                {item.selectedStrength}
                              </span>
                            )}
                            {item.selectedResistance && (
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-neutral-800 text-neutral-300 font-mono">
                                {item.selectedResistance}
                              </span>
                            )}
                          </div>

                          {status.warningLabel && (
                            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-500/20 border border-red-500/40 text-red-300 text-[10px] font-bold">
                                <AlertTriangle className="w-3 h-3 text-red-400 flex-shrink-0" />
                                {status.warningLabel}
                              </span>
                              {!status.isOutOfStock &&
                                status.exceedsStock &&
                                status.maxAvailable !== undefined &&
                                status.maxAvailable > 0 && (
                                  <button
                                    type="button"
                                    onClick={() => onUpdateQuantity(index, status.maxAvailable!)}
                                    className="px-2 py-0.5 rounded-md bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-[10px] font-bold cursor-pointer"
                                  >
                                    Set to {status.maxAvailable}
                                  </button>
                                )}
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(index)}
                          className="text-neutral-500 hover:text-red-400 p-1 transition-colors flex-shrink-0 cursor-pointer"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <span className="text-xs sm:text-sm font-extrabold text-amber-400 font-mono">
                          <VariantSwapBadge
                            value={`৳${(
                              (Number(item.product?.price) || 0) * (item.quantity || 1)
                            ).toLocaleString()}`}
                          />
                        </span>

                        <div className="flex items-center bg-neutral-950 rounded-lg border border-neutral-800">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(index, item.quantity - 1)}
                            className="p-1 text-neutral-400 hover:text-white transition-colors cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2 text-xs font-bold text-neutral-200">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(index, item.quantity + 1)}
                            disabled={status.isOutOfStock || atMaxStock}
                            title={
                              atMaxStock ? 'Maximum available stock reached' : 'Increase quantity'
                            }
                            className="p-1 text-neutral-400 hover:text-white disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer & Checkout Trigger */}
          {safeItems.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-neutral-800 bg-neutral-900/60 space-y-3">
              {hasStockIssues && (
                <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/40 text-[11px] text-red-300 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                  <span>
                    One or more selected colors in your cart sold out or exceed available stock.
                    Remove or adjust them to continue.
                  </span>
                </div>
              )}

              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-neutral-400">
                  <span>Subtotal</span>
                  <span className="text-neutral-200 font-semibold font-mono">
                    ৳{subtotal.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-neutral-400">
                  <span>Estimated Delivery</span>
                  <span className="text-emerald-400 font-semibold">
                    {subtotal >= FREE_SHIPPING_THRESHOLD
                      ? 'FREE (Dhaka)'
                      : `From ৳${insideDhakaFee}`}
                  </span>
                </div>
                <div className="flex justify-between text-sm sm:text-base font-bold text-white pt-2 border-t border-neutral-800">
                  <span>Total Amount</span>
                  <span className="text-amber-400 font-extrabold font-mono">
                    <VariantSwapBadge value={`৳${subtotal.toLocaleString()}`} />
                  </span>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  id="cart-checkout-proceed-btn"
                  disabled={hasStockIssues}
                  onClick={onProceedToCheckout}
                  className="vibe-detent w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-50 disabled:cursor-not-allowed text-black font-extrabold text-sm shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <span>
                    {hasStockIssues ? 'Unavailable Color in Cart' : 'Proceed to Quick Order'}
                  </span>
                  {!hasStockIssues && <ArrowRight className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  id="cart-whatsapp-order-btn"
                  disabled={hasStockIssues}
                  onClick={onOrderViaWhatsApp}
                  className="vibe-detent w-full py-2.5 px-4 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 disabled:opacity-50 disabled:cursor-not-allowed text-emerald-400 border border-emerald-500/40 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Order via WhatsApp Direct</span>
                </button>
              </div>

              <p className="text-[11px] text-center text-neutral-500 flex items-center justify-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                bKash, Bank Transfer & Cash on Delivery Accepted
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
