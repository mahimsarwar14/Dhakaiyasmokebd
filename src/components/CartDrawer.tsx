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
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CartItem } from '../types';
import { FALLBACK_PRODUCT_IMAGE, handleImageFallback } from '../utils/storage';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (index: number, quantity: number) => void;
  onRemoveItem: (index: number) => void;
  onClearCart: () => void;
  onProceedToCheckout: () => void;
  onOrderViaWhatsApp: () => void;
  freeDeliveryThreshold?: number;
  insideDhakaFee?: number;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items = [],
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onProceedToCheckout,
  onOrderViaWhatsApp,
  freeDeliveryThreshold = 3500,
  insideDhakaFee = 80
}) => {
  const safeItems = Array.isArray(items) ? items.filter((item) => item && item.product) : [];
  const subtotal = safeItems.reduce((sum, item) => sum + (Number(item.product?.price) || 0) * (item.quantity || 0), 0);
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
                  onClick={onClearCart}
                  className="text-xs text-neutral-500 hover:text-red-400 transition-colors cursor-pointer"
                >
                  Clear All
                </button>
              )}
              <button
                onClick={onClose}
                id="close-cart-drawer-btn"
                className="p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors"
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
                  <span className="text-emerald-400 font-bold">🎉 You unlocked FREE Dhaka Delivery!</span>
                ) : (
                  <span>
                    Add <strong className="text-amber-400">৳{remainingForFreeShipping.toLocaleString()}</strong> more for FREE Dhaka Delivery!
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
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs shadow-md cursor-pointer"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              safeItems.map((item, index) => (
                <div
                  key={`${item.product.id}-${index}`}
                  className="flex gap-3 p-3 rounded-xl bg-neutral-900/80 border border-neutral-800/80 hover:border-neutral-700 transition-colors"
                >
                  <img
                    src={item.product.image || FALLBACK_PRODUCT_IMAGE}
                    alt={item.product.name}
                    onError={handleImageFallback}
                    className="w-16 h-16 rounded-lg object-cover bg-neutral-950 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="text-xs sm:text-sm font-bold text-white line-clamp-1">
                          {item.product.name}
                        </h4>
                        <div className="flex flex-wrap gap-1 mt-0.5">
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
                          {item.selectedColor && (
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-neutral-800 text-neutral-300">
                              {item.selectedColor}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => onRemoveItem(index)}
                        className="text-neutral-500 hover:text-red-400 p-1 transition-colors flex-shrink-0 cursor-pointer"
                        title="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-xs sm:text-sm font-extrabold text-amber-400">
                        ৳{((Number(item.product?.price) || 0) * (item.quantity || 1)).toLocaleString()}
                      </span>

                      {/* Stepper */}
                      <div className="flex items-center bg-neutral-950 rounded-lg border border-neutral-800">
                        <button
                          onClick={() => onUpdateQuantity(index, item.quantity - 1)}
                          className="p-1 text-neutral-400 hover:text-white transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2 text-xs font-bold text-neutral-200">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQuantity(index, item.quantity + 1)}
                          className="p-1 text-neutral-400 hover:text-white transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer & Checkout Trigger */}
          {safeItems.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-neutral-800 bg-neutral-900/60 space-y-3">
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-neutral-400">
                  <span>Subtotal</span>
                  <span className="text-neutral-200 font-semibold">৳{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-neutral-400">
                  <span>Estimated Delivery</span>
                  <span className="text-emerald-400 font-semibold">
                    {subtotal >= FREE_SHIPPING_THRESHOLD ? 'FREE (Dhaka)' : `From ৳${insideDhakaFee}`}
                  </span>
                </div>
                <div className="flex justify-between text-sm sm:text-base font-bold text-white pt-2 border-t border-neutral-800">
                  <span>Total Amount</span>
                  <span className="text-amber-400 font-extrabold">৳{subtotal.toLocaleString()}</span>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <button
                  id="cart-checkout-proceed-btn"
                  onClick={onProceedToCheckout}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-extrabold text-sm shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <span>Proceed to Quick Order</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  id="cart-whatsapp-order-btn"
                  onClick={onOrderViaWhatsApp}
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/40 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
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
