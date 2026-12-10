import React from 'react';
import {
  ArrowUpRight,
  Clock,
  ShieldCheck,
  Tag,
  Sparkles
} from 'lucide-react';
import {
  DEFAULT_VISUAL_TWEAKS,
  VisualTweaksConfig
} from '../config/layoutConfig';

interface LuxuryHeroProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  onExploreClick: () => void;
  deviceImageUrl?: string;
  smokeImageUrl?: string;
  visualTweaks?: VisualTweaksConfig;
  isMobile?: boolean;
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
  smokeImageUrl = '/hero-smoke.jpeg',
  visualTweaks = DEFAULT_VISUAL_TWEAKS,
  isMobile = false
}) => {
  const deviceScale = isMobile
    ? visualTweaks.heroDeviceScaleMobile
    : visualTweaks.heroDeviceScaleDesktop;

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
          <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
            {/* Warm Champagne Backlight */}
            <div className="absolute left-1/2 -translate-x-1/2 bottom-6 md:left-auto md:translate-x-0 md:right-[6%] md:top-1/2 md:-translate-y-1/2 w-80 h-80 sm:w-[460px] sm:h-[460px] rounded-full bg-[#E5B85B]/15 blur-[95px]" />

            {/* Pattern A: Sculpted Curling Smoke Tendrils (SVG Turbulence + Multi-Lobe Vapor) */}
            <div
              className="absolute inset-0 mix-blend-screen transition-opacity duration-150"
              style={{
                filter: 'url(#dhakaiya-vapor-pattern)',
                opacity: Math.min(1, visualTweaks.heroSmokeOpacity + 0.35)
              }}
            >
              {/* Sweeping Plume — under device on mobile, upper-right on desktop */}
              <div
                className="smoke-rise-mobile absolute left-1/2 -translate-x-1/2 bottom-[-10%] md:left-auto md:translate-x-0 md:right-[-4%] md:top-[2%] md:bottom-auto w-80 h-72 sm:w-[460px] sm:h-[420px] rounded-[45%_55%_62%_38%/52%_40%_60%_48%] blur-[16px]"
                style={{
                  background:
                    'radial-gradient(circle at 42% 48%, rgba(255, 242, 210, 0.78) 0%, rgba(229, 184, 91, 0.42) 48%, transparent 76%)'
                }}
              />

              {/* Rolling Lower Smoke Billow */}
              <div
                className="smoke-rise-mobile-alt absolute right-[-8%] bottom-[-14%] md:right-[8%] md:bottom-[-8%] w-96 h-64 sm:w-[520px] sm:h-[360px] rounded-[60%_40%_45%_55%/45%_58%_42%_55%] blur-[20px]"
                style={{
                  background:
                    'radial-gradient(ellipse at 55% 50%, rgba(247, 223, 158, 0.65) 0%, rgba(200, 148, 54, 0.32) 52%, transparent 78%)'
                }}
              />

              {/* Rising Threading Wisp */}
              <div
                className="smoke-layer-3 absolute left-[18%] bottom-[4%] md:left-auto md:right-[18%] md:top-[12%] md:bottom-auto w-64 h-72 sm:w-[360px] sm:h-[400px] rounded-[38%_62%_54%_46%/60%_36%_64%_40%] blur-[14px]"
                style={{
                  background:
                    'radial-gradient(circle at 50% 45%, rgba(255, 250, 238, 0.7) 0%, rgba(229, 184, 91, 0.28) 50%, transparent 76%)'
                }}
              />
            </div>

            {/* Pattern B: Textured Smoke Layer (anchored under device on mobile, drifting up) */}
            <img
              src={smokeImageUrl}
              alt=""
              aria-hidden="true"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              style={{
                opacity: visualTweaks.heroSmokeOpacity,
                transform: `scale(${visualTweaks.heroSmokeScale ?? 1})`,
                ...(isMobile ? { bottom: `${visualTweaks.heroSmokeBottomMobile}%` } : {})
              }}
              className="smoke-rise-mobile absolute left-1/2 -translate-x-1/2 md:left-auto md:translate-x-0 md:right-[-6%] md:top-[-12%] md:bottom-auto w-[440px] sm:w-[640px] lg:w-[760px] max-w-none mix-blend-screen brightness-105 select-none transition-all duration-150"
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

              <div
                className="relative z-20 transition-transform duration-150"
                style={{
                  transform: `translateY(${visualTweaks.heroDeviceOffsetY ?? 0}px) scale(${deviceScale})`
                }}
              >
                <img
                  src={deviceImageUrl}
                  alt="Flagship Luxury Pod Device"
                  className="animate-float-device w-64 sm:w-80 md:w-[440px] lg:w-[500px] max-w-none object-contain drop-shadow-[0_32px_50px_rgba(0,0,0,0.95)] select-none pointer-events-none"
                />
              </div>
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
