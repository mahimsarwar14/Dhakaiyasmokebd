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
  deviceImageUrl = '/hero-device.png'
}) => {
  return (
    <section className="relative overflow-hidden bg-[#09090B] text-white pt-4 pb-6 px-4">
      <div className="max-w-6xl mx-auto space-y-5">
        {/* === CINEMATIC HERO STAGE === */}
        <div className="relative rounded-3xl overflow-hidden border border-amber-500/20 bg-gradient-to-br from-[#14120F] via-[#0B0B0D] to-[#09090B] px-5 py-7 sm:px-10 sm:py-12 shadow-2xl">
          {/* Live Animated Golden Smoke / Vapor Behind Device */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {/* Base ambient gold glow */}
            <div className="absolute -right-10 top-1/2 -translate-y-1/2 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-amber-500/20 blur-[90px]" />

            {/* Smoke Layer 1 */}
            <div
              className="smoke-layer-1 absolute right-[-10%] top-[5%] w-72 h-72 sm:w-[420px] sm:h-[420px] rounded-full blur-[65px]"
              style={{
                background:
                  'radial-gradient(circle at 40% 40%, rgba(235, 198, 120, 0.34), rgba(180, 130, 50, 0.14) 50%, transparent 75%)'
              }}
            />

            {/* Smoke Layer 2 */}
            <div
              className="smoke-layer-2 absolute right-[2%] bottom-[-15%] w-80 h-64 sm:w-[460px] sm:h-[360px] rounded-full blur-[75px]"
              style={{
                background:
                  'radial-gradient(circle at 60% 50%, rgba(255, 224, 155, 0.28), rgba(140, 100, 35, 0.1) 55%, transparent 78%)'
              }}
            />

            {/* Smoke Layer 3 (rising mist) */}
            <div
              className="smoke-layer-3 absolute right-[12%] top-[20%] w-52 h-52 sm:w-80 sm:h-80 rounded-full blur-[50px]"
              style={{
                background:
                  'radial-gradient(circle, rgba(245, 210, 135, 0.25) 0%, rgba(245, 158, 11, 0.06) 55%, transparent 75%)'
              }}
            />

            {/* Subtle dark vignette on left so text stays razor sharp */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#09090B]/95 via-[#09090B]/55 to-transparent" />
          </div>

          {/* Content Grid */}
          <div className="relative z-10 grid grid-cols-12 items-center gap-2 sm:gap-6">
            {/* Left Copy */}
            <div className="col-span-7 sm:col-span-7 space-y-4">
              <h1 className="text-[26px] sm:text-5xl font-black uppercase leading-[1.05] tracking-tight">
                <span className="block text-white">Authentic Vapes,</span>
                <span className="block bg-gradient-to-r from-[#F6D38A] via-[#E5B85B] to-[#C89436] bg-clip-text text-transparent">
                  Luxury Flavors,
                </span>
                <span className="block text-white">Instant Dhaka</span>
                <span className="block text-white">Delivery.</span>
              </h1>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={onExploreClick}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-[#F2CA7B] via-[#DFAC50] to-[#C78F2F] hover:brightness-110 text-black font-black text-xs sm:text-sm tracking-wide shadow-[0_0_30px_rgba(229,184,91,0.35)] transition-all active:scale-95 cursor-pointer"
                >
                  <span>Explore Collection</span>
                  <ArrowUpRight className="w-4 h-4 stroke-[2.5]" />
                </button>
              </div>
            </div>

            {/* Right Live Floating Device */}
            <div className="col-span-5 sm:col-span-5 flex items-center justify-center relative min-h-[190px] sm:min-h-[300px]">
              {/* Soft shadow underneath that pulses subtly */}
              <div className="absolute bottom-2 w-24 sm:w-36 h-4 rounded-full bg-black/70 blur-xl" />

              <img
                src={deviceImageUrl}
                alt="Flagship Luxury Pod Device"
                className="animate-float-device relative z-10 w-36 sm:w-56 md:w-64 object-contain drop-shadow-[0_22px_35px_rgba(0,0,0,0.85)] select-none pointer-events-none"
              />
            </div>
          </div>
        </div>

        {/* === 3 FROSTED GLASSMORPHIC TRUST BADGES === */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
          <div className="rounded-2xl bg-white/[0.04] backdrop-blur-md border border-amber-400/30 p-3 sm:p-4 text-center space-y-1.5 shadow-lg">
            <div className="w-8 h-8 mx-auto rounded-xl bg-amber-500/10 border border-amber-400/25 flex items-center justify-center text-[#E8C170]">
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
            <div className="w-8 h-8 mx-auto rounded-xl bg-amber-500/10 border border-amber-400/20 flex items-center justify-center text-[#E8C170]">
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
            <div className="w-8 h-8 mx-auto rounded-xl bg-amber-500/10 border border-amber-400/20 flex items-center justify-center text-[#E8C170]">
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
                    ? 'bg-amber-500/15 border-[#E5B85B] text-[#F5D38E] shadow-[0_0_15px_rgba(229,184,91,0.2)]'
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
