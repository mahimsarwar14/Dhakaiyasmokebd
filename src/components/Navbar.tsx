import React, { useState } from 'react';
import { 
  Flame, 
  Search, 
  ShoppingBag, 
  PhoneCall, 
  Truck, 
  CheckCircle2, 
  Menu, 
  X, 
  Layers, 
  Sparkles,
  ShieldCheck,
  RotateCcw,
  MessageSquareQuote,
  Zap,
  Calculator,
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
  whatsAppNumber = '8801712345678',
  contactPhone = '+880 1712-345678',
  logoUrl,
  storeName,
  tagline,
  categoryLabels,
  currentCustomer,
  onOpenCustomerAccount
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
    
    // Scroll to top smoothly if clicking category
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-neutral-950/95 backdrop-blur-md border-b border-neutral-800/80">
      {/* Top Announcement Bar */}
      <div className="bg-gradient-to-r from-neutral-900 via-amber-950/40 to-neutral-900 border-b border-neutral-800 text-xs py-1.5 px-4 text-neutral-300">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-hidden whitespace-nowrap">
            <span className="inline-flex items-center gap-1 text-amber-400 font-semibold px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20">
              <Truck className="w-3.5 h-3.5" />
              Express Delivery
            </span>
            <span className="hidden sm:inline text-neutral-400">
              Same-day delivery in Dhaka (Pathao/Steadfast) • 100% Authentic US/UK Imports
            </span>
            <span className="sm:hidden text-neutral-400 text-[11px] truncate">
              Same-Day Dhaka Delivery • 100% Genuine
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 text-neutral-400 flex-shrink-0">
            <button
              onClick={onOpenTracker}
              id="topbar-track-order-btn"
              className="flex items-center gap-1 hover:text-amber-400 transition-colors text-[11px] sm:text-xs font-medium cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
              Track Order
            </button>
            <span className="text-neutral-700">|</span>
            <a
              href={`https://wa.me/${whatsAppNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              id="topbar-hotline-btn"
              className="flex items-center gap-1 text-amber-400 hover:text-amber-300 transition-colors text-[11px] sm:text-xs font-semibold"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Hotline:</span> {contactPhone}
            </a>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <button
            onClick={() => handleCategoryClick('all')}
            id="brand-logo-btn"
            className="flex items-center text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50 rounded-xl"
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

          {/* Search Bar (Desktop) */}
          <div className="hidden lg:flex flex-1 max-w-md mx-6">
            <div className={`relative w-full transition-all duration-200 ${isSearchFocused ? 'ring-2 ring-amber-500/40 rounded-xl' : ''}`}>
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input
                type="text"
                id="main-search-input"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                placeholder="Search flavors, pods, coils, disposables (e.g., Tokyo, XROS, Caliburn)..."
                className="w-full bg-neutral-900 border border-neutral-800 text-sm text-neutral-100 placeholder-neutral-500 pl-10 pr-9 py-2 rounded-xl focus:outline-none focus:border-amber-500/50"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Right Action Icons & Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Authenticity Badge */}
            <button
              onClick={onOpenAuthChecker}
              id="verify-code-nav-btn"
              title="Verify Product Authenticity"
              className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span className="hidden xl:inline">100% Genuine</span> Check
            </button>

            {/* Customer Account & Loyalty Points Button */}
            {onOpenCustomerAccount && (
              <button
                type="button"
                id="navbar-customer-account-btn"
                onClick={onOpenCustomerAccount}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  currentCustomer
                    ? 'bg-neutral-900 hover:bg-neutral-800 border-amber-500/40 text-white'
                    : 'bg-neutral-900 hover:bg-neutral-800 border-neutral-800 text-neutral-200 hover:text-amber-300'
                }`}
                title={currentCustomer ? 'View Loyalty Points & Account' : 'Sign In / Create Account'}
              >
                <User className="w-4 h-4 text-amber-400" />
                {currentCustomer ? (
                  <div className="flex items-center gap-1.5">
                    <span className="hidden sm:inline max-w-[80px] truncate">
                      {(currentCustomer.fullName || 'Member').split(' ')[0]}
                    </span>
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-400 font-mono font-bold text-[10px]">
                      <Award className="w-3 h-3" />
                      {currentCustomer.pointsBalance || 0} pts
                    </span>
                  </div>
                ) : (
                  <span className="hidden sm:inline">Sign In</span>
                )}
              </button>
            )}

            {/* Compare Devices */}
            {compareCount > 0 && (
              <button
                onClick={onOpenCompare}
                id="compare-devices-btn"
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-amber-400 transition-colors cursor-pointer"
              >
                <Layers className="w-4 h-4" />
                <span>Compare ({compareCount})</span>
              </button>
            )}

            {/* Cart Button */}
            <button
              id="navbar-cart-btn"
              onClick={onOpenCart}
              className="relative flex items-center gap-2 sm:gap-3 py-2 px-3 sm:px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-xs sm:text-sm shadow-md shadow-amber-500/20 transition-all duration-200 cursor-pointer"
            >
              <div className="relative">
                <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 text-black" />
                {cartItemCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
                    {cartItemCount}
                  </span>
                )}
              </div>
              <div className="text-left hidden sm:block">
                <span className="block text-[10px] uppercase font-semibold tracking-wider text-black/75 leading-none">
                  Cart
                </span>
                <span className="text-xs sm:text-sm font-extrabold text-black">
                  ৳{(Number(cartSubtotal) || 0).toLocaleString()}
                </span>
              </div>
            </button>

            {/* Mobile Menu Toggle */}
            <button
              id="mobile-menu-toggle-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white lg:hidden cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Search input */}
        <div className="mt-3 lg:hidden">
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              id="mobile-search-input"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search Tokyo, Caliburn, Xros, Salt, Coils..."
              className="w-full bg-neutral-900 border border-neutral-800 text-xs sm:text-sm text-neutral-100 placeholder-neutral-500 pl-10 pr-9 py-2 rounded-xl focus:outline-none focus:border-amber-500/50"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Desktop Category Navigation Strip */}
      <div className="hidden lg:block border-t border-neutral-800/60 bg-neutral-950/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <nav className="flex items-center gap-1 overflow-x-auto py-2 scrollbar-none">
            {categories.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  id={`nav-cat-${cat.id}`}
                  onClick={() => handleCategoryClick(cat.id)}
                  className={`relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-150 cursor-pointer ${
                    isActive
                      ? 'bg-amber-500/15 text-amber-400 font-semibold border border-amber-500/30'
                      : 'text-neutral-400 hover:text-neutral-100 hover:bg-neutral-900'
                  }`}
                >
                  {cat.label}
                  {cat.badge && (
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-red-500/20 text-red-400 border border-red-500/30">
                      {cat.badge}
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-0.5 bg-amber-400 rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden absolute inset-x-0 top-full h-[calc(100dvh-100%)] min-h-[70vh] z-50 bg-neutral-950/95 backdrop-blur-xl border-t border-neutral-800 overflow-y-auto p-4 space-y-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider px-2 mb-2">
              Browse Categories
            </p>
            {categories.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  id={`mobile-nav-cat-${cat.id}`}
                  onClick={() => handleCategoryClick(cat.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-amber-500/15 text-amber-400 font-bold border border-amber-500/30'
                      : 'text-neutral-300 hover:bg-neutral-900'
                  }`}
                >
                  <span>{cat.label}</span>
                  {cat.badge && (
                    <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-red-500/20 text-red-400">
                      {cat.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-neutral-800 space-y-2">
            {onOpenCustomerAccount && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenCustomerAccount();
                }}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-neutral-900 border border-amber-500/30 text-neutral-100 text-sm font-semibold"
              >
                <span className="flex items-center gap-3">
                  <User className="w-4 h-4 text-amber-400" />
                  {currentCustomer ? `${currentCustomer.fullName} (My Account)` : 'Sign In / Sign Up (OTP)'}
                </span>
                {currentCustomer && (
                  <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-400 font-mono text-xs font-bold">
                    {currentCustomer.pointsBalance} pts
                  </span>
                )}
              </button>
            )}

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenTracker();
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-neutral-900 text-neutral-200 text-sm font-medium"
            >
              <RotateCcw className="w-4 h-4 text-amber-400" />
              Track Existing Order
            </button>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAuthChecker();
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-neutral-900 text-emerald-400 text-sm font-medium"
            >
              <ShieldCheck className="w-4 h-4" />
              Verify Scratch / Authentic QR
            </button>
            
            <a
              href={`https://wa.me/${whatsAppNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 text-white text-sm font-bold shadow-lg shadow-emerald-600/20"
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
