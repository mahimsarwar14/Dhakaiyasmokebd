import React from 'react';
import {
  ArrowUpRight,
  Clock,
  ShieldCheck,
  Tag,
  Sparkles
} from 'lucide-react';

interface LuxuryHeroProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  onExploreClick: () => void;
  deviceImageUrl?: string;
  smokeImageUrl?: string;
}

const CATEGORY_PILLS = [
  { id: 'all', label: 'All Products' },
  { id: 'nicsalts', label: 'Nicsalts' },
  { id: 'freebase', label: 'Freebase' },
  { id: 'disposable', label: 'Disposables' },
  { id: 'device', label: 'Devices' },
  { id: 'coils-cartridge', label: 'Coils & Pods' },
  { id: 'cotton', label: 'Cotton' }
];

export const LuxuryHero: React.FC<LuxuryHeroProps> = ({
  selectedCategory,
  onSelectCategory,
  onExploreClick,
  deviceImageUrl = '/hero-device.png',
  smokeImageUrl = '/hero-smoke.jpg'
}) => {
  return (
    <section className="relative overflow-hidden bg-[#09090B] text-white pt-4 pb-6 px-4">
      {/* Hidden SVG Fractal-Noise Filter for curling smoke wisps */}
      <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
        <defs>
          <filter
            id="luxury-smoke-filter"
            x="-30%"
            y="-30%"
            width="160%"
            height="160%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.012 0.018"
              numOctaves="4"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="90"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <div className="max-w-6xl mx-auto space-y-5">
        {/* === CINEMATIC HERO STAGE === */}
        <div className="relative rounded-3xl overflow-hidden border border-[#E5B85B]/25 bg-gradient-to-br from-[#14120F] via-[#0B0B0D] to-[#09090B] px-6 py-8 sm:px-10 sm:py-12 lg:px-14 lg:py-14 shadow-2xl">
          {/* Content Grid */}
          <div className="relative z-10 grid grid-cols-12 items-center gap-4 sm:gap-6">
            {/* Left Copy */}
            <div className="col-span-12 md:col-span-6 relative z-30 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.05] border border-[#E5B85B]/35 text-[#F3D28B] text-[10px] sm:text-xs font-bold tracking-[0.2em] uppercase">
                <Sparkles className="w-3.5 h-3.5 text-[#E5B85B]" />
                <span>Dhaka&apos;s Flagship Vape Boutique</span>
              </div>

              <h1 className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-[84px] font-black uppercase leading-[0.94] tracking-wide">
                <span className="block text-white">Authentic Vapes,</span>
                <span className="block bg-gradient-to-r from-[#F7DF9E] via-[#E5B85B] to-[#C89436] bg-clip-text text-transparent">
                  Luxury Flavors,
                </span>
                <span className="block text-white">Instant Dhaka</span>
                <span className="block text-white">Delivery.</span>
              </h1>

              <p className="text-xs sm:text-sm md:text-base text-neutral-300 max-w-lg leading-relaxed">
                100% factory-sealed devices, signature US/UK e-liquids, and express 2–4 hour
                doorstep delivery across Dhaka.
              </p>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={onExploreClick}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 sm:px-8 sm:py-4 rounded-full bg-gradient-to-r from-[#F2CA7B] via-[#DFAC50] to-[#C78F2F] hover:brightness-110 text-black font-black text-xs sm:text-sm md:text-base tracking-wide shadow-[0_0_32px_rgba(229,184,91,0.38)] transition-all active:scale-95 cursor-pointer"
                >
                  <span>Explore Collection</span>
                  <ArrowUpRight className="w-5 h-5 stroke-[2.5]" />
                </button>
              </div>
            </div>

            {/* Right Live Floating Device + Anchored Smoke Directly Behind It */}
            <div className="col-span-12 md:col-span-6 flex items-center justify-center relative min-h-[300px] sm:min-h-[400px] md:min-h-[460px] overflow-visible">
              {/* LAYER 0 (Bottom): Soft Champagne Backlight Blur */}
              <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-0 w-72 h-72 sm:w-[440px] sm:h-[440px] rounded-full bg-[#E5B85B]/18 blur-[95px]" />

              {/* LAYER 1 (Middle — ABOVE the blur, DIRECTLY BEHIND the device): Live Smoke */}
              <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-visible">
                {/* Smoke Texture Layer 1 */}
                <img
                  src={smokeImageUrl}
                  alt=""
                  aria-hidden="true"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                  className="smoke-layer-1 absolute w-[420px] sm:w-[580px] lg:w-[680px] max-w-none mix-blend-screen opacity-85 select-none"
                />

                {/* Smoke Texture Layer 2 (Flipped & Counter-Drifting) */}
                <img
                  src={smokeImageUrl}
                  alt=""
                  aria-hidden="true"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                  className="smoke-layer-2 absolute w-[380px] sm:w-[520px] lg:w-[620px] max-w-none mix-blend-screen opacity-65 -scale-x-100 select-none"
                />

                {/* Built-in SVG Curling Vapor Wisps (always visible directly behind device) */}
                <div
                  className="absolute inset-0 flex items-center justify-center mix-blend-screen opacity-90"
                  style={{ filter: 'url(#luxury-smoke-filter)' }}
                >
                  <div
                    className="smoke-layer-1 absolute w-72 h-72 sm:w-[420px] sm:h-[420px] rounded-full blur-[20px]"
                    style={{
                      background:
                        'radial-gradient(ellipse at 50% 50%, rgba(255, 240, 205, 0.72) 0%, rgba(229, 184, 91, 0.36) 45%, transparent 72%)'
                    }}
                  />
                  <div
                    className="smoke-layer-3 absolute w-64 h-64 sm:w-[360px] sm:h-[360px] rounded-full blur-[18px]"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(255, 248, 232, 0.62) 0%, rgba(199, 143, 47, 0.25) 50%, transparent 75%)'
                    }}
                  />
                </div>
              </div>

              {/* Soft Ground Shadow under Device */}
              <div className="pointer-events-none absolute bottom-1 z-10 w-44 sm:w-64 h-6 rounded-full bg-black/85 blur-2xl" />

              {/* LAYER 2 (Top): Floating Flagship Device */}
              <img
                src={deviceImageUrl}
                alt="Flagship Luxury Pod Device"
                className="animate-float-device relative z-20 w-64 sm:w-80 md:w-[440px] lg:w-[500px] max-w-none object-contain drop-shadow-[0_32px_50px_rgba(0,0,0,0.95)] select-none pointer-events-none"
              />
            </div>
          </div>
        </div>

        {/* === 3 FROSTED GLASSMORPHIC TRUST BADGES === */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
          <div className="rounded-2xl bg-white/[0.04] backdrop-blur-md border border-[#E5B85B]/30 p-3 sm:p-4 text-center space-y-1.5 shadow-lg">
            <div className="w-8 h-8 mx-auto rounded-xl bg-[#E5B85B]/10 border border-[#E5B85B]/25 flex items-center justify-center text-[#E8C170]">
              <Clock className="w-4 h-4" />
            </div>
            <p className="text-[11px] sm:text-sm font-extrabold text-[#F3D28B] leading-tight">
              2-4 Hours
            </p>
            <p className="text-[10px] sm:text-xs text-neutral-300 leading-tight">
              Dhaka Express
            </p>
          </div>

          <div className="rounded-2xl bg-white/[0.04] backdrop-blur-md border border-white/10 p-3 sm:p-4 text-center space-y-1.5 shadow-lg">
            <div className="w-8 h-8 mx-auto rounded-xl bg-[#E5B85B]/10 border border-[#E5B85B]/20 flex items-center justify-center text-[#E8C170]">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <p className="text-[11px] sm:text-sm font-extrabold text-[#F3D28B] leading-tight">
              100% Authentic
            </p>
            <p className="text-[10px] sm:text-xs text-neutral-300 leading-tight">
              Scratch QR
            </p>
          </div>

          <div className="rounded-2xl bg-white/[0.04] backdrop-blur-md border border-white/10 p-3 sm:p-4 text-center space-y-1.5 shadow-lg">
            <div className="w-8 h-8 mx-auto rounded-xl bg-[#E5B85B]/10 border border-[#E5B85B]/20 flex items-center justify-center text-[#E8C170]">
              <Tag className="w-4 h-4" />
            </div>
            <p className="text-[11px] sm:text-sm font-extrabold text-[#F3D28B] leading-tight">
              bKash / Bank
            </p>
            <p className="text-[10px] sm:text-xs text-neutral-300 leading-tight">
              Easy COD
            </p>
          </div>
        </div>

        {/* === HORIZONTAL LUXURY CATEGORY PILLS === */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {CATEGORY_PILLS.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`flex-shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-[#E5B85B]/15 border-[#E5B85B] text-[#F5D38E] shadow-[0_0_15px_rgba(229,184,91,0.2)]'
                    : 'bg-white/[0.03] border-white/10 text-neutral-300 hover:border-white/25 hover:text-white'
                }`}
              >
                {isActive && <Sparkles className="w-3.5 h-3.5 text-[#E5B85B]" />}
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
