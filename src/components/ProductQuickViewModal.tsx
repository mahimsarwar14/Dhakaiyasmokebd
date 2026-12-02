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
  onAddToCart: (product: Product, options?: { strength?: NicotineStrength; color?: string; resistance?: string; packSize?: string; quantity?: number }) => void;
  whatsAppNumber?: string;
  storeName?: string;
}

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

  const baseImages = product
    ? product.images && product.images.length > 0
      ? product.images
      : [product.image || FALLBACK_PRODUCT_IMAGE]
    : [];

  const extraColorImages = product?.colorImages
    ? Object.values(product.colorImages).filter((url) => url && !baseImages.includes(url))
    : [];

  const allImages = [...baseImages, ...extraColorImages];

  useEffect(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (product) {
      const initialColor = product.colorOptions?.[0];
      setSelectedStrength(product.defaultStrength || product.strengthOptions?.[0]);
      setSelectedColor(initialColor);
      setSelectedResistance(product.resistanceOptions?.[0]);
      setQuantity(1);
      setIsAdded(false);

      const initialColorUrl = initialColor ? product.colorImages?.[initialColor] : undefined;
      if (initialColorUrl) {
        const idx = allImages.indexOf(initialColorUrl);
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

  const handleSelectColor = (color: string) => {
    setSelectedColor(color);
    const colorUrl = product.colorImages?.[color];
    if (colorUrl) {
      const idx = allImages.indexOf(colorUrl);
      if (idx >= 0) {
        setActiveImageIndex(idx);
      }
    }
  };

  const handleAddToCart = () => {
    if (isAdded || !product.inStock) return;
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
    let msg = `*${storeName} - Quick Order Inquiry*\n\n` +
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
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          id="quick-view-modal"
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-3xl my-8 bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden text-neutral-100"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 rounded-full bg-neutral-800/80 hover:bg-neutral-700 text-neutral-400 hover:text-white border border-neutral-700 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2">
            {/* Left Image Column */}
            <div className="relative bg-neutral-950 flex flex-col items-center justify-center p-6 border-b md:border-b-0 md:border-r border-neutral-800 gap-3">
              <div className="w-full aspect-square flex items-center justify-center">
                <img
                  src={currentImg}
                  alt={selectedColor ? `${product.name} - ${selectedColor}` : product.name}
                  onError={handleImageFallback}
                  className="w-full h-full max-h-80 object-contain rounded-xl"
                />
              </div>
              {allImages.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto max-w-full py-1">
                  {allImages.map((imgSrc, idx) => (
                    <button
                      key={`${idx}-${imgSrc.slice(0, 20)}`}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      className={`w-12 h-12 rounded-lg overflow-hidden border-2 flex-shrink-0 cursor-pointer transition-all ${
                        activeImageIndex === idx
                          ? 'border-amber-400 scale-105'
                          : 'border-neutral-800 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={imgSrc || FALLBACK_PRODUCT_IMAGE}
                        alt={`${product.name} view ${idx + 1}`}
                        onError={handleImageFallback}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
              <div className="absolute top-4 left-4 flex flex-col gap-1">
                <span className="px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider bg-amber-500 text-black">
                  {product.brand}
                </span>
                {product.inStock ? (
                  <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    In Stock in Dhaka
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-red-500/20 text-red-400 border border-red-500/30">
                    Restocking Soon
                  </span>
                )}
              </div>
            </div>

            {/* Right Details Column */}
            <div className="p-6 sm:p-7 flex flex-col justify-between space-y-5 max-h-[80vh] overflow-y-auto">
              <div className="space-y-4">
                {/* Header */}
                <div>
                  <div className="flex items-center gap-2 text-xs text-amber-500 font-semibold uppercase tracking-wider mb-1">
                    <span>{(product.category || 'product').replace('-', ' ')}</span>
                    <span>•</span>
                    <div className="flex items-center gap-1 text-amber-400">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{product.rating}</span>
                      <span className="text-neutral-500 font-normal">({product.reviewCount} reviews)</span>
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
                      <span className
