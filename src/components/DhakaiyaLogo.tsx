import React, { useState, useEffect } from 'react';

interface DhakaiyaLogoProps {
  variant?: 'full' | 'horizontal' | 'icon' | 'badge';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showTagline?: boolean;
  logoUrl?: string;
  storeName?: string;
  tagline?: string;
}

export const DEFAULT_LOGO_SRC = '/assets/aistudio/Untitled_design_2e12c227.png';

export const DhakaiyaLogo: React.FC<DhakaiyaLogoProps> = ({
  variant = 'horizontal',
  size = 'md',
  className = '',
  showTagline = true,
  logoUrl,
  storeName = 'Dhakaiya Smoke',
  tagline = 'YOUR TRUSTED VAPE SHOP'
}) => {
  const customLogo = logoUrl?.trim() || '';
  const [imgSrc, setImgSrc] = useState<string>(customLogo || DEFAULT_LOGO_SRC);
  const [showMonogram, setShowMonogram] = useState(false);

  useEffect(() => {
    setImgSrc(customLogo || DEFAULT_LOGO_SRC);
    setShowMonogram(false);
  }, [customLogo]);

  const handleLogoError = () => {
    if (imgSrc !== DEFAULT_LOGO_SRC) {
      setImgSrc(DEFAULT_LOGO_SRC);
    } else {
      setShowMonogram(true);
    }
  };

  const nameParts = (storeName || 'Dhakaiya Smoke').trim().split(/\s+/);
  const firstWord = (nameParts[0] || 'DHAKAIYA').toUpperCase();
  const restWords = nameParts.slice(1).join(' ').toUpperCase();
  const initials = nameParts
    .slice(0, 2)
    .map((p) => p[0] || '')
    .join('')
    .toUpperCase() || 'DS';

  // Dimensions based on size
  const iconSizes = {
    xs: 'w-8 h-8',
    sm: 'w-10 h-10',
    md: 'w-12 h-12',
    lg: 'w-20 h-20',
    xl: 'w-40 h-40 sm:w-48 sm:h-48'
  };

  const fullImageSizes = {
    xs: 'w-14 h-14',
    sm: 'w-20 h-20',
    md: 'w-24 h-24',
    lg: 'w-32 h-32',
    xl: 'w-44 h-44 sm:w-52 sm:h-52'
  };

  const textSizes = {
    xs: { main: 'text-xs', sub: 'text-[8px]' },
    sm: { main: 'text-sm sm:text-base', sub: 'text-[9px]' },
    md: { main: 'text-base sm:text-lg', sub: 'text-[10px]' },
    lg: { main: 'text-xl sm:text-2xl', sub: 'text-xs' },
    xl: { main: 'text-3xl sm:text-4xl', sub: 'text-sm tracking-widest' }
  };

  const renderLogoVisual = () =>
    showMonogram ? (
      <span className="font-black text-neutral-950 tracking-tighter text-sm sm:text-base">
        {initials}
      </span>
    ) : (
      <img
        src={imgSrc}
        alt={`${storeName} Logo`}
        onError={handleLogoError}
        className="w-full h-full object-contain"
        draggable={false}
      />
    );

  const LogoEmblem = ({ emblemClass = 'w-full h-full' }: { emblemClass?: string }) => (
    <div
      className={`${emblemClass} rounded-xl bg-white/95 p-0.5 sm:p-1 flex items-center justify-center overflow-hidden shadow-md ring-1 ring-amber-500/40 select-none`}
    >
      {renderLogoVisual()}
    </div>
  );

  // Full Stacked Layout (Hero / About / Modals / Receipts / Splash)
  if (variant === 'full') {
    return (
      <div className={`flex flex-col items-center text-center ${className}`}>
        <div className={`${fullImageSizes[size]} relative mb-2 flex items-center justify-center`}>
          <div className="w-full h-full rounded-2xl bg-white/95 p-2 shadow-xl ring-2 ring-amber-500/40 flex items-center justify-center overflow-hidden">
            {renderLogoVisual()}
          </div>
        </div>

        {/* Subtitle Banner */}
        {showTagline && (
          <div className="flex items-center gap-2 mt-1.5 opacity-90">
            <span className="w-4 sm:w-6 h-[1.5px] bg-gradient-to-r from-transparent via-amber-400 to-amber-500 rounded-full" />
            <span className={`font-semibold tracking-[0.2em] text-amber-300 uppercase ${textSizes[size].sub}`}>
              {tagline}
            </span>
            <span className="w-4 sm:w-6 h-[1.5px] bg-gradient-to-l from-transparent via-amber-400 to-amber-500 rounded-full" />
          </div>
        )}
      </div>
    );
  }

  // Icon Only
  if (variant === 'icon') {
    return (
      <div className={`${iconSizes[size]} ${className} relative flex items-center justify-center`}>
        <LogoEmblem />
      </div>
    );
  }

  // Badge / Compact Pill
  if (variant === 'badge') {
    return (
      <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-neutral-900/90 border border-amber-500/30 ${className}`}>
        <div className="w-7 h-7 flex-shrink-0">
          <LogoEmblem />
        </div>
        <div className="flex flex-col">
          <span className="text-xs font-bold text-amber-400 font-sans tracking-wide leading-none">
            {storeName.toUpperCase()}
          </span>
          <span className="text-[8px] text-neutral-400 tracking-wider uppercase leading-none mt-0.5">
            {tagline}
          </span>
        </div>
      </div>
    );
  }

  // Horizontal Header Layout (Navbar, Topbars, Footer) - Default
  return (
    <div className={`flex items-center gap-2.5 sm:gap-3 group select-none ${className}`}>
      <div className={`${iconSizes[size]} flex-shrink-0 relative flex items-center justify-center transition-transform duration-300 group-hover:scale-105`}>
        <LogoEmblem />
      </div>

      <div className="flex flex-col text-left justify-center">
        <div className="flex items-center gap-1.5 leading-none">
          <span className="font-extrabold tracking-tight text-white font-sans text-base sm:text-lg md:text-xl">
            {firstWord}
            {restWords && (
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 ml-1">
                {restWords}
              </span>
            )}
          </span>
          <span className="hidden sm:inline-block px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-widest bg-gradient-to-r from-amber-500/20 to-amber-600/10 text-amber-300 rounded border border-amber-500/30">
            VAPE BD
          </span>
        </div>

        {showTagline && (
          <div className="flex items-center gap-1 mt-1 text-[9px] sm:text-[10px] text-amber-400/90 font-medium tracking-wider uppercase">
            <span className="text-amber-500">—</span>
            <span>{tagline}</span>
            <span className="text-amber-500">—</span>
          </div>
        )}
      </div>
    </div>
  );
};
