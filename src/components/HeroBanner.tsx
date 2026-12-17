import React from 'react';
import {
  Flame,
  MessageCircle,
  Sparkles,
  Zap,
  ArrowRight,
  Tag
} from 'lucide-react';
import { ProductCategory } from '../types';
import { SiteLayoutConfig } from '../config/layoutConfig';
import { AmbientMotes, SpotlightCard } from './VibeEffects';
import '../styles/vibeEffects.css';

interface HeroBannerProps {
  onSelectCategory: (cat: ProductCategory) => void;
  onOpenCompatibilityChecker: () => void;
  config?: SiteLayoutConfig['hero'];
  whatsAppNumber?: string;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  onSelectCategory,
  onOpenCompatibilityChecker,
  config,
  whatsAppNumber = '8801712345678'
}) => {
  const badgeText = config?.badge || 'Premier Online Vape Store • Same-Day Dispatch';
  const headlinePart1 = config?.headlinePart1 || 'Authentic Vapes,';
  const headlineHighlight = config?.headlineHighlight || 'Pure Flavor & Genuine Pods';
  const headlinePart2 = config?.headlinePart2 || '';
  const description =
    config?.description ||
    'Welcome to Dhakaiya Smoke. Your trusted online vape shop delivering authentic devices, e-juices, and accessories straight to your doorstep. From sleek starter kits to high performance mods and signature flavors, we elevate your vaping experience.';
  const primaryBtn = config?.primaryButtonText || 'Explore Nic Salts';
  const secondaryBtn = config?.secondaryButtonText || 'Find My Device Coil';

  const quickHighlights =
    config?.quickHighlights && config.quickHighlights.length > 0
      ? config.quickHighlights
      : [
          { value: '2-4 Hours', label: 'Dhaka Express' },
          { value: '100% Real', label: 'Scratch QR Code' },
          { value: 'bKash / Bank / COD', label: 'Easy Payment' }
        ];

  const bentoCards =
    config?.bentoCards && config.bentoCards.length > 0
      ? config.bentoCards
      : [
          {
            id: 'bento-1',
            badge: 'HOT DROP',
            title: 'Tokyo & VGOD Salts',
            description: '25mg, 35mg, 50mg in Watermelon, Mint & Mango.',
            ctaText: 'Browse Salts',
            targetCategory: 'nicsalts' as const,
            accent: 'amber' as const
          },
          {
            id: 'bento-2',
            badge: '15K PUFFS',
            title: 'Geek Bar & ElfBar',
            description: 'Smart screen, Dual mesh, Type-C rechargeable.',
            ctaText: 'Explore Disposables',
            targetCategory: 'disposable' as const,
            accent: 'emerald' as const
          },
          {
            id: 'bento-3',
            badge: '',
            title: 'Caliburn G3 & XROS 4',
            description: 'Latest 2026 pod kits with ultra-leakproof pods.',
            ctaText: 'View Devices',
            targetCategory: 'device' as const,
            accent: 'blue' as const
          },
          {
            id: 'bento-4',
            badge: '',
            title: 'Coils, Pods & Cotton',
            description: '0.4Ω, 0.6Ω, 0.8Ω & Organic Bacon Prime.',
            ctaText: 'Find Replacement',
            targetCategory: 'coils-cartridge' as const,
            accent: 'purple' as const
          }
        ];

  const getBentoVisual = (accent: 'amber' | 'emerald' | 'blue' | 'purple') => {
    switch (accent) {
      case 'emerald':
        return {
          iconWrap: 'bg-emerald-500/10 text-emerald-400',
          badgeStyle: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
          icon: <Zap className="w-5 h-5" />
        };
      case 'blue':
        return {
          iconWrap: 'bg-blue-500/10 text-blue-400',
          badgeStyle: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
          icon: <Sparkles className="w-5 h-5" />
        };
      case 'purple':
        return {
          iconWrap: 'bg-purple-500/10 text-purple-400',
          badgeStyle: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
          icon: <Tag className="w-5 h-5" />
        };
      case 'amber':
      default:
        return {
          iconWrap: 'bg-amber-500/10 text-amber-400',
          badgeStyle: 'bg-red-500/20 text-red-400 border-red-500/30',
          icon: <Flame className="w-5 h-5" />
        };
    }
  };

  return (
    <section className="relative overflow-hidden bg-neutral-950 border-b border-neutral-800 py-8 lg:py-12">
      {/* Background ambient lighting */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.16)_0%,transparent_70%)] rounded-full pointer-events-none -translate-y-1/2" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[radial-gradient(circle_at_center,rgba(220,38,38,0.14)_0%,transparent_70%)] rounded-full pointer-events-none translate-y-1/2" />
      <AmbientMotes count={8} />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Main Hero Copy */}
          <div className="lg:col-span-7 space-y-5 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-neutral-900 border border-amber-500/30 text-xs font-semibold text-amber-400">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
              <span>{badgeText}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-5xl font-extrabold text-white tracking-tight leading-[1.15]">
              {headlinePart1} <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-red-500">
                {headlineHighlight}
              </span>
              {headlinePart2 && (
                <>
                  <br />
                  <span>{headlinePart2}</span>
                </>
              )}
            </h1>

            <p className="text-sm sm:text-base text-neutral-300 max-w-xl leading-relaxed">
              {description}
            </p>

            {/* Quick Badges */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4 max-w-lg pt-1">
              {quickHighlights.map((item, idx) => (
                <div
                  key={`${item.label}-${idx}`}
                  className="p-3 rounded-xl bg-neutral-900/90 border border-neutral-800 text-center"
                >
                  <div
                    className={`font-extrabold text-xs sm:text-sm ${
                      idx === 1 ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  >
                    {item.value}
                  </div>
                  <div className="text-[11px] text-neutral-400 mt-0.5">{item.label}</div>
                </div>
              ))}
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                id="hero-shop-nicsalts-btn"
                onClick={() => onSelectCategory('nicsalts')}
                className="vibe-detent px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-sm shadow-lg shadow-amber-500/20 flex items-center gap-2 cursor-pointer"
              >
                <Zap className="w-4 h-4" />
                {primaryBtn}
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                id="hero-compatibility-btn"
                onClick={onOpenCompatibilityChecker}
                className="vibe-detent px-5 py-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-100 font-semibold text-sm transition-colors flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-400" />
                {secondaryBtn}
              </button>

              <a
                href={`https://wa.me/${whatsAppNumber}?text=Hi%20Dhakaiya%20Smoke,%20I%20want%20to%20order%20vape%20items!`}
                target="_blank"
                rel="noreferrer"
                id="hero-whatsapp-order-btn"
                className="vibe-detent px-4 py-3 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-400 font-semibold text-sm transition-colors flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                Order via WhatsApp
              </a>
            </div>
          </div>

          {/* Right Highlight Bento Cards */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3 sm:gap-4">
            {bentoCards.map((card) => {
              const visual = getBentoVisual(card.accent);
              return (
                <SpotlightCard
                  key={card.id}
                  withSheenBorder={Boolean(card.badge)}
                  className="border border-neutral-800 hover:border-amber-500/50 transition-all duration-300"
                >
                  <div
                    onClick={() => onSelectCategory(card.targetCategory)}
                    className="group relative p-4 h-full bg-gradient-to-br from-neutral-900 to-neutral-950 cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      {card.badge && (
                        <div
                          className={`inline-block mb-2 px-2 py-0.5 rounded-full text-[9px] font-bold border ${visual.badgeStyle}`}
                        >
                          {card.badge}
                        </div>
                      )}
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform ${visual.iconWrap}`}
                      >
                        {visual.icon}
                      </div>
                      <h3 className="text-sm font-bold text-white group-hover:text-amber-400 transition-colors">
                        {card.title}
                      </h3>
                      <p className="text-xs text-neutral-400 mt-1">{card.description}</p>
                    </div>
                    <div className="mt-3 flex items-center text-[11px] font-semibold text-amber-400">
                      {card.ctaText} →
                    </div>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
