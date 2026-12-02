import React, { useState, useRef, useEffect } from 'react';
import { 
  Tag, 
  Plus, 
  Trash2, 
  Check, 
  Copy, 
  Percent, 
  DollarSign, 
  Clock, 
  Sparkles,
  ToggleLeft,
  ToggleRight,
  AlertCircle
} from 'lucide-react';
import { Coupon } from '../../types';
import { safeCopyText } from '../../utils/storage';

interface CouponManagerProps {
  coupons: Coupon[];
  onAddCoupon: (coupon: Coupon) => void;
  onToggleCoupon: (id: string) => void;
  onDeleteCoupon: (id: string) => void;
}

export const CouponManager: React.FC<CouponManagerProps> = ({
  coupons = [],
  onAddCoupon,
  onToggleCoupon,
  onDeleteCoupon
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [formError, setFormError] = useState('');
  const copyTimerRef = useRef<number | null>(null);

  // New coupon form state
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('fixed');
  const [discountValue, setDiscountValue] = useState<number>(50);
  const [minSpend, setMinSpend] = useState<number>(500);
  const [maxDiscount, setMaxDiscount] = useState<number>(300);
  const [description, setDescription] = useState('');

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopy = (couponCode: string) => {
    void safeCopyText(couponCode);
    setCopiedCode(couponCode);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedCode = code.trim().toUpperCase();
    if (!normalizedCode) {
      setFormError('Please enter a promo code.');
      return;
    }

    if (coupons.some((c) => (c.code || '').toUpperCase() === normalizedCode)) {
      setFormError(`Coupon "${normalizedCode}" already exists.`);
      return;
    }

    const numericDiscount = Number(discountValue);
    if (!Number.isFinite(numericDiscount) || numericDiscount <= 0) {
      setFormError('Discount value must be greater than 0.');
      return;
    }

    const newCoupon: Coupon = {
      id: `coup-${Date.now()}`,
      code: normalizedCode,
      discountType,
      discountValue: numericDiscount,
      minSpend: minSpend > 0 ? Number(minSpend) : undefined,
      maxDiscount: discountType === 'percentage' && maxDiscount ? Number(maxDiscount) : undefined,
      active: true,
      usageCount: 0,
      description: description.trim() || `${discountType === 'percentage' ? `${numericDiscount}%` : `৳${numericDiscount}`} discount coupon`
    };

    onAddCoupon(newCoupon);
    setCode('');
    setDescription('');
    setFormError('');
    setIsAdding(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-neutral-900 border border-neutral-800">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <Tag className="w-5 h-5 text-amber-400" />
            Promo Codes & Discount Vouchers
          </h3>
          <p className="text-xs text-neutral-400 mt-0.5">
            Manage customer promotion codes applied during online checkout
          </p>
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{isAdding ? 'Close Form' : 'Create New Voucher'}</span>
        </button>
      </div>

      {/* New Coupon Form Drawer */}
      {isAdding && (
        <form onSubmit={handleCreateCoupon} className="p-5 rounded-2xl bg-neutral-900 border border-amber-500/30 space-y-4">
          <h4 className="text-sm font-bold text-amber-400 uppercase tracking-wider">
            Create New Promotional Code
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="text-xs text-neutral-400 block mb-1 font-semibold">Promo Code *</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.toUpperCase());
                  setFormError('');
                }}
                placeholder="e.g. DHAKA100"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-xs text-white font-mono uppercase font-bold focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-xs text-neutral-400 block mb-1 font-semibold">Discount Type</label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as any)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
              >
                <option value="fixed">Fixed BDT Amount (৳ Off)</option>
                <option value="percentage">Percentage (% Off)</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-neutral-400 block mb-1 font-semibold">
                {discountType === 'percentage' ? 'Percentage (e.g. 10%)' : 'Discount Amount (৳)'} *
              </label>
              <input
                type="number"
                required
                min={1}
                max={discountType === 'percentage' ? 100 : 10000}
                value={discountValue}
                onChange={(e) => setDiscountValue(Number(e.target.value))}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-xs text-white font-mono focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-xs text-neutral-400 block mb-1 font-semibold">Min Spend Required (৳)</label>
              <input
                type="number"
                min={0}
                value={minSpend}
                onChange={(e) => setMinSpend(Number(e.target.value))}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-xs text-white font-mono focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {discountType === 'percentage' && (
              <div>
                <label className="text-xs text-neutral-400 block mb-1 font-semibold">
                  Max Discount Cap (৳)
                </label>
                <input
                  type="number"
                  min={0}
                  value={maxDiscount}
                  onChange={(e) => setMaxDiscount(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-xs text-white font-mono focus:outline-none focus:border-amber-500"
                />
              </div>
            )}

            <div className={discountType === 'percentage' ? '' : 'sm:col-span-2'}>
              <label className="text-xs text-neutral-400 block mb-1 font-semibold">Customer Description / Note</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Flat ৳100 discount on min order ৳1500"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {formError && (
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs shadow-lg shadow-amber-500/20"
            >
              Save & Activate Voucher
            </button>
          </div>
        </form>
      )}

      {/* Coupons Grid */}
      {coupons.length === 0 ? (
        <div className="p-10 rounded-2xl bg-neutral-900 border border-neutral-800 text-center space-y-2">
          <Tag className="w-8 h-8 text-neutral-600 mx-auto" />
          <p className="text-sm font-bold text-white">No Promo Vouchers Yet</p>
          <p className="text-xs text-neutral-400">
            Click <strong>Create New Voucher</strong> above to add your first checkout discount code.
          </p>
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {coupons.map((coupon) => (
          <div
            key={coupon.id}
            className={`p-5 rounded-2xl bg-neutral-900 border transition-all ${
              coupon.active ? 'border-neutral-800 hover:border-amber-500/40' : 'border-neutral-800/40 opacity-60'
            }`}
          >
            <div className="flex items-start justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30 font-mono font-black text-sm tracking-wider">
                  {coupon.code}
                </span>
                <button
                  onClick={() => handleCopy(coupon.code)}
                  className="p-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white text-xs cursor-pointer"
                  title="Copy code"
                >
                  {copiedCode === coupon.code ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>

              <button
                onClick={() => onToggleCoupon(coupon.id)}
                className={`text-xs font-bold px-2.5 py-1 rounded-full border cursor-pointer ${
                  coupon.active
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                    : 'bg-neutral-800 text-neutral-400 border-neutral-700'
                }`}
              >
                {coupon.active ? 'Active' : 'Disabled'}
              </button>
            </div>

            <div className="space-y-1.5 text-xs text-neutral-300 mb-4">
              <p className="font-semibold text-white">
                Discount:{' '}
                <span className="text-amber-400 font-bold">
                  {coupon.discountType === 'percentage' ? `${coupon.discountValue}% OFF` : `৳${coupon.discountValue} OFF`}
                </span>
              </p>
              {coupon.minSpend && (
                <p className="text-neutral-400">
                  Minimum Cart Subtotal: <strong className="text-neutral-200">৳{coupon.minSpend}</strong>
                </p>
              )}
              <p className="text-neutral-400 text-[11px]">{coupon.description}</p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-neutral-800 text-xs text-neutral-400">
              <span className="font-mono">Used: {Number(coupon.usageCount) || 0} times</span>

              <button
                onClick={() => onDeleteCoupon(coupon.id)}
                className="text-red-400 hover:text-red-300 p-1 rounded hover:bg-red-500/10 transition-colors cursor-pointer"
                title="Delete Voucher"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
      )}
    </div>
  );
};
