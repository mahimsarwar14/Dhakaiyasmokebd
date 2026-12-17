import React from 'react';
import { Home, ShoppingBag, PackageSearch, User } from 'lucide-react';

interface MobileBottomNavProps {
  activeCategory: string;
  cartCount: number;
  onGoHome: () => void;
  onOpenCart: () => void;
  onOpenTracker: () => void;
  onOpenAccount: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeCategory,
  cartCount,
  onGoHome,
  onOpenCart,
  onOpenTracker,
  onOpenAccount
}) => {
  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 inset-x-0 z-40 bg-[#0a0a0c]/[0.98] border-t border-[#E5B85B]/15 px-2 pt-1.5 pb-[calc(0.45rem+env(safe-area-inset-bottom,0px))] flex items-center justify-around shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_-10px_28px_rgba(0,0,0,0.6)]"
    >
      <button
        type="button"
        onClick={onGoHome}
        className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-semibold cursor-pointer ${
          activeCategory === 'all' ? 'text-amber-400' : 'text-neutral-400'
        }`}
      >
        <Home className="w-5 h-5" />
        <span>Shop</span>
      </button>

      <button
        type="button"
        onClick={onOpenTracker}
        className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-semibold text-neutral-400 active:text-amber-400 cursor-pointer"
      >
        <PackageSearch className="w-5 h-5" />
        <span>Track</span>
      </button>

      <button
        type="button"
        onClick={onOpenCart}
        className="relative flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-semibold text-neutral-400 active:text-amber-400 cursor-pointer"
      >
        <ShoppingBag className="w-5 h-5" />
        {cartCount > 0 && (
          <span className="absolute top-0 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-500 text-black text-[10px] font-black flex items-center justify-center">
            {cartCount > 99 ? '99+' : cartCount}
          </span>
        )}
        <span>Cart</span>
      </button>

      <button
        type="button"
        id="mobile-bottom-account-btn"
        onClick={onOpenAccount}
        className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-semibold text-neutral-400 active:text-amber-400 cursor-pointer"
      >
        <User className="w-5 h-5" />
        <span>Account</span>
      </button>
    </nav>
  );
};
