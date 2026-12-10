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
  const initials =
    nameParts
      .slice(0, 2)
      .map((p) => p[0] || '')
      .join('')
      .toUpperCase() || 'DS';

  const iconSizes = {
    xs: 'w-8 h-8',
    sm: 'w-10 h-10',
    md: 'w-11 h-11 sm:w-12 sm:h-12',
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
      <span className="font-black text-[#09090B] tracking-tighter text-sm sm:text-base">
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
      className={`${emblemClass} rounded-xl bg-white/95 p-0.5 sm:p-1 flex items-center justify-center overflow-hidden shadow-[0_0_18px_rgba(229,184,91,0.18)] ring-1 ring-[#E5B85B]/45 select-none`}
    >
      {renderLogoVisual()}
    </div>
  );

  // Full Stacked Layout (Hero / About / Modals / Receipts / Splash)
  if (variant === 'full') {
    return (
      <div className={`flex flex-col items-center text-center ${className}`}>
        <div className={`${fullImageSizes[size]} relative mb-2.5 flex items-center justify-center`}>
          <div className="w-full h-full rounded-2xl bg-white/95 p-2 shadow-[0_0_30px_rgba(229,184,91,0.2)] ring-2 ring-[#E5B85B]/45 flex items-center justify-center overflow-hidden">
            {renderLogoVisual()}
          </div>
        </div>

        {showTagline && (
          <div className="flex items-center gap-2 mt-1.5">
            <span className="w-4 sm:w-6 h-[1px] bg-gradient-to-r from-transparent via-[#E5B85B]/70 to-[#E5B85B] rounded-full" />
            <span
              className={`font-semibold tracking-[0.22em] text-neutral-300 uppercase ${textSizes[size].sub}`}
            >
              {tagline}
            </span>
            <span className="w-4 sm:w-6 h-[1px] bg-gradient-to-l from-transparent via-[#E5B85B]/70 to-[#E5B85B] rounded-full" />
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
      <div
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#111114]/90 border border-[#E5B85B]/30 ${className}`}
      >
        <div className="w-7 h-7 flex-shrink-0">
          <LogoEmblem />
        </div>
        <div className="flex flex-col">
          <span className="text-xs font-black tracking-wide leading-none text-white">
            {firstWord}{' '}
            {restWords && (
              <span className="bg-gradient-to-r from-[#F7DF9E] via-[#E5B85B] to-[#C89436] bg-clip-text text-transparent">
                {restWords}
              </span>
            )}
          </span>
          <span className="text-[8px] text-neutral-400 tracking-widest uppercase leading-none mt-1">
            {tagline}
          </span>
        </div>
      </div>
    );
  }

  // Horizontal Header Layout (Navbar, Topbars, Footer) - Default
  return (
    <div className={`flex items-center gap-2.5 sm:gap-3 group select-none ${className}`}>
      <div
        className={`${iconSizes[size]} flex-shrink-0 relative flex items-center justify-center transition-transform duration-300 group-hover:scale-105`}
      >
        <LogoEmblem />
      </div>

      <div className="flex flex-col text-left justify-center">
        <div className="flex items-center gap-2 leading-none">
          <span className="font-black tracking-tight text-white font-sans text-base sm:text-lg md:text-xl">
            {firstWord}
            {restWords && (
              <span className="bg-gradient-to-r from-[#F7DF9E] via-[#E5B85B] to-[#C89436] bg-clip-text text-transparent ml-1.5">
                {restWords}
              </span>
            )}
          </span>
          <span className="hidden sm:inline-block px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.18em] bg-white/[0.05] text-[#F3D28B] rounded-full border border-[#E5B85B]/35">
            VAPE STORE BD
          </span>
        </div>

        {showTagline && (
          <div className="flex items-center gap-1.5 mt-1 text-[9px] sm:text-[10px] text-neutral-400 font-medium tracking-[0.16em] uppercase">
            <span className="w-2.5 h-[1px] bg-[#E5B85B]/60" />
            <span>{tagline}</span>
            <span className="w-2.5 h-[1px] bg-[#E5B85B]/60" />
          </div>
        )}
      </div>
    </div>
  );
};
