import React, { useEffect, useRef } from 'react';
import { 
  Flame, 
  ShieldAlert, 
  MapPin, 
  PhoneCall, 
  Mail, 
  Clock, 
  Truck, 
  CreditCard, 
  ShieldCheck,
  Heart
} from 'lucide-react';
import { DhakaiyaLogo } from './DhakaiyaLogo';
import { ProductCategory } from '../types';
import { SiteLayoutConfig } from '../config/layoutConfig';

interface FooterProps {
  onSelectCategory: (cat: ProductCategory) => void;
  onOpenTracker: () => void;
  onOpenAuthChecker: () => void;
  onSecretOwnerTrigger?: () => void;
  config?: SiteLayoutConfig['footer'];
  storeConfig?: SiteLayoutConfig['store'];
  paymentConfig?: SiteLayoutConfig['payments'];
}

export const Footer: React.FC<FooterProps> = ({
  onSelectCategory,
  onOpenTracker,
  onOpenAuthChecker,
  onSecretOwnerTrigger,
  config,
  storeConfig,
  paymentConfig
}) => {
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
    };
  }, []);

  if (config && !config.enabled) return null;

  const aboutText = config?.aboutDescription || 'Welcome to Dhakaiya Smoke. Your trusted online vape shop delivering authentic devices, e-juices, and accessories straight to your doorstep. From sleek starter kits to high performance mods and signature flavors, we elevate your vaping experience.';
  const phoneText = storeConfig?.contactPhone || '+880 1712-345678';
  const whatsAppNum = storeConfig?.whatsAppNumber || '8801712345678';
  const hubText = storeConfig?.hubLocation || 'Dhaka, Bangladesh';
  const copyrightText = config?.copyright || `© ${new Date().getFullYear()} ${storeConfig?.name || 'Dhakaiya Smoke'}. All Rights Reserved.`;

  const handleCopyrightTap = () => {
    if (!onSecretOwnerTrigger) return;
    tapCountRef.current += 1;
    if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      onSecretOwnerTrigger();
      return;
    }
    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
      tapTimerRef.current = null;
    }, 2200);
  };

  return (
    <footer className="bg-neutral-950 border-t border-neutral-800 text-neutral-400">
      {/* Prominent Mandatory Nicotine Warning Banner */}
      {config?.showAgeWarning !== false && (
        <div className="bg-neutral-900 border-b border-neutral-800 py-3.5 px-4 text-center">
          <div className="max-w-4xl mx-auto flex items-center justify-center gap-2 text-xs sm:text-sm font-bold text-amber-400">
            <ShieldAlert className="w-4 h-4 flex-shrink-0" />
            <span>
              WARNING: This product contains nicotine. Nicotine is an addictive chemical. For adult vapers (21+) only.
            </span>
          </div>
        </div>
      )}

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Col 1: Brand story (2 cols wide) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center">
              <DhakaiyaLogo
                variant="horizontal"
                size="lg"
                showTagline={true}
                logoUrl={storeConfig?.logoUrl}
                storeName={storeConfig?.name}
                tagline={storeConfig?.tagline}
              />
            </div>

            <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed max-w-sm">
              {aboutText}
            </p>

            <div className="flex flex-col gap-2 text-xs text-neutral-300">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>Central Hub: {hubText}</span>
              </div>
              <div className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>Hotline / WhatsApp: {phoneText}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>Order Processing: 10:00 AM – 11:30 PM (7 Days a Week)</span>
              </div>
            </div>
          </div>

          {/* Col 2: E-Liquids */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              E-Liquids & Juices
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => onSelectCategory('nicsalts')}
                  className="hover:text-amber-400 transition-colors"
                >
                  Nicotine Salts (20mg - 50mg)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('freebase')}
                  className="hover:text-amber-400 transition-colors"
                >
                  Freebase 70/30 (60ml / 100ml)
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('nicsalts')}
                  className="hover:text-amber-400 transition-colors"
                >
                  Tokyo Crazy Fruits Series
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('nicsalts')}
                  className="hover:text-amber-400 transition-colors"
                >
                  VGOD Mighty Mint & Cubano
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('nicsalts')}
                  className="hover:text-amber-400 transition-colors"
                >
                  Nasty Juice Mango & Bad Blood
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Hardware & Coils */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Hardware & Parts
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => onSelectCategory('device')}
                  className="hover:text-amber-400 transition-colors"
                >
                  Pod Kits & Box Mods
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('disposable')}
                  className="hover:text-amber-400 transition-colors"
                >
                  10,000 - 15,000 Puff Disposables
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('coils-cartridge')}
                  className="hover:text-amber-400 transition-colors"
                >
                  Caliburn & XROS Replacement Pods
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('cotton')}
                  className="hover:text-amber-400 transition-colors"
                >
                  Cotton Bacon Prime Organic
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenAuthChecker}
                  className="hover:text-emerald-400 transition-colors font-semibold"
                >
                  Check Scratch QR Authenticity
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Customer Services & Payments */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Orders & Delivery
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={onOpenTracker}
                  className="hover:text-amber-400 transition-colors font-bold text-amber-400/90"
                >
                  Track Existing Order
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('order')}
                  className="hover:text-amber-400 transition-colors"
                >
                  Express Checkout
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('feedback')}
                  className="hover:text-amber-400 transition-colors"
                >
                  Customer Reviews Wall
                </button>
              </li>
              <li>
                <a
                  href={`https://wa.me/${whatsAppNum}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-400 hover:text-emerald-300 font-bold"
                >
                  WhatsApp Ordering Desk
                </a>
              </li>
            </ul>

            {/* Courier & Payment Badges */}
            {config?.showPaymentIcons !== false && (
              <div className="pt-2 space-y-2">
                <span className="text-[10px] uppercase font-bold text-neutral-500 block">
                  Payment Partners:
                </span>
                <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
                  {paymentConfig?.bkashEnabled !== false && (
                    <span className="px-2 py-0.5 rounded bg-[#e2136e]/20 text-[#ff4f9d] border border-[#e2136e]/30">
                      bKash
                    </span>
                  )}
                  {paymentConfig?.bankEnabled !== false && (
                    <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">
                      Bank Transfer
                    </span>
                  )}
                  {paymentConfig?.codEnabled !== false && (
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      COD
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom copyright (completely clean for customers; silent 5-tap owner trigger) */}
        <div className="pt-8 mt-8 border-t border-neutral-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <div onClick={handleCopyrightTap} className="select-none">
            {copyrightText}
          </div>
          <div className="flex items-center gap-4 text-neutral-500 text-[11px]">
            <span>Crafted for the vaping community in Dhaka, Bangladesh</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
