import React from 'react';
import { 
  Flame, 
  Droplet, 
  Smartphone, 
  Sparkles, 
  Layers, 
  PackageCheck, 
  Feather, 
  ShoppingBag,
  MessageSquareHeart,
  LayoutGrid
} from 'lucide-react';
import { ProductCategory } from '../types';
import { SiteLayoutConfig } from '../config/layoutConfig';

interface CategoryNavProps {
  activeCategory: ProductCategory;
  onSelectCategory: (category: ProductCategory) => void;
  counts: Record<string, number>;
  categoryLabels?: SiteLayoutConfig['categoryLabels'];
  showCounts?: boolean;
}

export const CategoryNav: React.FC<CategoryNavProps> = ({
  activeCategory,
  onSelectCategory,
  counts,
  categoryLabels,
  showCounts = true
}) => {
  const items: { id: ProductCategory; label: string; sub: string; icon: React.ReactNode; color: string }[] = [
    {
      id: 'all',
      label: categoryLabels?.all?.label || 'All Products',
      sub: categoryLabels?.all?.sub || 'Everything',
      icon: <LayoutGrid className="w-5 h-5" />,
      color: 'from-neutral-700 to-neutral-800'
    },
    {
      id: 'nicsalts',
      label: categoryLabels?.nicsalts?.label || 'Nicsalts',
      sub: categoryLabels?.nicsalts?.sub || '20-50mg Salt',
      icon: <Flame className="w-5 h-5" />,
      color: 'from-amber-500 to-red-600'
    },
    {
      id: 'freebase',
      label: categoryLabels?.freebase?.label || 'Freebase',
      sub: categoryLabels?.freebase?.sub || '60/100ml 70/30',
      icon: <Droplet className="w-5 h-5" />,
      color: 'from-blue-500 to-indigo-600'
    },
    {
      id: 'device',
      label: categoryLabels?.device?.label || 'Devices',
      sub: categoryLabels?.device?.sub || 'Pods & Mods',
      icon: <Smartphone className="w-5 h-5" />,
      color: 'from-purple-500 to-pink-600'
    },
    {
      id: 'disposable',
      label: categoryLabels?.disposable?.label || 'Disposables',
      sub: categoryLabels?.disposable?.sub || '5k-15k Puffs',
      icon: <Sparkles className="w-5 h-5" />,
      color: 'from-emerald-500 to-teal-600'
    },
    {
      id: 'coils-cartridge',
      label: categoryLabels?.['coils-cartridge']?.label || 'Coils & Cartridges',
      sub: categoryLabels?.['coils-cartridge']?.sub || '0.4Ω - 1.2Ω Pods',
      icon: <Layers className="w-5 h-5" />,
      color: 'from-yellow-500 to-amber-600'
    },
    {
      id: 'cotton',
      label: categoryLabels?.cotton?.label || 'Wicking Cotton',
      sub: categoryLabels?.cotton?.sub || 'Bacon & Organic',
      icon: <Feather className="w-5 h-5" />,
      color: 'from-cyan-500 to-blue-600'
    },
    {
      id: 'order',
      label: categoryLabels?.order?.label || 'Quick Order',
      sub: categoryLabels?.order?.sub || 'bKash / Bank / COD',
      icon: <ShoppingBag className="w-5 h-5" />,
      color: 'from-rose-500 to-red-600'
    },
    {
      id: 'feedback',
      label: categoryLabels?.feedback?.label || 'Customer Feedback',
      sub: categoryLabels?.feedback?.sub || 'Verified Reviews',
      icon: <MessageSquareHeart className="w-5 h-5" />,
      color: 'from-emerald-600 to-green-700'
    }
  ];

  return (
    <section className="py-6 bg-neutral-900/40 border-b border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-neutral-400">
            Explore Categories
          </h2>
          <span className="text-xs text-neutral-500">
            Showing curated selections for Dhaka & BD
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2 sm:gap-3">
          {items.map((item) => {
            const isActive = activeCategory === item.id;
            const count = counts[item.id] || 0;

            return (
              <button
                key={item.id}
                id={`cat-nav-btn-${item.id}`}
                onClick={() => onSelectCategory(item.id)}
                className={`group flex flex-col items-center text-center p-2.5 sm:p-3 rounded-xl border transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-neutral-800 border-amber-500 shadow-md shadow-amber-500/10'
                    : 'bg-neutral-900/80 border-neutral-800 hover:border-neutral-700 hover:bg-neutral-800/60'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center mb-2 transition-transform duration-200 group-hover:scale-105 ${
                    isActive
                      ? `bg-gradient-to-br ${item.color} text-white shadow-md`
                      : 'bg-neutral-800 text-neutral-300 group-hover:text-amber-400'
                  }`}
                >
                  {item.icon}
                </div>

                <span className={`text-xs font-bold truncate w-full ${isActive ? 'text-amber-400' : 'text-neutral-200'}`}>
                  {item.label}
                </span>

                <span className="text-[10px] text-neutral-400 truncate w-full mt-0.5">
                  {showCounts && item.id !== 'order' && item.id !== 'feedback' && item.id !== 'all' ? (
                    `${count} items`
                  ) : (
                    item.sub
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
