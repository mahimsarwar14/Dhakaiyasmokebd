import React, { useState, useRef, useEffect, memo } from 'react';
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

const ProductCardComponent: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  onQuickView,
  onToggleCompare,
  isCompared = false,
  whatsAppNumber = '8801810955688',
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
  const flavorNotesText = (product as Product & { flavorNotes?: string }).flavorNotes;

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
      className="group flex flex-col justify-between rounded-2xl bg-[#111114] border border-white/[0.08] hover:border-[#E5B85B]/40 hover:shadow-[0_12px_36px_rgba(229,184,91,0.1)] transition-all duration-300 overflow-hidden"
    >
      <div
        id={`product-card-${product.id}`}
        className="flex flex-col justify-between h-full"
      >
        {/* Top Image Container */}
        <div
          className="relative w-full aspect-square bg-[#09090B] overflow-hidden cursor-pointer"
          onClick={() => onQuickView(product)}
        >
          <img
            src={imgSrc}
            alt={selectedColor ? `${product.name} - ${selectedColor}` : product.name}
            width={400}
            height={400}
            loading="lazy"
            decoding="async"
            onError={() => {
              if (product.image && imgSrc !== product.image) {
                setImgSrc(product.image);
              } else if (imgSrc !== FALLBACK_PRODUCT_IMAGE) {
                setImgSrc(FALLBACK_PRODUCT_IMAGE);
              }
            }}
            className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${
              !isAvailableToBuy ? 'opacity-60 grayscale-[20%]' : 'opacity-95 group-hover:opacity-100'
            }`}
          />

          {/* Subtle bottom fade into card surface */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#111114] via-[#111114]/40 to-transparent" />

          {/* Luxury Pill Badges */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10">
            {!product.inStock ? (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-red-600/90 backdrop-blur-md text-white shadow-md">
                Out of Stock
              </span>
            ) : isSelectedColorOutOfStock ? (
              <span className="font-londrina px-2.5 py-0.5 rounded-full text-xs tracking-wide bg-red-600/90 backdrop-blur-md text-white shadow-md">
                Color Out of Stock
              </span>
            ) : null}
            {product.isBestSeller && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-gradient-to-r from-[#F2CA7B] to-[#C78F2F] text-black shadow-md flex items-center gap-1">
                <Flame className="w-3 h-3" />
                Best Seller
              </span>
            )}
            {product.isNewArrival && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#0E1612]/90 backdrop-blur-md border border-emerald-400/40 text-emerald-300 shadow-md flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                New Drop
              </span>
            )}
            {discountPercent > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-red-600/90 text-white shadow-md">
                Save ৳{safeOriginalPrice - safePrice} (-{discountPercent}%)
              </span>
            )}
          </div>

          {/* Quick View Hover Button */}
          <div className="absolute inset-0 bg-[#09090B]/45 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onQuickView(product);
              }}
              id={`quick-view-btn-${product.id}`}
              className="vibe-detent px-3.5 py-2 rounded-full bg-[#111114]/90 text-neutral-100 hover:text-[#F3D28B] border border-[#E5B85B]/30 shadow-xl text-xs font-bold flex items-center gap-1.5 backdrop-blur-md cursor-pointer"
            >
              <Eye className="w-4 h-4 text-[#E5B85B]" />
              Quick Specs
            </button>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between space-y-3">
          <div className="space-y-1.5">
            {/* Brand & Rating */}
            <div className="flex items-center justify-between text-xs">
              <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-widest text-[#E5B85B] truncate">
                {product.brand || (product.category || 'product').replace('-', ' ')}
              </span>
              <div className="flex items-center gap-1 text-[#F3D28B] font-bold flex-shrink-0">
                <Star className="w-3.5 h-3.5 fill-[#E5B85B] text-[#E5B85B]" />
                <span className="tabular-nums">{product.rating}</span>
                <span className="text-[10px] text-neutral-400 font-normal">
                  ({product.reviewCount})
                </span>
              </div>
            </div>

            {/* Product Title — Londrina Solid */}
            <h3
              onClick={() => onQuickView(product)}
              className="font-londrina text-lg sm:text-xl font-normal text-neutral-50 hover:text-[#F3D28B] line-clamp-2 transition-colors cursor-pointer leading-snug tracking-wide"
            >
              {product.name}
            </h3>

            {/* Flavor Profile & Flavor Notes — Londrina Solid */}
            {product.flavorProfile && (
              <div className="flex items-center gap-1.5 text-sm text-neutral-300">
                <Droplets className="w-3.5 h-3.5 text-[#E5B85B] flex-shrink-0" />
                <span className="font-londrina tracking-wide truncate">
                  {product.flavorProfile}
                </span>
                {product.bottleSize && (
                  <span className="text-[11px] text-neutral-500 flex-shrink-0">
                    - {product.bottleSize}
                  </span>
                )}
              </div>
            )}

            {flavorNotesText && (
              <p className="font-londrina text-xs sm:text-sm tracking-wide text-[#F3D28B]/90 line-clamp-2">
                {flavorNotesText}
              </p>
            )}

            {product.puffCount && (
              <div className="text-[11px] sm:text-xs text-emerald-400 font-semibold">
                ⚡ {product.puffCount.toLocaleString()} Puffs •{' '}
                <span className="font-londrina text-sm tracking-wide">
                  {product.nicotinePercentage}
                </span>
              </div>
            )}

            {product.maxWattage && (
              <div className="text-[11px] sm:text-xs text-cyan-400 font-medium">
                🔋 {product.batteryCapacity} • {product.maxWattage}
              </div>
            )}

            {product.packSize && (
              <div className="text-[11px] sm:text-xs text-purple-300 font-medium">
                📦 {product.packSize}
              </div>
            )}
          </div>

          {/* Strengths Selector — Londrina Solid */}
          {product.strengthOptions && product.strengthOptions.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {product.strengthOptions.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setSelectedStrength(st)}
                  className={`vibe-detent font-londrina px-2.5 py-0.5 rounded-full text-xs sm:text-sm tracking-wide border cursor-pointer transition-colors ${
                    selectedStrength === st
                      ? 'bg-[#E5B85B]/15 text-[#F5D38E] border-[#E5B85B]/60'
                      : 'bg-white/[0.03] text-neutral-400 border-white/10 hover:text-white'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          )}

          {product.resistanceOptions && product.resistanceOptions.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {product.resistanceOptions.slice(0, 3).map((res) => {
                const shortRes = res.split(' ')[0];
                return (
                  <button
                    key={res}
                    type="button"
                    onClick={() => setSelectedResistance(res)}
                    className={`vibe-detent px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold border cursor-pointer transition-colors ${
                      selectedResistance === res
                        ? 'bg-[#E5B85B]/15 text-[#F5D38E] border-[#E5B85B]/60'
                        : 'bg-white/[0.03] text-neutral-400 border-white/10 hover:text-white'
                    }`}
                  >
                    {shortRes}
                  </button>
                );
              })}
            </div>
          )}

          {/* Color Name Selector — Londrina Solid */}
          {product.colorOptions && product.colorOptions.length > 0 && (
            <div className="space-y-1">
              <div className="flex flex-wrap gap-1.5">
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
                      className={`vibe-detent font-londrina px-2.5 py-0.5 rounded-full text-xs sm:text-sm tracking-wide border cursor-pointer ${
                        selectedColor === color
                          ? colorOut
                            ? 'bg-red-500/20 text-red-300 border-red-500'
                            : 'bg-[#E5B85B]/15 text-[#F5D38E] border-[#E5B85B]/60'
                          : colorOut
                          ? 'bg-neutral-900 text-neutral-500 border-white/5 line-through'
                          : 'bg-white/[0.03] text-neutral-400 border-white/10 hover:text-white'
                      }`}
                    >
                      {color}
                    </button>
                  );
                })}
              </div>
              {isSelectedColorOutOfStock && (
                <p className="font-londrina text-xs tracking-wide text-red-400">
                  This color is out of stock
                </p>
              )}
            </div>
          )}

          {/* Price and Actions */}
          <div className="pt-2.5 border-t border-white/[0.07] flex flex-col gap-2.5">
            <div className="flex items-baseline justify-between">
              <div className="flex items-baseline gap-2">
                <span className="text-base sm:text-lg font-black text-white tabular-nums">
                  <VariantSwapBadge value={`৳${safePrice.toLocaleString()}`} />
                </span>
                {safeOriginalPrice > safePrice && (
                  <span className="text-xs text-neutral-500 line-through tabular-nums">
                    ৳{safeOriginalPrice.toLocaleString()}
                  </span>
                )}
              </div>

              {product.category === 'device' && onToggleCompare && (
                <button
                  type="button"
                  onClick={() => onToggleCompare(product)}
                  className={`vibe-detent text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                    isCompared
                      ? 'text-[#F3D28B]'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  {isCompared ? 'Comparing' : 'Compare'}
                </button>
              )}
            </div>

            <div className="grid grid-cols-5 gap-2">
              <button
                type="button"
                id={`add-to-cart-btn-${product.id}`}
                onClick={handleAddToCartClick}
                disabled={!isAvailableToBuy}
                className={`vibe-detent col-span-4 h-10 px-3 rounded-full font-black text-xs sm:text-[13px] flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
                  isAddedRecently
                    ? 'bg-emerald-500 text-black'
                    : isAvailableToBuy
                    ? 'bg-gradient-to-r from-[#F2CA7B] via-[#DFAC50] to-[#C78F2F] hover:brightness-110 text-black shadow-[0_4px_16px_rgba(229,184,91,0.22)] active:scale-95'
                    : 'bg-white/[0.05] text-neutral-400 border border-white/10 cursor-not-allowed'
                }`}
              >
                {isAddedRecently ? (
                  <>
                    <Check className="w-4 h-4 stroke-[3]" />
                    Added!
                  </>
                ) : isSelectedColorOutOfStock ? (
                  'Color Out'
                ) : product.inStock ? (
                  <>
                    <ShoppingBag className="w-3.5 h-3.5 stroke-[2.3]" />
                    Add to Cart
                  </>
                ) : (
                  'Out of Stock'
                )}
              </button>

              <button
                type="button"
                id={`whatsapp-buy-btn-${product.id}`}
                onClick={handleWhatsAppBuy}
                title="Buy directly via WhatsApp"
                className="vibe-detent col-span-1 h-10 rounded-full bg-white/[0.04] hover:bg-emerald-600 text-emerald-400 hover:text-white border border-white/10 hover:border-emerald-500 flex items-center justify-center transition-all cursor-pointer"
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

export const ProductCard = memo(ProductCardComponent);
