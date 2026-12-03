import React from 'react';
import { BellRing, Check, Eye, Volume2, X } from 'lucide-react';
import { Order } from '../../types';

interface NewOrderAlertBannerProps {
  latestNewOrder: Order | null;
  unseenCount: number;
  browserPermission: NotificationPermission | 'unsupported';
  onRequestBrowserPermission: () => void;
  onAcknowledgeAll: () => void;
  onInspectOrder: (order: Order) => void;
  onDismissLatest: () => void;
}

export const NewOrderAlertBanner: React.FC<NewOrderAlertBannerProps> = ({
  latestNewOrder,
  unseenCount,
  browserPermission,
  onRequestBrowserPermission,
  onAcknowledgeAll,
  onInspectOrder,
  onDismissLatest
}) => {
  if (!latestNewOrder && unseenCount <= 0) return null;

  return (
    <div
      role="alert"
      className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-neutral-900 to-emerald-500/15 border border-amber-500/50 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-3"
    >
      <div className="flex items-start sm:items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-500 text-black flex items-center justify-center flex-shrink-0 shadow-lg shadow-amber-500/25">
          <BellRing className="w-5 h-5 animate-bounce" />
        </div>
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs sm:text-sm font-extrabold text-amber-300">
              New Order Alert!
            </span>
            {unseenCount > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500 text-black font-mono">
                {unseenCount} NEW
              </span>
            )}
            {latestNewOrder && (
              <span className="text-xs font-mono font-bold text-white">
                #{latestNewOrder.orderId}
              </span>
            )}
          </div>
          {latestNewOrder && (
            <p className="text-xs text-neutral-300">
              <strong className="text-white">
                {latestNewOrder.customer?.fullName || 'Customer'}
              </strong>{' '}
              ({latestNewOrder.customer?.phone || 'N/A'}) •{' '}
              <span className="text-emerald-400 font-mono font-bold">
                ৳{(Number(latestNewOrder.total) || 0).toLocaleString()}
              </span>{' '}
              • {latestNewOrder.customer?.cityArea || 'Bangladesh'}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {browserPermission === 'default' && (
          <button
            type="button"
            onClick={onRequestBrowserPermission}
            className="px-3 py-1.5 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Enable Pop-Up Alerts</span>
          </button>
        )}

        {latestNewOrder && (
          <button
            type="button"
            onClick={() => onInspectOrder(latestNewOrder)}
            className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>View Order</span>
          </button>
        )}

        {unseenCount > 0 && (
          <button
            type="button"
            onClick={onAcknowledgeAll}
            className="px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Mark Seen</span>
          </button>
        )}

        <button
          type="button"
          onClick={onDismissLatest}
          className="p-1.5 rounded-lg bg-neutral-950 hover:bg-neutral-800 text-neutral-400 hover:text-white cursor-pointer"
          aria-label="Dismiss new order alert"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
