import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Star,
  ShoppingBag,
  MessageCircle,
  ShieldCheck,
  Truck,
  Check,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, NicotineStrength } from '../types';
import { openExternalUrl, FALLBACK_PRODUCT_IMAGE, handleImageFallback } from '../utils/storage';

interface ProductQuickViewModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (
    product: Product,
    options?: {
      strength?: NicotineStrength;
      color?: string;
      resistance?: string;
      packSize?: string;
      quantity?: number;
    }
  ) => void;
  whatsAppNumber?: string;
  storeName?: string;
}

const getProductGalleryImages = (prod: Product | null): string[] => {
  if (!prod) return [];
  const baseImages =
    prod.images && prod.images.length > 0
      ? prod.images
      : [prod.image || FALLBACK_PRODUCT_IMAGE];
  const extraColorImages = prod.colorImages
    ? Object.values(prod.colorImages).filter((url) => url && !baseImages.includes(url))
    : [];
  return [...baseImages, ...extraColorImages];
};

export const ProductQuickViewModal: React.FC<ProductQuickViewModalProps> = ({
  product,
  onClose,
  onAddToCart,
  whatsAppNumber = '8801712345678',
  storeName = 'Dhakaiya Smoke'
}) => {
  const [selectedStrength, setSelectedStrength] = useState<NicotineStrength | undefined>(
    product?.defaultStrength || product?.strengthOptions?.[0]
  );
  const [selectedColor, setSelectedColor] = useState<string | undefined>(
    product?.colorOptions?.[0]
  );
  const [selectedResistance, setSelectedResistance] = useState<string | undefined>(
    product?.resistanceOptions?.[0]
  );
  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const closeTimerRef = useRef<number | null>(null);

  const allImages = getProductGalleryImages(product);

  // Lock background page scroll while modal is open (prevents mobile double-scroll)
  useEffect(() => {
    if (!product) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [product]);

  useEffect(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (product) {
      const gallery = getProductGalleryImages(product);
      const initialColor =
        product.colorOptions && product.colorStock
          ? product.colorOptions.find((c) => (product.colorStock?.[c] ?? 1) > 0) ||
            product.colorOptions[0]
          : product.colorOptions?.[0];

      setSelectedStrength(product.defaultStrength || product.strengthOptions?.[0]);
      setSelectedColor(initialColor);
      setSelectedResistance(product.resistanceOptions?.[0]);
      setQuantity(1);
      setIsAdded(false);

      const initialColorUrl = initialColor ? product.colorImages?.[initialColor] : undefined;
      if (initialColorUrl) {
        const idx = gallery.indexOf(initialColorUrl);
        setActiveImageIndex(idx >= 0 ? idx : 0);
      } else {
        setActiveImageIndex(0);
      }
    }
  }, [product?.id]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  if (!product) return null;

  const selectedColorStock =
    selectedColor && product.colorStock && typeof product.colorStock[selectedColor] === 'number'
      ? product.colorStock[selectedColor]
      : undefined;
  const isSelectedColorOutOfStock =
    selectedColorStock !== undefined && selectedColorStock <= 0;
  const isAvailableToBuy = product.inStock && !isSelectedColorOutOfStock;
  const atMaxColorStock =
    selectedColorStock !== undefined && selectedColorStock > 0 && quantity >= selectedColorStock;

  const handleSelectColor = (color: string) => {
    setSelectedColor(color);
    setQuantity(1);
    const colorUrl = product.colorImages?.[color];
    if (colorUrl) {
      const idx = allImages.indexOf(colorUrl);
      if (idx >= 0) {
        setActiveImageIndex(idx);
      }
    }
  };

  const handleAddToCart = () => {
    if (isAdded || !isAvailableToBuy) return;
    onAddToCart(product, {
      strength: selectedStrength,
      color: selectedColor,
      resistance: selectedResistance,
      packSize: product.packSize,
      quantity
    });
    setIsAdded(true);
    closeTimerRef.current = window.setTimeout(() => {
      setIsAdded(false);
      onClose();
    }, 900);
  };

  const handleWhatsAppOrder = () => {
    let msg =
      `*${storeName} - Quick Order Inquiry*\n\n` +
      `Product: ${product.name}\n` +
      `Category: ${(product.category || 'product').toUpperCase()}\n` +
      `Price: ৳${product.price} x ${quantity} = ৳${product.price * quantity}\n`;
    if (selectedStrength) msg += `Strength: ${selectedStrength}\n`;
    if (selectedColor) msg += `Color: ${selectedColor}\n`;
    if (selectedResistance) msg += `Resistance: ${selectedResistance}\n`;
    msg += `\nPlease confirm if this item is ready for same-day delivery in Dhaka!`;

    openExternalUrl(`https://wa.me/${whatsAppNumber}?text=${encodeURIComponent(msg)}`);
  };

  const currentImg = allImages[activeImageIndex] || product.image || FALLBACK_PRODUCT_IMAGE;

  return (
    <AnimatePresence>
      <div
        id="quick-view-backdrop"
        className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4 bg-black/85 backdrop-blur-md"
        onClick={onClose}
      >
        <motion.div
          id="quick-view-modal"
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.98 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-4xl h-[92dvh] md:h-auto md:max-h-[90vh] bg-neutral-900 border-t md:border border-neutral-800 rounded-t-2xl md:rounded-2xl shadow-2xl overflow-hidden text-neutral-100 flex flex-col"
        >
          {/* Mobile Top Bar (fixed, never scrolls off-screen) */}
          <div className="md:hidden flex items-center justify-between px-4 py-3 bg-neutral-950 border-b border-neutral-800 flex-shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-amber-500 text-black flex-shrink-0">
                {product.brand}
              </span>
              <span className="text-xs font-bold text-white truncate">{product.name}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product details"
              className="p-1.5 rounded-full bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white border border-neutral-700 cursor-pointer flex-shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Desktop Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="hidden md:flex absolute top-4 right-4 z-10 p-2 rounded-full bg-neutral-800/80 hover:bg-neutral-700 text-neutral-400 hover:text-white border border-neutral-700 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Main Content: single smooth scroll on Mobile, split 2-column on PC */}
          <div className="flex-1 overflow-y-auto overscroll-contain md:overflow-hidden grid grid-cols-1 md:grid-cols-2">
            {/* Left Image Column */}
            <div className="relative bg-neutral-950 flex flex-col items-center justify-center p-4 sm:p-6 border-b md:border-b-0 md:border-r border-neutral-800 gap-3">
              {/* Desktop Brand & Stock Badges */}
              <div className="hidden md:flex absolute top-4 left-4 z-10 flex-col gap-1">
                <span className="px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider bg-amber-500 text-black w-fit">
                  {product.brand}
                </span>
                {!product.inStock ? (
                  <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-red-500/20 text-red-400 border border-red-500/30">
                    Restocking Soon
                  </span>
                ) : isSelectedColorOutOfStock ? (
                  <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-red-500/20 text-red-400 border border-red-500/30">
                    Color Out of Stock
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    In Stock in Dhaka
                  </span>
                )}
              </div>

              {/* Bounded Image Container: never crops tall devices */}
              <div className="w-full h-64 sm:h-72 md:h-80 rounded-xl bg-white/95 p-3 flex items-center justify-center overflow-hidden">
                <img
                  src={currentImg}
                  alt={selectedColor ? `${product.name} - ${selectedColor}` : product.name}
                  onError={handleImageFallback}
                  className="w-full h-full object-contain"
                />
              </div>

              {/* Mobile Stock Status Pill */}
              <div className="md:hidden w-full flex items-center justify-between">
                {!product.inStock ? (
                  <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-red-500/20 text-red-400 border border-red-500/30">
                    Restocking Soon
                  </span>
                ) : isSelectedColorOutOfStock ? (
                  <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-red-500/20 text-red-400 border border-red-500/30">
                    Color Out of Stock
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    In Stock in Dhaka
                  </span>
                )}
                {allImages.length > 1 && (
                  <span className="text-[11px] text-neutral-500 font-mono">
                    {activeImageIndex + 1} / {allImages.length}
                  </span>
                )}
              </div>

              {/* Gallery Thumbnails */}
              {allImages.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto max-w-full py-1">
                  {allImages.map((imgSrc, idx) => (
                    <button
                      key={`${idx}-${imgSrc.slice(0, 20)}`}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      className={`w-12 h-12 rounded-lg overflow-hidden border-2 flex-shrink-0 bg-white/95 p-0.5 cursor-pointer transition-all ${
                        activeImageIndex === idx
                          ? 'border-amber-400 scale-105'
                          : 'border-neutral-800 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={imgSrc || FALLBACK_PRODUCT_IMAGE}
                        alt={`${product.name} view ${idx + 1}`}
                        onError={handleImageFallback}
                        className="w-full h-full object-contain"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Details Column */}
            <div className="p-4 sm:p-6 md:p-7 flex flex-col justify-between space-y-5 md:max-h-[88vh] md:overflow-y-auto">
              <div className="space-y-4">
                {/* Header */}
                <div>
                  <div className="flex items-center gap-2 text-xs text-amber-500 font-semibold uppercase tracking-wider mb-1">
                    <span>{(product.category || 'product').replace('-', ' ')}</span>
                    <span>•</span>
                    <div className="flex items-center gap-1 text-amber-400">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{product.rating}</span>
                      <span className="text-neutral-500 font-normal">
                        ({product.reviewCount} reviews)
                      </span>
                    </div>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                    {product.name}
                  </h2>
                </div>

                {/* Price */}
                <div className="flex items-baseline gap-3 pb-3 border-b border-neutral-800">
                  <span className="text-2xl sm:text-3xl font-extrabold text-amber-400">
                    ৳{(Number(product.price) || 0).toLocaleString()}
                  </span>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <>
                      <span className="text-sm text-neutral-500 line-through">
                        ৳{product.originalPrice.toLocaleString()}
                      </span>
                      <span className="text-xs font-bold text-red-400 px-2 py-0.5 bg-red-500/10 rounded">
                        Save ৳{(product.originalPrice - product.price).toLocaleString()}
                      </span>
                    </>
                  )}
                </div>

                {/* Description */}
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>

                {/* Key Features List */}
                {product.features && product.features.length > 0 && (
                  <div className="space-y-1.5 p-3 rounded-xl bg-neutral-950/60 border border-neutral-800/80">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                      Key Highlights:
                    </span>
                    <ul className="space-y-1 text-xs text-neutral-300">
                      {product.features.map((f, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Flavor Notes */}
                {product.flavorNotes && product.flavorNotes.length > 0 && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold uppercase text-neutral-400">
                      Flavor Notes:
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {product.flavorNotes.map((note) => (
                        <span
                          key={note}
                          className="px-2.5 py-1 rounded-lg text-xs bg-amber-500/10 text-amber-300 border border-amber-500/20"
                        >
                          {note}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Nicotine Strength Selector */}
                {product.strengthOptions && product.strengthOptions.length > 0 && (
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-neutral-300">
                      Select Nicotine Strength:
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {product.strengthOptions.map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setSelectedStrength(st)}
                          className={`py-2 px-1 text-center rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                            selectedStrength === st
                              ? 'bg-amber-500 text-black border-amber-500 shadow-md'
                              : 'bg-neutral-800 text-neutral-300 border-neutral-700 hover:border-neutral-600'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Resistance Selector */}
                {product.resistanceOptions && product.resistanceOptions.length > 0 && (
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-neutral-300">
                      Select Resistance / Coil Type:
                    </label>
                    <div className="space-y-1.5">
                      {product.resistanceOptions.map((res) => (
                        <button
                          key={res}
                          type="button"
                          onClick={() => setSelectedResistance(res)}
                          className={`w-full py-2 px-3 text-left rounded-xl text-xs font-medium border flex items-center justify-between transition-all cursor-pointer ${
                            selectedResistance === res
                              ? 'bg-amber-500/15 border-amber-500 text-amber-300 font-bold'
                              : 'bg-neutral-800 border-neutral-700 text-neutral-300 hover:border-neutral-600'
                          }`}
                        >
                          <span>{res}</span>
                          {selectedResistance === res && (
                            <Check className="w-4 h-4 text-amber-400" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Device Colors */}
                {product.colorOptions && product.colorOptions.length > 0 && (
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-neutral-300">
                      Color Edition:{' '}
                      <span
                        className={isSelectedColorOutOfStock ? 'text-red-400' : 'text-amber-400'}
                      >
                        {selectedColor}
                      </span>
                      {selectedColorStock !== undefined && selectedColorStock > 0 && (
                        <span className="ml-2 text-[11px] font-normal text-emerald-400">
                          ({selectedColorStock} in stock)
                        </span>
                      )}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {product.colorOptions.map((color) => {
                        const colorThumb = product.colorImages?.[color];
                        const colorQty =
                          product.colorStock && typeof product.colorStock[color] === 'number'
                            ? product.colorStock[color]
                            : undefined;
                        const colorOut = colorQty !== undefined && colorQty <= 0;
                        return (
                          <button
                            key={color}
                            type="button"
                            onClick={() => handleSelectColor(color)}
                            title={
                              colorOut
                                ? `${color} — Out of Stock`
                                : colorQty !== undefined
                                ? `${color} (${colorQty} left)`
                                : color
                            }
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition-all cursor-pointer ${
                              selectedColor === color
                                ? colorOut
                                  ? 'bg-red-500/20 text-red-300 border-red-500'
                                  : 'bg-neutral-100 text-black border-white'
                                : colorOut
                                ? 'bg-neutral-900 text-neutral-500 border-neutral-800 line-through'
                                : 'bg-neutral-800 text-neutral-400 border-neutral-700 hover:text-white'
                            }`}
                          >
                            {colorThumb && (
                              <img
                                src={colorThumb}
                                alt={color}
                                onError={handleImageFallback}
                                className="w-4 h-4 rounded-full object-cover border border-black/20"
                              />
                            )}
                            <span>{color}</span>
                            {colorOut && <span className="text-[10px] no-underline">(Out)</span>}
                          </button>
                        );
                      })}
                    </div>
                    {isSelectedColorOutOfStock && (
                      <p className="text-xs font-bold text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-1.5">
                        This color is out of stock
                      </p>
                    )}
                  </div>
                )}

                {/* Device Compatibility List */}
                {product.compatibleDevices && product.compatibleDevices.length > 0 && (
                  <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800">
                    <span className="text-[11px] font-bold uppercase text-amber-400 block mb-1">
                      Guaranteed Compatible With:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {product.compatibleDevices.map((d) => (
                        <span
                          key={d}
                          className="px-2 py-0.5 text-[11px] bg-neutral-800 text-neutral-300 rounded"
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quantity Stepper */}
                <div className="flex items-center gap-3 pt-2">
                  <span className="text-xs font-bold uppercase text-neutral-400">Quantity:</span>
                  <div className="flex items-center bg-neutral-800 rounded-xl border border-neutral-700 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3 py-1.5 text-sm font-bold text-neutral-300 hover:bg-neutral-700 cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-4 py-1.5 text-sm font-bold text-white min-w-[2.5rem] text-center">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      disabled={isSelectedColorOutOfStock || atMaxColorStock}
                      onClick={() =>
                        setQuantity(
                          selectedColorStock !== undefined && selectedColorStock > 0
                            ? Math.min(selectedColorStock, quantity + 1)
                            : quantity + 1
                        )
                      }
                      className="px-3 py-1.5 text-sm font-bold text-neutral-300 hover:bg-neutral-700 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-xs text-neutral-400">
                    Total:{' '}
                    <strong className="text-white">
                      ৳{(product.price * quantity).toLocaleString()}
                    </strong>
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 pb-2 md:pb-0 border-t border-neutral-800 space-y-2.5">
                <button
                  type="button"
                  id="modal-add-to-cart-btn"
                  onClick={handleAddToCart}
                  disabled={!isAvailableToBuy || isAdded}
                  className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer ${
                    isAdded
                      ? 'bg-emerald-500 text-black'
                      : isAvailableToBuy
                      ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black shadow-lg shadow-amber-500/20'
                      : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                  }`}
                >
                  {isAdded ? (
                    <>
                      <Check className="w-5 h-5" />
                      Added to Cart!
                    </>
                  ) : isSelectedColorOutOfStock ? (
                    'This Color is Out of Stock'
                  ) : product.inStock ? (
                    <>
                      <ShoppingBag className="w-5 h-5" />
                      Add {quantity} to Cart (৳{(product.price * quantity).toLocaleString()})
                    </>
                  ) : (
                    'Currently Out of Stock'
                  )}
                </button>

                <button
                  type="button"
                  id="modal-whatsapp-order-btn"
                  onClick={handleWhatsAppOrder}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  Order Instantly via WhatsApp
                </button>

                <div className="flex items-center justify-between text-[11px] text-neutral-400 pt-1">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    100% Authentic Guarantee
                  </span>
                  <span className="flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-amber-400" />
                    Dhaka Delivery 2-4 Hours
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
