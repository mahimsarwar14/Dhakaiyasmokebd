import React from 'react';
import { Tag, ArrowRight, Zap } from 'lucide-react';
import { SiteLayoutConfig } from '../config/layoutConfig';

interface AnnouncementBarProps {
  config: SiteLayoutConfig['announcementBar'];
  onOpenCoupon?: () => void;
}

export const AnnouncementBar: React.FC<AnnouncementBarProps> = ({ config, onOpenCoupon }) => {
  if (!config.enabled) return null;

  return (
    <aside aria-label="Announcement" className="bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 text-black py-2 px-3 text-xs font-semibold shadow-md relative z-40">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 mx-auto sm:mx-0">
          <span className="inline-flex items-center gap-1 bg-black text-amber-400 text-[10px] font-black uppercase px-2 py-0.5 rounded-full tracking-wider shadow-sm">
            <Zap className="w-3 h-3 fill-current" />
            {config.badgeText}
          </span>
          <p className="text-[11px] sm:text-xs font-bold text-neutral-950 flex items-center gap-1.5">
            <span>{config.message}</span>
            {config.promoCodeHighlight && (
              <span className="bg-neutral-950 text-amber-400 px-1.5 py-0.5 rounded font-mono font-black text-[11px] tracking-wider border border-amber-300/40">
                {config.promoCodeHighlight}
              </span>
            )}
          </p>
        </div>

        {config.promoCodeHighlight && (
          <button
            onClick={onOpenCoupon}
            className="hidden sm:inline-flex items-center gap-1 text-[11px] font-black uppercase text-black hover:text-white transition-colors bg-white/30 hover:bg-black/70 px-2.5 py-0.5 rounded-full cursor-pointer ml-auto"
          >
            <Tag className="w-3 h-3" />
            Use Code
            <ArrowRight className="w-3 h-3" />
          </button>
        )}
      </div>
    </aside>
  );
};
