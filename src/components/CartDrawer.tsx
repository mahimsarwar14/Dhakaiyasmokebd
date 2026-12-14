import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, ShoppingBag, Trash2, Plus, Minus, MessageCircle, ArrowRight } from 'lucide-react';
import { CartItem, Product, NicotineStrength } from '../types';
import { FALLBACK_PRODUCT_IMAGE, handleImageFallback } from '../utils/storage';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  products?: Product[];
  onAddToCart?: (
    product: Product,
    options?: {
      strength?: NicotineStrength;
      color?: string;
      resistance?: string;
      packSize?: string;
      quantity?: number;
    }
  ) => void;
  onUpdateQuantity: (index: number, newQty: number) => void;
  onRemoveItem: (index: number) => void;
  onClearCart: () => void;
  onProceedToCheckout: () => void;
  onOrderViaWhatsApp: () => void;
  freeDeliveryThreshold?: number;
  insideDhakaFee?: number;
  outsideDhakaFee?: number;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onProceedToCheckout,
  onOrderViaWhatsApp,
  freeDeliveryThreshold = 3000,
  insideDhakaFee = 80,
  outsideDhakaFee = 130
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen || typeof document === 'undefined') return null;

  const safeThreshold = Number(freeDeliveryThreshold) || 0;
  const safeInsideFee = Number(insideDhakaFee) || 0;
  const safeOutsideFee = Number(outsideDhakaFee) || 0;
  const safeItems = Array.isArray(items) ? items : [];

  const subtotal = safeItems.reduce(
    (sum, item) => sum + (Number(item?.product?.price) || 0) * (Number(item?.quantity) || 0),
    0
  );
  const remainingForFreeDelivery =
    safeThreshold > 0 ? Math.max(0, safeThreshold - subtotal) : 0;
  const estimatedDelivery =
    subtotal === 0 ? 0 : safeThreshold > 0 && remainingForFreeDelivery === 0 ? 0 : safeInsideFee;

  return createPortal(
    <div
      id="cart-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100dvh',
        zIndex: 99999,
        display: 'flex',
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'none',
        filter: 'none'
      }}
    >
      <div
        id="cart-drawer-panel"
        onClick={(e) => e.stopPropagation()}
        style={{
          opacity: 1,
          filter: 'none',
          transform: 'none',
          height: '100dvh'
        }}
        className="w-full max-w-md bg-neutral-900 border-l border-neutral-800 text-neutral-100 flex flex-col shadow-2xl overflow-hidden"
      >
        <div className="px-4 py-3.5 bg-neutral-950 border-b border-neutral-800 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-amber-400" aria-hidden="true" />
            <h2 className="text-sm font-black text-white">Your Cart ({safeItems.length})</h2>
          </div>
          <div className="flex items-center gap-2">
            {safeItems.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="text-[11px] font-semibold text-neutral-400 hover:text-red-400 px-2 py-1 rounded cursor-pointer"
              >
                Clear All
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close cart"
              className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-3">
          {safeThreshold > 0 && safeItems.length > 0 && (
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-[11px] text-amber-200">
              {remainingForFreeDelivery === 0 ? (
                <span>Unlocked free inside-Dhaka delivery.</span>
              ) : (
                <span>
                  Add <strong>৳{remainingForFreeDelivery.toLocaleString()}</strong> more for free
                  inside-Dhaka delivery.
                </span>
              )}
            </div>
          )}

          {safeItems.length === 0 ? (
            <div className="py-16 text-center space-y-3 text-neutral-400">
              <ShoppingBag className="w-10 h-10 mx-auto text-neutral-600" aria-hidden="true" />
              <p className="text-sm font-bold text-white">Your cart is empty</p>
              <p className="text-xs">Add a product from the catalog to start your order.</p>
            </div>
          ) : (
            safeItems.map((item, idx) => {
              const itemName = item?.product?.name || 'Product';
              const itemPrice = Number(item?.product?.price) || 0;
              const itemQty = Number(item?.quantity) || 1;
              const itemImg =
                (item?.selectedColor && item?.product?.colorImages?.[item.selectedColor]) ||
                item?.product?.image ||
                FALLBACK_PRODUCT_IMAGE;

              return (
                <div
                  key={`${item?.product?.id || 'item'}-${idx}`}
                  className="flex gap-3 p-3 rounded-xl bg-neutral-950/80 border border-neutral-800"
                >
                  <img
                    src={itemImg}
                    alt={itemName}
                    onError={handleImageFallback}
                    className="w-16 h-16 rounded-lg object-cover bg-neutral-900 border border-neutral-800 flex-shrink-0"
                  />

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-xs font-bold text-white truncate">{itemName}</h3>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(idx)}
                        aria-label={`Remove ${itemName}`}
                        className="text-neutral-500 hover:text-red-400 cursor-pointer flex-shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5 text-[10px] text-amber-300/90">
                      {item?.selectedStrength ? <span>{String(item.selectedStrength)}</span> : null}
                      {item?.selectedColor ? <span>• {String(item.selectedColor)}</span> : null}
                      {item?.selectedResistance ? (
                        <span>• {String(item.selectedResistance)}</span>
                      ) : null}
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center bg-neutral-900 border border-neutral-800 rounded-lg">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(idx, itemQty - 1)}
                          aria-label="Decrease quantity"
                          className="p-1 text-neutral-300 hover:text-white cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-bold tabular-nums">{itemQty}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(idx, itemQty + 1)}
                          aria-label="Increase quantity"
                          className="p-1 text-neutral-300 hover:text-white cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-xs font-extrabold text-amber-400 tabular-nums">
                        ৳{(itemPrice * itemQty).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {safeItems.length > 0 && (
          <div className="p-4 bg-neutral-950 border-t border-neutral-800 space-y-2.5 flex-shrink-0">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-neutral-400">
                <span>Subtotal</span>
                <span className="text-white font-bold tabular-nums">
                  ৳{subtotal.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-neutral-400">
                <span>Est. Inside Dhaka Delivery</span>
                <span className="text-emerald-400 font-semibold tabular-nums">
                  {estimatedDelivery === 0 ? 'FREE' : `৳${estimatedDelivery.toLocaleString()}`}
                </span>
              </div>
              {safeOutsideFee > 0 && (
                <div className="flex justify-between text-[11px] text-neutral-500">
                  <span>Outside Dhaka Courier</span>
                  <span className="tabular-nums">৳{safeOutsideFee.toLocaleString()}</span>
                </div>
              )}
            </div>

            <button
              type="button"
              id="cart-proceed-to-checkout-btn"
              onClick={onProceedToCheckout}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOrderViaWhatsApp}
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Order via WhatsApp</span>
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
