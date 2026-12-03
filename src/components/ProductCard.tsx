import React, { useState, useRef, useEffect } from 'react';
import {
  Star,
  ShoppingBag,
  Eye,
  MessageCircle,
  Check,
  Sparkles,
  Layers,
  Flame,
  Droplets
} from 'lucide-react';
import { Product, NicotineStrength } from '../types';
import { openExternalUrl, FALLBACK_PRODUCT_IMAGE } from '../utils/storage';
import { SpotlightCard, VariantSwapBadge } from './VibeEffects';
import '../styles/vibeEffects.css';

interface ProductCardProps {
  product: Product;
  onAddToCart: (
    product: Product,
    options?: {
      strength?: NicotineStrength;
      color?: string;
      resistance?: string;
      packSize?: string;
    }
  ) => void;
  onQuickView: (product: Product) => void;
  onToggleCompare?: (product: Product) => void;
  isCompared?: boolean;
  whatsAppNumber?: string;
  storeName?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  onQuickView,
  onToggleCompare,
  isCompared = false,
  whatsAppNumber = '8801712345678',
  storeName = 'Dhakaiya Smoke'
}) => {
  const getInitialColor = () => {
    if (!product.colorOptions || product.colorOptions.length === 0) return undefined;
    if (product.colorStock) {
      const firstAvailable = product.colorOptions.find(
        (c) => (product.colorStock?.[c] ?? 1) > 0
      );
      if (firstAvailable) return firstAvailable;
    }
    return product.colorOptions[0];
  };

  const [selectedStrength, setSelectedStrength] = useState<NicotineStrength | undefined>(
    product.defaultStrength || (product.strengthOptions && product.strengthOptions[0])
  );
  const [selectedColor, setSelectedColor] = useState<string | undefined>(getInitialColor);
  const [selectedResistance, setSelectedResistance] = useState<string | undefined>(
    product.resistanceOptions && product.resistanceOptions[0]
  );
  const [isAddedRecently, setIsAddedRecently] = useState(false);
  const [imgSrc, setImgSrc] = useState(() => {
    const initialColor = getInitialColor();
    return (
      (initialColor && product.colorImages?.[initialColor]) ||
      product.image ||
      FALLBACK_PRODUCT_IMAGE
    );
  });
  const addedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const matchedColorImage =
      selectedColor && product.colorImages?.[selectedColor]
        ? product.colorImages[selectedColor]
        : product.image;
    setImgSrc(matchedColorImage || FALLBACK_PRODUCT_IMAGE);
  }, [selectedColor, product.colorImages, product.image]);

  useEffect(() => {
    setSelectedStrength(product.defaultStrength || product.strengthOptions?.[0]);
    setSelectedColor(getInitialColor());
    setSelectedResistance(product.resistanceOptions?.[0]);
  }, [product.id]);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current) window.clearTimeout(addedTimerRef.current);
    };
  }, []);

  const selectedColorStock =
    selectedColor && product.colorStock && typeof product.colorStock[selectedColor] === 'number'
      ? product.colorStock[selectedColor]
      : undefined;
  const isSelectedColorOutOfStock =
    selectedColorStock !== undefined && selectedColorStock <= 0;
  const isAvailableToBuy = product.inStock && !isSelectedColorOutOfStock;

  const safePrice = Number(product.price) || 0;
  const safeOriginalPrice = product.originalPrice ? Number(product.originalPrice) : 0;

  const handleAddToCartClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAvailableToBuy) return;
    onAddToCart(product, {
      strength: selectedStrength,
      color: selectedColor,
      resistance: selectedResistance,
      packSize: product.packSize
    });
    setIsAddedRecently(true);
    if (addedTimerRef.current) window.clearTimeout(addedTimerRef.current);
    addedTimerRef.current = window.setTimeout(() => setIsAddedRecently(false), 1500);
  };

  const handleWhatsAppBuy = (e: React.MouseEvent) => {
    e.stopPropagation();
    let text = `Hi ${storeName}, I want to order:\n• Product: ${product.name}\n• Price: ৳${safePrice}`;
    if (selectedStrength) text += `\n• Strength: ${selectedStrength}`;
    if (selectedColor) text += `\n• Color: ${selectedColor}`;
    if (selectedResistance) text += `\n• Resistance: ${selectedResistance}`;
    text += `\nPlease confirm availability and delivery details.`;

    openExternalUrl(`https://wa.me/${whatsAppNumber}?text=${encodeURIComponent(text)}`);
  };

  const discountPercent =
    safeOriginalPrice > safePrice
      ? Math.round(((safeOriginalPrice - safePrice) / safeOriginalPrice) * 100)
      : 0;

  const showSheenBorder = Boolean(product.isBestSeller || product.isNewArrival);

  return (
    <SpotlightCard
      withSheenBorder={showSheenBorder}
      className="group flex flex-col justify-between border border-neutral-800 hover:border-neutral-700 hover:shadow-xl hover:shadow-amber-500/5 transition-all duration-300"
    >
      <div
        id={`product-card-${product.id}`}
        className="flex flex-col justify-between h-full"
      >
        {/* Top Image Container */}
        <div
          className="relative w-full aspect-square bg-neutral-950 overflow-hidden cursor-pointer"
          onClick={() => onQuickView(product)}
        >
          <img
            src={imgSrc}
            alt={selectedColor ? `${product.name} - ${selectedColor}` : product.name}
            onError={() => {
              if (product.image && imgSrc !== product.image) {
                setImgSrc(product.image);
              } else if (imgSrc !== FALLBACK_PRODUCT_IMAGE) {
                setImgSrc(FALLBACK_PRODUCT_IMAGE);
              }
            }}
            className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${
              !isAvailableToBuy ? 'opacity-65' : 'opacity-90 group-hover:opacity-100'
            }`}
            loading="lazy"
          />

          {/* Badges Overlay */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
            {!product.inStock ? (
              <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-red-600 text-white shadow-md">
                Out of Stock
              </span>
            ) : isSelectedColorOutOfStock ? (
              <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-red-600/95 text-white shadow-md">
                Color Out of Stock
              </span>
            ) : null}
            {product.isBestSeller && (
              <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-amber-500 text-black shadow-md flex items-center gap-1">
                <Flame className="w-3 h-3" />
                Best Seller
              </span>
            )}
            {product.isNewArrival && (
              <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-emerald-500 text-black shadow-md flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                New Drop
              </span>
            )}
            {discountPercent > 0 && (
              <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-red-600 text-white shadow-md">
                Save ৳{safeOriginalPrice - safePrice} (-{discountPercent}%)
              </span>
            )}
          </div>

          {/* Quick View Hover Button */}
          <div className="absolute inset-0 bg-neutral-950/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onQuickView(product);
              }}
              id={`quick-view-btn-${product.id}`}
              className="vibe-detent p-2.5 rounded-xl bg-neutral-900/90 text-neutral-100 hover:text-amber-400 hover:bg-neutral-900 border border-neutral-700 shadow-lg text-xs font-semibold flex items-center gap-1.5 backdrop-blur-sm cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              Quick Specs
            </button>
          </div>

          {/* Brand Tag Pill */}
          <div className="absolute bottom-2.5 right-2.5">
            <span className="px-2 py-0.5 rounded-md bg-neutral-950/80 backdrop-blur-sm border border-neutral-800 text-[10px] font-mono text-neutral-300 font-semibold">
              {product.brand}
            </span>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3.5">
          <div className="space-y-1.5">
            {/* Category & Rating */}
            <div className="flex items-center justify-between text-xs">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-500">
                {(product.category || 'product').replace('-', ' ')}
              </span>
              <div className="flex items-center gap-1 text-amber-400 font-bold">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{product.rating}</span>
                <span className="text-[10px] text-neutral-400 font-normal">
                  ({product.reviewCount})
                </span>
              </div>
            </div>

            {/* Title */}
            <h3
              onClick={() => onQuickView(product)}
              className="text-sm sm:text-base font-bold text-neutral-100 hover:text-amber-400 line-clamp-2 transition-colors cursor-pointer leading-snug"
            >
              {product.name}
            </h3>

            {/* Key Flavor / Spec snippet */}
            {product.flavorProfile && (
              <div className="flex items-center gap-1.5 text-xs text-neutral-400">
                <Droplets className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                <span className="truncate">{product.flavorProfile}</span>
                {product.bottleSize && (
                  <span className="text-neutral-400">• {product.bottleSize}</span>
                )}
              </div>
            )}

            {product.puffCount && (
              <div className="text-xs text-emerald-400 font-semibold">
                ⚡ {product.puffCount.toLocaleString()} Puffs • {product.nicotinePercentage}
              </div>
            )}

            {product.maxWattage && (
              <div className="text-xs text-cyan-400 font-medium">
                🔋 {product.batteryCapacity} • {product.maxWattage} Max Output
              </div>
            )}

            {product.packSize && (
              <div className="text-xs text-purple-400 font-medium">
                📦 {product.packSize}
              </div>
            )}
          </div>

          {/* Quick Options Selector (Strength / Resistance / Color) */}
          {product.strengthOptions && product.strengthOptions.length > 0 && (
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-neutral-400">
                Nicotine Strength:
              </label>
              <div className="flex flex-wrap gap-1">
                {product.strengthOptions.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setSelectedStrength(st)}
                    className={`vibe-detent px-2 py-0.5 rounded text-[11px] font-bold border cursor-pointer ${
                      selectedStrength === st
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500'
                        : 'bg-neutral-800 text-neutral-400 border-neutral-700 hover:text-white'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.resistanceOptions && product.resistanceOptions.length > 0 && (
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-neutral-400">Resistance:</label>
              <div className="flex flex-wrap gap-1">
                {product.resistanceOptions.slice(0, 3).map((res) => {
                  const shortRes = res.split(' ')[0];
                  return (
                    <button
                      key={res}
                      type="button"
                      onClick={() => setSelectedResistance(res)}
                      className={`vibe-detent px-2 py-0.5 rounded text-[11px] font-bold border cursor-pointer ${
                        selectedResistance === res
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500'
                          : 'bg-neutral-800 text-neutral-400 border-neutral-700 hover:text-white'
                      }`}
                    >
                      {shortRes}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {product.colorOptions && product.colorOptions.length > 0 && (
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-neutral-400">
                Color:{' '}
                {selectedColor && (
                  <span
                    className={
                      isSelectedColorOutOfStock
                        ? 'text-red-400 font-semibold'
                        : 'text-neutral-200 font-semibold'
                    }
                  >
                    <VariantSwapBadge value={selectedColor} />
                  </span>
                )}
              </label>
              <div className="flex flex-wrap gap-1">
                {product.colorOptions.map((color) => {
                  const colorOut =
                    product.colorStock &&
                    typeof product.colorStock[color] === 'number' &&
                    product.colorStock[color] <= 0;
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedColor(color);
                      }}
                      title={colorOut ? `${color} — Out of Stock` : color}
                      className={`vibe-detent px-2 py-0.5 rounded text-[11px] font-bold border cursor-pointer ${
                        selectedColor === color
                          ? colorOut
                            ? 'bg-red-500/20 text-red-300 border-red-500'
                            : 'bg-amber-500/20 text-amber-300 border-amber-500'
                          : colorOut
                          ? 'bg-neutral-900 text-neutral-500 border-neutral-800 line-through'
                          : 'bg-neutral-800 text-neutral-400 border-neutral-700 hover:text-white'
                      }`}
                    >
                      {color}
                      {colorOut ? ' (Out)' : ''}
                    </button>
                  );
                })}
              </div>
              {isSelectedColorOutOfStock && (
                <p className="text-[11px] font-bold text-red-400 pt-0.5">
                  This color is out of stock
                </p>
              )}
            </div>
          )}

          {/* Price and Add to Cart Row */}
          <div className="pt-2 border-t border-neutral-800/80 flex flex-col gap-2.5">
            <div className="flex items-baseline justify-between">
              <div className="flex items-baseline gap-2">
                <span className="text-base sm:text-lg font-extrabold text-white font-mono">
                  <VariantSwapBadge value={`৳${safePrice.toLocaleString()}`} />
                </span>
                {safeOriginalPrice > safePrice && (
                  <span className="text-xs text-neutral-400 line-through">
                    ৳{safeOriginalPrice.toLocaleString()}
                  </span>
                )}
              </div>

              {product.category === 'device' && onToggleCompare && (
                <button
                  type="button"
                  onClick={() => onToggleCompare(product)}
                  className={`vibe-detent text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer ${
                    isCompared
                      ? 'text-amber-400 font-bold'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  {isCompared ? 'Comparing' : 'Compare'}
                </button>
              )}
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-5 gap-2">
              <button
                id={`add-to-cart-btn-${product.id}`}
                onClick={handleAddToCartClick}
                disabled={!isAvailableToBuy}
                className={`vibe-detent col-span-4 py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
                  isAddedRecently
                    ? 'bg-emerald-500 text-black'
                    : isAvailableToBuy
                    ? 'bg-neutral-800 hover:bg-amber-500 text-neutral-100 hover:text-black border border-neutral-700 hover:border-amber-500'
                    : 'bg-neutral-800 text-neutral-400 border border-neutral-800 cursor-not-allowed'
                }`}
              >
                {isAddedRecently ? (
                  <>
                    <Check className="w-4 h-4 stroke-[3]" />
                    Added!
                  </>
                ) : isSelectedColorOutOfStock ? (
                  'Color Out of Stock'
                ) : product.inStock ? (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    Add to Cart
                  </>
                ) : (
                  'Out of Stock'
                )}
              </button>

              {/* WhatsApp Quick Buy icon */}
              <button
                id={`whatsapp-buy-btn-${product.id}`}
                onClick={handleWhatsAppBuy}
                title="Buy directly via WhatsApp"
                className="vibe-detent col-span-1 py-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 text-emerald-400 hover:text-white border border-emerald-500/30 flex items-center justify-center transition-all cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </SpotlightCard>
  );
};
