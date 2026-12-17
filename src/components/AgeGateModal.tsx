import React, { useState, useEffect, useCallback } from 'react';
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
      window.sessionStorage?.getItem(AGE_VERIFIED_KEY) === 'true'
    ) {
      return true;
    }
  } catch {
    // Ignore sessionStorage errors in restricted/private mode
  }
  try {
    if (
      typeof window !== 'undefined' &&
      window.localStorage?.getItem(AGE_VERIFIED_KEY) === 'true'
    ) {
      return true;
    }
  } catch {
    // Ignore localStorage errors in restricted/private mode
  }
  return false;
};

const writeAgeVerifiedFlag = (): void => {
  try {
    window.sessionStorage?.setItem(AGE_VERIFIED_KEY, 'true');
  } catch {
    // Ignore sessionStorage errors
  }
  try {
    window.localStorage?.setItem(AGE_VERIFIED_KEY, 'true');
  } catch {
    // Ignore localStorage errors
  }
};

export const AgeGateModal: React.FC<AgeGateModalProps> = ({
  onVerified,
  logoUrl = './logo.png',
  storeName = 'Dhakaiya Smoke'
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(() => !readAgeVerifiedFlag());
  const [denied, setDenied] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [isOpen]);

  const handleConfirmAge = useCallback(() => {
    writeAgeVerifiedFlag();
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
    setIsOpen(false);
    onVerified();
  }, [onVerified]);

  if (!isOpen || typeof document === 'undefined') return null;

  const resolvedLogo = (logoUrl || '').trim() || './logo.png';
  const resolvedStoreName = (storeName || '').trim() || 'Dhakaiya Smoke';

  return createPortal(
    <div
      id="age-gate-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="age-gate-title"
      aria-describedby="age-gate-description"
      style={{
        position: 'fixed',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        zIndex: 2147483647,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        backgroundColor: 'rgba(10, 10, 11, 0.94)',
        opacity: 1,
        visibility: 'visible'
      }}
    >
      <div
        style={{ opacity: 1, visibility: 'visible' }}
        className="w-full max-w-md rounded-2xl bg-neutral-900 border border-neutral-800 p-6 sm:p-8 text-center shadow-2xl space-y-5"
      >
        <div className="flex flex-col items-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-neutral-950 border border-amber-500/40 flex items-center justify-center overflow-hidden p-2">
            <img
              src={resolvedLogo}
              alt={`${resolvedStoreName} logo`}
              width={64}
              height={64}
              fetchPriority="high"
              className="w-full h-full object-contain"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-extrabold uppercase tracking-wider">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
            21+ Adult Verification
          </span>

          <h2
            id="age-gate-title"
            className="text-xl sm:text-2xl font-extrabold text-white tracking-tight"
          >
            Welcome to {resolvedStoreName}
          </h2>
        </div>

        <p
          id="age-gate-description"
          className="text-sm leading-relaxed text-neutral-200"
        >
          This storefront sells vaping hardware, nicotine e-liquids, and accessories intended strictly for adults aged <strong className="text-white">21 years or older</strong>. Please verify your age to enter.
        </p>

        {denied ? (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-red-950/60 border border-red-500/50 text-red-200 text-xs sm:text-sm font-medium"
          >
            Access restricted. You must be at least 21 years old to browse or order from {resolvedStoreName}.
          </div>
        ) : (
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              id="age-gate-confirm-btn"
              autoFocus
              onClick={handleConfirmAge}
              className="w-full py-3.5 px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-extrabold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>I am 21 or Older — Enter Store</span>
            </button>

            <button
              type="button"
              id="age-gate-exit-btn"
              onClick={() => setDenied(true)}
              className="w-full py-2.5 px-4 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-white font-semibold text-xs transition-colors cursor-pointer"
            >
              I am Under 21 — Exit
            </button>
          </div>
        )}

        <p className="text-xs text-neutral-300 leading-relaxed pt-1">
          By entering, you confirm that you meet the legal age requirement in Bangladesh.
        </p>
      </div>
    </div>,
    document.body
  );
};
