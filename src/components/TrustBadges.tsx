import React from 'react';
import { ShieldCheck, Truck, Package, Headphones, BadgePercent, Sparkles } from 'lucide-react';
import { SiteLayoutConfig } from '../config/layoutConfig';

interface TrustBadgesProps {
  config: SiteLayoutConfig['trustBadges'];
}

export const TrustBadges: React.FC<TrustBadgesProps> = ({ config }) => {
  if (!config.enabled || !config.items || config.items.length === 0) return null;

  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case 'shield-check':
        return <ShieldCheck className="w-6 h-6 text-amber-400" />;
      case 'truck':
        return <Truck className="w-6 h-6 text-amber-400" />;
      case 'package':
        return <Package className="w-6 h-6 text-amber-400" />;
      case 'headphones':
        return <Headphones className="w-6 h-6 text-amber-400" />;
      case 'badge-percent':
        return <BadgePercent className="w-6 h-6 text-amber-400" />;
      default:
        return <Sparkles className="w-6 h-6 text-amber-400" />;
    }
  };

  return (
    <section aria-label="Trust & Guarantees" className="border-y border-neutral-800/80 bg-neutral-900/30 py-8 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {config.items.map((item) => (
          <div
            key={item.id}
            className="flex items-start gap-3.5 p-4 rounded-2xl bg-neutral-900/60 border border-neutral-800/80 hover:border-amber-500/30 transition-all duration-200 shadow-sm"
          >
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 flex-shrink-0">
              {renderIcon(item.icon)}
            </div>
            <div>
              <h4 className="text-sm font-bold text-white mb-0.5">{item.title}</h4>
              <p className="text-xs text-neutral-400 leading-relaxed">{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
