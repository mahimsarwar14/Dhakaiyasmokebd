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
  smokeImageUrl = '/hero-smoke.jpeg'
}) => {
  return (
    <section className="relative overflow-hidden bg-[#09090B] text-white pt-4 pb-6 px-4">
      {/* Organic Vapor Turbulence Filter (shapes soft mist into curling smoke tendrils) */}
      <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
        <defs>
          <filter
            id="dhakaiya-vapor-pattern"
            x="-35%"
            y="-35%"
            width="170%"
            height="170%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.008 0.015"
              numOctaves="5"
              seed="19"
              result="turbulence"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="turbulence"
              scale="115"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <div className="max-w-6xl mx-auto space-y-5">
        {/* === CINEMATIC HERO STAGE === */}
        <div className="relative rounded-3xl overflow-hidden border border-[#E5B85B]/25 bg-gradient-to-br from-[#14120F] via-[#0B0B0D] to-[#09090B] px-6 py-8 sm:px-10 sm:py-12 lg:px-14 lg:py-14 shadow-2xl">
          {/* === LIVE SMOKE PATTERN & ANIMATION BEHIND DEVICE === */}
          <div
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
            style={{
              WebkitMaskImage:
                'radial-gradient(ellipse 68% 82% at 70% 50%, rgba(0,0,0,1) 30%, rgba(0,0,0,0.6) 65%, transparent 92%)',
              maskImage:
                'radial-gradient(ellipse 68% 82% at 70% 50%, rgba(0,0,0,1) 30%, rgba(0,0,0,0.6) 65%, transparent 92%)'
            }}
          >
            {/* Warm Champagne Backlight */}
            <div className="absolute right-[6%] top-1/2 -translate-y-1/2 w-80 h-80 sm:w-[460px] sm:h-[460px] rounded-full bg-[#E5B85B]/15 blur-[95px]" />

            {/* Pattern A: Sculpted Curling Smoke Tendrils (SVG Turbulence + Multi-Lobe Vapor) */}
            <div
              className="absolute inset-0 mix-blend-screen opacity-85"
              style={{ filter: 'url(#dhakaiya-vapor-pattern)' }}
            >
              {/* Sweeping Upper-Right Plume */}
              <div
                className="smoke-layer-1 absolute right-[-4%] top-[2%] w-80 h-72 sm:w-[460px] sm:h-[420px] rounded-[45%_55%_62%_38%/52%_40%_60%_48%] blur-[16px]"
                style={{
                  background:
                    'radial-gradient(circle at 42% 48%, rgba(255, 242, 210, 0.78) 0%, rgba(229, 184, 91, 0.42) 48%, transparent 76%)'
                }}
              />

              {/* Rolling Lower-Center Smoke Billow */}
              <div
                className="smoke-layer-2 absolute right-[8%] bottom-[-8%] w-96 h-64 sm:w-[520px] sm:h-[360px] rounded-[60%_40%_45%_55%/45%_58%_42%_55%] blur-[20px]"
                style={{
                  background:
                    'radial-gradient(ellipse at 55% 50%, rgba(247, 223, 158, 0.65) 0%, rgba(200, 148, 54, 0.32) 52%, transparent 78%)'
                }}
              />

              {/* Rising Threading Wisp */}
              <div
                className="smoke-layer-3 absolute right-[18%] top-[12%] w-64 h-72 sm:w-[360px] sm:h-[400px] rounded-[38%_62%_54%_46%/60%_36%_64%_40%] blur-[14px]"
                style={{
                  background:
                    'radial-gradient(circle at 50% 45%, rgba(255, 250, 238, 0.7) 0%, rgba(229, 184, 91, 0.28) 50%, transparent 76%)'
                }}
              />
            </div>

            {/* Pattern B: Textured Smoke Layer (blended softly with edge fade) */}
            <img
              src={smokeImageUrl}
              alt=""
              aria-hidden="true"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              className="smoke-layer-2 absolute right-[-6%] top-[-12%] w-[440px] sm:w-[640px] lg:w-[760px] max-w-none mix-blend-screen opacity-45 brightness-105 select-none"
            />
          </div>

          {/* Left Dark Vignette so Headline & Body Copy Stay Razor-Sharp */}
          <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-[#09090B] via-[#09090B]/70 via-42% to-transparent" />

          {/* Content Grid */}
          <div className="relative z-10 grid grid-cols-12 items-center gap-4 sm:gap-6">
            {/* Left Copy */}
            <div className="col-span-12 md:col-span-6 relative z-20 space-y-5">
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

            {/* Right Live Floating Device */}
            <div className="col-span-12 md:col-span-6 flex items-center justify-center relative min-h-[300px] sm:min-h-[400px] md:min-h-[460px]">
              {/* Soft ground shadow */}
              <div className="pointer-events-none absolute bottom-1 z-10 w-44 sm:w-64 h-6 rounded-full bg-black/85 blur-2xl" />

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
          {/* === CRISP LIVE BILLOWING SMOKE (UNDER DEVICE ON MOBILE, DRIFTING UP) === */}
          <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            {/* Primary Smoke Plume — anchored lower on phone so it sits under the devices */}
            <img
              src={smokeImageUrl}
              alt=""
              aria-hidden="true"
              className="smoke-rise-mobile md:smoke-layer-1 absolute left-1/2 -translate-x-1/2 bottom-[-18%] md:left-auto md:translate-x-0 md:right-[-8%] md:top-[-15%] w-[440px] sm:w-[620px] lg:w-[860px] max-w-none mix-blend-screen brightness-110 contrast-125 select-none"
            />

            {/* Secondary Counter-Drifting Smoke Plume */}
            <img
              src={smokeImageUrl}
              alt=""
              aria-hidden="true"
              className="smoke-rise-mobile-alt md:smoke-layer-2 absolute right-[-12%] bottom-[-24%] md:right-[0%] md:bottom-[-25%] w-[380px] sm:w-[560px] lg:w-[780px] max-w-none mix-blend-screen brightness-105 contrast-125 -scale-x-100 select-none"
            />
          </div>
