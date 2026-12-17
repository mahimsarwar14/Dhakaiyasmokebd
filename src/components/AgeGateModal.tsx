import React, { useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { ShieldAlert, CheckCircle2 } from 'lucide-react';

interface AgeGateModalProps {
  onVerified: () => void;
  logoUrl?: string;
  storeName?: string;
}

const AGE_VERIFIED_KEY = 'dhakaiya_smoke_age_verified_v1';

const readAgeVerifiedFlag = (): boolean => {
  try {
    if (
      typeof window !== 'undefined' &&
      (window.sessionStorage?.getItem(AGE_VERIFIED_KEY) === 'true' ||
        window.localStorage?.getItem(AGE_VERIFIED_KEY) === 'true')
    ) {
      return true;
    }
  } catch {
    // Ignore storage errors in private/restricted mode
  }
  return false;
};

const writeAgeVerifiedFlag = (): void => {
  try {
    window.sessionStorage?.setItem(AGE_VERIFIED_KEY, 'true');
    window.localStorage?.setItem(AGE_VERIFIED_KEY, 'true');
  } catch {
    // Ignore storage errors
  }
};

export const AgeGateModal: React.FC<AgeGateModalProps> = ({
  onVerified,
  storeName = 'Dhakaiya Smoke'
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(() => !readAgeVerifiedFlag());
  const [denied, setDenied] = useState<boolean>(false);

  const handleConfirmAge = useCallback(() => {
    writeAgeVerifiedFlag();
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
    setIsOpen(false);
    onVerified();
  }, [onVerified]);

  if (!isOpen || typeof document === 'undefined') return null;

  const resolvedStoreName = (storeName || '').trim() || 'Dhakaiya Smoke';

  return createPortal(
    <div
      id="age-gate-modal"
      role="dialog"
      aria-label="21+ Adult Verification"
      style={{
        position: "fixed",
        zIndex: 2147483647,
        backdropFilter: "none",
        filter: "none"
      }}
      className="left-3 right-3 sm:left-4 sm:right-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] sm:bottom-4 mx-auto max-w-2xl rounded-2xl bg-neutral-900 border border-amber-500/40 p-3.5 sm:p-5 shadow-2xl text-white"
    >
      {denied ? (
        <div role="alert" className="text-xs sm:text-sm text-red-200 font-medium text-center">
          Access restricted. You must be at least 21 years old to browse or order from {resolvedStoreName}.
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-left">
            <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-xs sm:text-sm text-neutral-200 leading-snug">
              <strong className="text-amber-300">21+ Only:</strong> {resolvedStoreName} sells vaping products strictly for adults in Bangladesh.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              id="age-gate-exit-btn"
              onClick={() => setDenied(true)}
              className="px-3 py-2 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 text-xs font-semibold cursor-pointer"
            >
              Under 21
            </button>
            <button
              type="button"
              id="age-gate-confirm-btn"
              onClick={handleConfirmAge}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              I am 21+
            </button>
          </div>
        </div>
      )}
    </div>,
    document.body
  );
};
