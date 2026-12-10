import React, { useEffect, useRef } from 'react';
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

interface SmokePuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  life: number;
  maxLife: number;
  warmth: number; // 0 = ivory mist, 1 = champagne gold
}

export const LuxuryHero: React.FC<LuxuryHeroProps> = ({
  selectedCategory,
  onSelectCategory,
  onExploreClick,
  deviceImageUrl = '/hero-device.png'
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Live billowing smoke engine behind the floating device
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = 0;
    let height = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = width;
      canvas.height = height;
    };

    resize();
    window.addEventListener('resize', resize);

    const createPuff = (randomProgress = false): SmokePuff => {
      // Spawn around the right side (behind the floating device)
      const originX = width * (0.62 + Math.random() * 0.28);
      const originY = height * (0.55 + Math.random() * 0.45);
      const maxLife = 160 + Math.random() * 140;
      const life = randomProgress ? Math.random() * maxLife : 0;

      return {
        x: originX,
        y: originY - (randomProgress ? life * 0.45 : 0),
        vx: (Math.random() - 0.5) * 0.45,
        vy: -(0.35 + Math.random() * 0.55),
        radius: 45 + Math.random() * 40,
        maxRadius: 150 + Math.random() * 120,
        alpha: 0.24 + Math.random() * 0.16,
        life,
        maxLife,
        warmth: Math.random()
      };
    };

    const puffs: SmokePuff[] = Array.from({ length: 28 }, () => createPuff(true));

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'screen';

      for (let i = 0; i < puffs.length; i++) {
        const p = puffs[i];
        p.life += 1;

        if (p.life >= p.maxLife) {
          puffs[i] = createPuff(false);
          continue;
        }

        const progress = p.life / p.maxLife;
        p.x += p.vx + Math.sin(p.life * 0.02 + i) * 0.35;
        p.y += p.vy;

        const currentRadius = p.radius + (p.maxRadius - p.radius) * progress;
        // Smooth fade in then fade out
        const fade = Math.sin(progress * Math.PI);
        const currentAlpha = p.alpha * fade;

        const r = Math.round(235 + p.warmth * 20);
        const g = Math.round(205 - p.warmth * 20);
        const b = Math.round(150 - p.warmth * 55);

        const grad = ctx.createRadialGradient(
          p.x,
          p.y,
          currentRadius * 0.08,
          p.x,
          p.y,
          currentRadius
        );
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${currentAlpha})`);
        grad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, ${currentAlpha * 0.48})`);
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, currentRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      animationFrameId = window.requestAnimationFrame(render);
    };

    render();

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <section className="relative overflow-hidden bg-[#09090B] text-white pt-4 pb-6 px-4">
      <div className="max-w-6xl mx-auto space-y-5">
        {/* === CINEMATIC HERO STAGE === */}
        <div className="relative rounded-3xl overflow-hidden border border-[#E5B85B]/25 bg-gradient-to-br from-[#14120F] via-[#0B0B0D] to-[#09090B] px-6 py-8 sm:px-10 sm:py-12 lg:px-14 lg:py-14 shadow-2xl">
          {/* Live Swirling Smoke Canvas Behind Device */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {/* Warm Champagne Ambient Glow */}
            <div className="absolute right-[6%] top-1/2 -translate-y-1/2 w-72 h-72 sm:w-[460px] sm:h-[460px] rounded-full bg-[#E5B85B]/20 blur-[95px]" />

            {/* Real-Time Billowing Smoke Canvas */}
            <canvas
              ref={canvasRef}
              className="absolute inset-0 w-full h-full opacity-95"
            />

            {/* Left Vignette so Headline Text stays ultra-sharp */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#09090B] via-[#09090B]/70 to-transparent" />
          </div>

          {/* Content Grid */}
          <div className="relative z-10 grid grid-cols-12 items-center gap-4 sm:gap-8">
            {/* Left Copy — Enlarged to Fill Space */}
            <div className="col-span-12 md:col-span-7 space-y-5">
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
            <div className="col-span-12 md:col-span-5 flex items-center justify-center relative min-h-[260px] sm:min-h-[360px] md:min-h-[430px]">
              {/* Soft ground shadow */}
              <div className="absolute bottom-2 w-36 sm:w-56 h-5 rounded-full bg-black/80 blur-2xl" />

              <img
                src={deviceImageUrl}
                alt="Flagship Luxury Pod Device"
                className="animate-float-device relative z-10 w-52 sm:w-72 md:w-[340px] lg:w-[390px] max-w-none object-contain drop-shadow-[0_28px_45px_rgba(0,0,0,0.92)] select-none pointer-events-none"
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
