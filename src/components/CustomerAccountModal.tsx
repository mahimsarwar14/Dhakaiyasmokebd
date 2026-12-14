import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, User, Award, LogOut, Package, MapPin } from 'lucide-react';
import { CustomerAccount, Order } from '../types';
import { CustomerAuthForm } from './CustomerAuthForm';
import { DhakaiyaLogo } from './DhakaiyaLogo';

interface CustomerAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCustomer?: CustomerAccount | null;
  accounts?: CustomerAccount[];
  orders?: Order[];
  logoUrl?: string;
  storeName?: string;
  onAuthenticated: (account: CustomerAccount, isNewAccount: boolean) => void;
  onUpdateProfile: (updated: CustomerAccount) => void;
  onSignOut: () => void;
  onTrackOrder?: (orderId: string) => void;
}

export const CustomerAccountModal: React.FC<CustomerAccountModalProps> = ({
  isOpen,
  onClose,
  currentCustomer = null,
  accounts = [],
  orders = [],
  logoUrl,
  storeName = 'Dhakaiya Smoke',
  onAuthenticated,
  onSignOut,
  onTrackOrder
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen || typeof document === 'undefined' || !document.body) {
    return null;
  }

  const safeAccounts = Array.isArray(accounts) ? accounts : [];
  const safeOrders = Array.isArray(orders) ? orders : [];
  const customerOrders = currentCustomer
    ? safeOrders.filter(
        (o) =>
          (currentCustomer.id && o.customerAccountId === currentCustomer.id) ||
          (currentCustomer.phone && o.customer?.phone === currentCustomer.phone)
      )
    : [];

  return createPortal(
    <div
      id="customer-account-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Customer Account"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100dvh',
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '14px',
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        backdropFilter: 'none',
        filter: 'none'
      }}
    >
      <div
        id="customer-account-modal"
        onClick={(e) => e.stopPropagation()}
        style={{
          opacity: 1,
          filter: 'none',
          transform: 'none',
          maxHeight: '90dvh'
        }}
        className="w-full max-w-lg bg-neutral-950 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden text-neutral-100 flex flex-col"
      >
        <div className="px-5 py-4 bg-neutral-900 border-b border-neutral-800 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <DhakaiyaLogo
              variant="icon"
              size="sm"
              logoUrl={logoUrl}
              storeName={storeName || 'Dhakaiya Smoke'}
            />
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white leading-tight">
                {currentCustomer ? 'My Account & Points' : 'Customer Sign In / Sign Up'}
              </h2>
              <p className="text-[11px] text-neutral-400">
                {storeName || 'Dhakaiya Smoke'} Loyalty &amp; Orders
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close customer account modal"
            className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-5">
          {!currentCustomer ? (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-200 flex items-center gap-2.5">
                <Award className="w-4 h-4 text-amber-400 flex-shrink-0" aria-hidden="true" />
                <span>Sign in or register to earn loyalty points and view past orders.</span>
              </div>
              <CustomerAuthForm
                accounts={safeAccounts}
                storeName={storeName || 'Dhakaiya Smoke'}
                onAuthenticated={(acc, isNew) => {
                  onAuthenticated(acc, isNew);
                }}
              />
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 flex-shrink-0">
                    <User className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-extrabold text-white text-sm truncate">
                      {currentCustomer.fullName || 'Member'}
                    </p>
                    <p className="text-neutral-400 font-mono text-[11px] truncate">
                      {currentCustomer.phone || ''}
                    </p>
                  </div>
                </div>

                <div className="text-right flex-shrink-0">
                  <span className="block text-[10px] uppercase text-neutral-400">Points</span>
                  <span className="text-base font-black text-amber-400 font-mono">
                    {(Number(currentCustomer.pointsBalance) || 0).toLocaleString()} pts
                  </span>
                </div>
              </div>

              {currentCustomer.address && (
                <div className="p-3.5 rounded-xl bg-neutral-900/70 border border-neutral-800 flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="space-y-0.5">
                    <span className="font-bold text-neutral-300 block">Saved Delivery Address</span>
                    <p className="text-neutral-400 leading-relaxed">{currentCustomer.address}</p>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <h3 className="font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                  Recent Orders ({customerOrders.length})
                </h3>

                {customerOrders.length === 0 ? (
                  <p className="text-neutral-500 bg-neutral-900/50 border border-neutral-800 rounded-xl p-3">
                    No orders linked to this account yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {customerOrders.slice(0, 5).map((ord) => (
                      <div
                        key={ord.orderId}
                        className="p-3 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-between gap-2"
                      >
                        <div>
                          <p className="font-bold text-white font-mono">#{ord.orderId}</p>
                          <p className="text-[11px] text-neutral-400">
                            {ord.status || 'Processing'} • ৳{(Number(ord.total) || 0).toLocaleString()}
                          </p>
                        </div>
                        {onTrackOrder && (
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onTrackOrder(ord.orderId);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-amber-300 font-bold text-[11px] cursor-pointer"
                          >
                            Track
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={onSignOut}
                className="w-full py-2.5 px-4 rounded-xl bg-neutral-900 hover:bg-red-950/50 text-neutral-300 hover:text-red-300 border border-neutral-800 font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
