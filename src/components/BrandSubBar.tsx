import React from 'react';
import { 
  Sparkles, 
  Layers, 
  Flame, 
  Check, 
  X, 
  ChevronRight, 
  ChevronLeft,
  Tag
} from 'lucide-react';
import { ProductCategory } from '../types';

interface BrandSubBarProps {
  activeCategory: ProductCategory;
  selectedBrand: string;
  onSelectBrand: (brand: string) => void;
  availableBrandsWithCounts?: { brand: string; count: number }[];
  availableBrands?: { brand: string; count: number }[];
}

export const BrandSubBar: React.FC<BrandSubBarProps> = ({
  activeCategory,
  selectedBrand,
  onSelectBrand,
  availableBrandsWithCounts,
  availableBrands
}) => {
  const brandsList = availableBrandsWithCounts || availableBrands || [];

  // Brand styling or logos metadata
  const getBrandDetails = (brand: string) => {
    switch (brand.toLowerCase()) {
      case 'tokyo':
        return { tag: 'Japan Formula', color: 'from-pink-500/20 to-red-500/20 text-pink-300 border-pink-500/30' };
      case 'vgod':
        return { tag: 'USA Premium', color: 'from-amber-500/20 to-yellow-500/20 text-amber-300 border-amber-500/30' };
      case 'nasty juice':
        return { tag: 'Malaysia Low Mint', color: 'from-emerald-500/20 to-green-500/20 text-emerald-300 border-emerald-500/30' };
      case 'blvk':
        return { tag: 'SoCal Salt', color: 'from-purple-500/20 to-indigo-500/20 text-purple-300 border-purple-500/30' };
      case 'skwezed':
        return { tag: 'Fresh Fruit', color: 'from-orange-500/20 to-amber-500/20 text-orange-300 border-orange-500/30' };
      case 'dinner lady':
        return { tag: 'UK Award Winning', color: 'from-cyan-500/20 to-blue-500/20 text-cyan-300 border-cyan-500/30' };
      case 'uwell':
        return { tag: 'Caliburn Series', color: 'from-amber-500/20 to-orange-500/20 text-amber-300 border-amber-500/30' };
      case 'vaporesso':
        return { tag: 'XROS / Axon Chip', color: 'from-emerald-500/20 to-teal-500/20 text-emerald-300 border-emerald-500/30' };
      case 'oxva':
        return { tag: 'Xlim Flavor King', color: 'from-blue-500/20 to-cyan-500/20 text-blue-300 border-blue-500/30' };
      case 'geekvape':
        return { tag: 'Aegis IP68 Tri-Proof', color: 'from-orange-500/20 to-red-500/20 text-orange-300 border-orange-500/30' };
      case 'geek bar':
        return { tag: 'Pulse 15k Smart', color: 'from-purple-500/20 to-pink-500/20 text-purple-300 border-purple-500/30' };
      case 'elfbar':
        return { tag: 'Turbo Mesh', color: 'from-teal-500/20 to-emerald-500/20 text-teal-300 border-teal-500/30' };
      case 'waka':
        return { tag: 'Dual Mesh 10k', color: 'from-cyan-500/20 to-sky-500/20 text-cyan-300 border-cyan-500/30' };
      case 'wick \'n\' vape':
        return { tag: 'Cotton Bacon', color: 'from-rose-500/20 to-amber-500/20 text-rose-300 border-rose-500/30' };
      default:
        return { tag: 'Authentic Import', color: 'from-neutral-800 to-neutral-900 text-neutral-300 border-neutral-700' };
    }
  };

  const getCategoryTitle = () => {
    switch (activeCategory) {
      case 'nicsalts':
        return 'Top Nic Salt Brands';
      case 'freebase':
        return 'Top Freebase Brands';
      case 'device':
        return 'Pod & Mod Hardware Brands';
      case 'coils-cartridge':
        return 'Pod & Coil Series by Brand';
      case 'disposable':
        return 'Disposable Puff Brands';
      case 'cotton':
        return 'Wicking Cotton Brands';
      default:
        return 'Browse by Popular Brands';
    }
  };

  if (!brandsList || brandsList.length <= 1) return null;

  return (
    <div id="brand-sub-bar" className="w-full bg-neutral-950/80 border-b border-neutral-800/80 py-3">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 mb-2">
          <div className="flex items-center gap-2">
            <Tag className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-300">
              {getCategoryTitle()}
            </span>
            <span className="text-[11px] text-neutral-500 font-mono">
              ({brandsList.length - 1} brands available)
            </span>
          </div>

          {selectedBrand !== 'all' && (
            <button
              onClick={() => onSelectBrand('all')}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-400 hover:text-amber-300 transition-colors cursor-pointer self-start md:self-auto"
            >
              <X className="w-3 h-3" />
              Reset Brand Filter
            </button>
          )}
        </div>

        {/* Scrollable Brand Chips Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-none scroll-smooth">
          {brandsList.map(({ brand, count }) => {
            const isSelected = selectedBrand.toLowerCase() === brand.toLowerCase();
            const isAll = brand === 'all';
            const details = getBrandDetails(brand);

            return (
              <button
                key={brand}
                id={`brand-chip-${brand.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                onClick={() => onSelectBrand(brand)}
                className={`group flex-shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer border ${
                  isSelected
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-black border-amber-400 shadow-lg shadow-amber-500/20 scale-[1.02]'
                    : 'bg-neutral-900/90 text-neutral-300 border-neutral-800 hover:border-neutral-700 hover:bg-neutral-800 hover:text-white'
                }`}
              >
                {/* Brand Name */}
                <span className="capitalize tracking-tight">
                  {isAll ? 'All Brands' : brand}
                </span>

                {/* Count Badge */}
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                    isSelected
                      ? 'bg-black/30 text-black'
                      : 'bg-neutral-800 text-amber-400 group-hover:bg-neutral-700'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
