import React, { useState } from 'react';
import {
  Search,
  ShoppingBag,
  PhoneCall,
  Zap,
  Menu,
  X,
  Layers,
  ShieldCheck,
  RotateCcw,
  User,
  Award
} from 'lucide-react';
import { DhakaiyaLogo } from './DhakaiyaLogo';
import { ProductCategory, CustomerAccount } from '../types';
import { SiteLayoutConfig } from '../config/layoutConfig';

interface NavbarProps {
  activeCategory: ProductCategory;
  onSelectCategory: (cat: ProductCategory) => void;
  cartItemCount: number;
  cartSubtotal: number;
  onOpenCart: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenTracker: () => void;
  onOpenAuthChecker: () => void;
  onOpenCompare: () => void;
  compareCount: number;
  whatsAppNumber?: string;
  contactPhone?: string;
  logoUrl?: string;
  storeName?: string;
  tagline?: string;
  categoryLabels?: SiteLayoutConfig['categoryLabels'];
  currentCustomer?: CustomerAccount | null;
  onOpenCustomerAccount?: () => void;
  onOpenAdmin?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeCategory,
  onSelectCategory,
  cartItemCount,
  cartSubtotal,
  onOpenCart,
  searchQuery,
  onSearchChange,
  onOpenTracker,
  onOpenAuthChecker,
  onOpenCompare,
  compareCount,
  whatsAppNumber = '8801810955688',
  contactPhone = '+880 1810-955688',
  logoUrl,
  storeName,
  tagline,
  categoryLabels,
  currentCustomer,
  onOpenCustomerAccount,
  onOpenAdmin
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const categories: { id: ProductCategory; label: string; badge?: string }[] = [
    { id: 'all', label: categoryLabels?.all?.label || 'Shop All', badge: categoryLabels?.all?.badge },
    { id: 'nicsalts', label: categoryLabels?.nicsalts?.label || 'Nicsalts', badge: categoryLabels?.nicsalts?.badge ?? 'Hot' },
    { id: 'freebase', label: categoryLabels?.freebase?.label || 'Freebase', badge: categoryLabels?.freebase?.badge },
    { id: 'device', label: categoryLabels?.device?.label || 'Devices', badge: categoryLabels?.device?.badge },
    { id: 'disposable', label: categoryLabels?.disposable?.label || 'Disposables', badge: categoryLabels?.disposable?.badge ?? '15k' },
    { id: 'coils-cartridge', label: categoryLabels?.['coils-cartridge']?.label || 'Coils & Cartridge', badge: categoryLabels?.['coils-cartridge']?.badge },
    { id: 'cotton', label: categoryLabels?.cotton?.label || 'Cotton', badge: categoryLabels?.cotton?.badge },
    { id: 'order', label: categoryLabels?.order?.label || 'Order / Checkout', badge: categoryLabels?.order?.badge },
    { id: 'feedback', label: categoryLabels?.feedback?.label || 'Feedback', badge: categoryLabels?.feedback?.badge }
  ];

  const handleCategoryClick = (cat: ProductCategory) => {
    onSelectCategory(cat);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#09090B]/92 backdrop-blur-xl border-b border-white/[0.08]">
      {/* Top Luxury Announcement Strip */}
      <div className="bg-gradient-to-r from-[#14110B] via-[#1C160C] to-[#14110B] border-b border-[#E5B85B]/15 text-xs py-1.5 px-4 text-neutral-300">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-hidden whitespace-nowrap">
            <span className="inline-flex items-center gap-1 text-[#F3D28B] font-extrabold tracking-wide uppercase text-[10px] sm:text-[11px]">
              <Zap className="w-3.5 h-3.5 text-[#E5B85B]" />
              Express Delivery
            </span>
            <span className="hidden sm:inline text-neutral-300 text-[11px]">
              Dhaka Same-Day &amp; Nationwide • 100% Authentic Imports
            </span>
            <span className="sm:hidden text-neutral-300 text-[11px] truncate">
              Dhaka &amp; Nationwide
            </span>
          </div>

          <div className="flex items-center gap-3 text-neutral-400 flex-shrink-0">
            <button
              type="button"
              onClick={onOpenTracker}
              id="topbar-track-order-btn"
              className="flex items-center gap-1 hover:text-[#F3D28B] transition-colors text-[11px] sm:text-xs font-medium cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#E5B85B]" />
              <span className="hidden xs:inline">Track Order</span>
              <span className="xs:hidden">Track</span>
            </button>
            <span className="text-white/15">|</span>
            <a
              href={`https://wa.me/${whatsAppNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              id="topbar-hotline-btn"
              className="flex items-center gap-1 text-[#F3D28B] hover:text-white transition-colors text-[11px] sm:text-xs font-semibold tabular-nums"
            >
              <PhoneCall className="w-3.5 h-3.5 text-[#E5B85B]" />
              <span className="hidden md:inline">Hotline:</span> {contactPhone}
            </a>
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => handleCategoryClick('all')}
            id="brand-logo-btn"
            className="flex items-center text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B85B]/50 rounded-xl"
            aria-label="Dhakaiya Smoke Home"
          >
            <DhakaiyaLogo
              variant="horizontal"
              size="md"
              showTagline={true}
              logoUrl={logoUrl}
              storeName={storeName}
              tagline={tagline}
            />
          </button>

          {/* Desktop Search */}
          <div className="hidden lg:flex flex-1 max-w-md mx-6">
            <div
              className={`relative w-full transition-all duration-200 rounded-full ${
                isSearchFocused ? 'ring-2 ring-[#E5B85B]/35' : ''
              }`}
            >
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input
                type="text"
                id="main-search-input"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                placeholder="Search Tokyo, Caliburn, XROS, Salt, Coils..."
                className="w-full bg-white/[0.04] border border-[#E5B85B]/25 text-sm text-neutral-100 placeholder-neutral-400 pl-11 pr-10 py-2.5 rounded-full focus:outline-none focus:border-[#E5B85B]/60 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search query"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenAuthChecker}
              id="verify-code-nav-btn"
              title="Verify Product Authenticity"
              className="hidden md:flex items-center gap-1.5 h-10 px-3 rounded-xl text-xs font-semibold bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span className="hidden xl:inline">100% Genuine</span> Check
            </button>

            {onOpenAdmin && (
              <button
                type="button"
                id="navbar-owner-studio-btn"
                onClick={onOpenAdmin}
                title="Open Owner Studio / Admin Panel"
                className="flex items-center justify-center gap-1.5 h-10 px-2.5 sm:px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer bg-[#E5B85B]/10 hover:bg-[#E5B85B]/20 border-[#E5B85B]/40 text-[#F3D28B]"
              >
                <ShieldCheck className="w-4 h-4 text-[#E5B85B]" />
                <span className="hidden md:inline">Admin Panel</span>
              </button>
            )}

            {onOpenCustomerAccount && (
              <button
                type="button"
                id="navbar-customer-account-btn"
                onClick={onOpenCustomerAccount}
                className={`flex items-center justify-center gap-1.5 h-10 px-2.5 sm:px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  currentCustomer
                    ? 'bg-white/[0.05] hover:bg-white/[0.09] border-[#E5B85B]/40 text-white'
                    : 'bg-white/[0.04] hover:bg-white/[0.08] border-white/10 text-neutral-200 hover:text-[#F3D28B]'
                }`}
                title={currentCustomer ? 'View Loyalty Points & Account' : 'Sign In / Create Account'}
              >
                <User className="w-4 h-4 text-[#E5B85B]" />
                {currentCustomer ? (
                  <div className="flex items-center gap-1.5">
                    <span className="hidden sm:inline max-w-[80px] truncate">
                      {(currentCustomer.fullName || 'Member').split(' ')[0]}
                    </span>
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#E5B85B]/15 text-[#F3D28B] font-mono font-bold text-[10px]">
                      <Award className="w-3 h-3" />
                      {currentCustomer.pointsBalance || 0} pts
                    </span>
                  </div>
                ) : (
                  <span className="hidden sm:inline">Sign In</span>
                )}
              </button>
            )}

            {compareCount > 0 && (
              <button
                type="button"
                onClick={onOpenCompare}
                id="compare-devices-btn"
                className="flex items-center gap-1.5 h-10 px-3 rounded-xl text-xs font-semibold bg-white/[0.04] hover:bg-white/[0.08] border border-[#E5B85B]/30 text-[#F3D28B] transition-colors cursor-pointer"
              >
                <Layers className="w-4 h-4" />
                <span>Compare ({compareCount})</span>
              </button>
            )}

            <button
              type="button"
              id="navbar-cart-btn"
              onClick={onOpenCart}
              aria-label={`Open shopping cart, ${cartItemCount} items, subtotal ৳${(
                Number(cartSubtotal) || 0
              ).toLocaleString()}`}
              className="relative flex items-center gap-2 sm:gap-2.5 h-10 px-3 sm:px-4 rounded-xl bg-gradient-to-r from-[#F2CA7B] via-[#DFAC50] to-[#C78F2F] hover:brightness-110 text-black font-black text-xs sm:text-sm shadow-[0_0_20px_rgba(229,184,91,0.28)] transition-all duration-200 active:scale-95 cursor-pointer"
            >
              <div className="relative">
                <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 text-black stroke-[2.2]" />
                {cartItemCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-[#09090B] text-[#F3D28B] border border-[#E5B85B]/60 text-[10px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
                    {cartItemCount}
                  </span>
                )}
              </div>
              <div className="text-left hidden sm:block">
                <span className="block text-[9px] uppercase font-bold tracking-wider text-black/70 leading-none">
                  Cart
                </span>
                <span className="text-xs sm:text-sm font-black text-black tabular-nums">
                  ৳{(Number(cartSubtotal) || 0).toLocaleString()}
                </span>
              </div>
            </button>

            <button
              type="button"
              id="mobile-menu-toggle-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="h-10 w-10 flex items-center justify-center rounded-xl bg-white/[0.04] border border-white/10 text-neutral-200 hover:text-white lg:hidden cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Search */}
        <div className="mt-3 lg:hidden">
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              id="mobile-search-input"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search Tokyo, Caliburn, Xros, Salt..."
              className="w-full bg-white/[0.04] border border-[#E5B85B]/25 text-sm text-neutral-100 placeholder-neutral-400 pl-10 pr-9 py-2.5 rounded-full focus:outline-none focus:border-[#E5B85B]/60"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear mobile search query"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Desktop Category Navigation Strip */}
      <div className="hidden lg:block border-t border-white/[0.06] bg-[#0B0B0E]/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <nav className="flex items-center gap-1.5 overflow-x-auto py-2 no-scrollbar">
            {categories.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  id={`nav-cat-${cat.id}`}
                  onClick={() => handleCategoryClick(cat.id)}
                  className={`relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer border ${
                    isActive
                      ? 'bg-[#E5B85B]/15 text-[#F5D38E] border-[#E5B85B]/50 shadow-[0_0_12px_rgba(229,184,91,0.15)]'
                      : 'bg-transparent border-transparent text-neutral-400 hover:text-white hover:bg-white/[0.04]'
                  }`}
                >
                  {cat.label}
                  {cat.badge && (
                    <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-[#E5B85B]/20 text-[#F5D38E] border border-[#E5B85B]/30">
                      {cat.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden absolute inset-x-0 top-full h-[calc(100dvh-100%)] min-h-[70vh] z-50 bg-[#09090B]/96 backdrop-blur-2xl border-t border-white/10 overflow-y-auto p-4 space-y-4">
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold text-neutral-500 uppercase tracking-widest px-2 mb-2">
              Browse Collection
            </p>
            {categories.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  id={`mobile-nav-cat-${cat.id}`}
                  onClick={() => handleCategoryClick(cat.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-semibold transition-all border ${
                    isActive
                      ? 'bg-[#E5B85B]/15 text-[#F5D38E] border-[#E5B85B]/40'
                      : 'bg-white/[0.02] border-white/[0.05] text-neutral-300 hover:bg-white/[0.06]'
                  }`}
                >
                  <span>{cat.label}</span>
                  {cat.badge && (
                    <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded-full bg-[#E5B85B]/20 text-[#F5D38E]">
                      {cat.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-white/10 space-y-2.5">
            {onOpenAdmin && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAdmin();
                }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#E5B85B]/10 border border-[#E5B85B]/35 text-[#F3D28B] text-sm font-bold"
              >
                <ShieldCheck className="w-4 h-4 text-[#E5B85B]" />
                Admin Panel / Owner Studio
              </button>
            )}

            {onOpenCustomerAccount && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenCustomerAccount();
                }}
                className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-white/[0.04] border border-[#E5B85B]/30 text-neutral-100 text-sm font-semibold"
              >
                <span className="flex items-center gap-3">
                  <User className="w-4 h-4 text-[#E5B85B]" />
                  {currentCustomer ? `${currentCustomer.fullName} (My Account)` : 'Sign In / Sign Up (OTP)'}
                </span>
                {currentCustomer && (
                  <span className="px-2 py-0.5 rounded-md bg-[#E5B85B]/15 text-[#F3D28B] font-mono text-xs font-bold">
                    {currentCustomer.pointsBalance} pts
                  </span>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenTracker();
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/[0.04] border border-white/10 text-neutral-200 text-sm font-medium"
            >
              <RotateCcw className="w-4 h-4 text-[#E5B85B]" />
              Track Existing Order
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAuthChecker();
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/[0.04] border border-white/10 text-emerald-400 text-sm font-medium"
            >
              <ShieldCheck className="w-4 h-4" />
              Verify Scratch / Authentic QR
            </button>

            <a
              href={`https://wa.me/${whatsAppNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold shadow-lg shadow-emerald-600/20"
            >
              <PhoneCall className="w-4 h-4" />
              Call / WhatsApp ({contactPhone})
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
