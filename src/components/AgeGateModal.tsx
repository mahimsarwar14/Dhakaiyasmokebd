import React, { useState, useEffect } from 'react';
import { ShieldAlert, CheckCircle2, AlertTriangle, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { DhakaiyaLogo } from './DhakaiyaLogo';
import { safeGetStorageItem, safeSetStorageItem } from '../utils/storage';

interface AgeGateModalProps {
  onVerified: () => void;
  logoUrl?: string;
  storeName?: string;
}

export const AgeGateModal: React.FC<AgeGateModalProps> = ({
  onVerified,
  logoUrl,
  storeName = 'Dhakaiya Smoke'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isRestricted, setIsRestricted] = useState(false);

  useEffect(() => {
    const isAgeVerified = safeGetStorageItem('dhakaiya_smoke_age_verified');
    if (!isAgeVerified) {
      setIsOpen(true);
    }
  }, []);

  const handleConfirm = () => {
    safeSetStorageItem('dhakaiya_smoke_age_verified', 'true');
    setIsRestricted(false);
    setIsOpen(false);
    onVerified();
  };

  const handleDecline = () => {
    setIsRestricted(true);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div
        id="age-gate-backdrop"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md"
      >
        <motion.div
          id="age-gate-modal"
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-lg overflow-hidden bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl text-neutral-100"
        >
          {/* Top glowing bar */}
          <div className="h-2 bg-gradient-to-r from-amber-500 via-red-500 to-amber-500 animate-pulse" />

          <div className="p-6 sm:p-8 space-y-6">
            {/* Official Store Logo & Title */}
            <div className="text-center flex flex-col items-center justify-center space-y-3">
              <DhakaiyaLogo
                variant="full"
                size="lg"
                showTagline={true}
                logoUrl={logoUrl}
                storeName={storeName}
              />

              <div className="space-y-1 pt-1">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-red-500/10 text-red-400 border border-red-500/20">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Legal Age Verification (21+)
                </div>
                <p className="text-xs sm:text-sm text-neutral-400">
                  Bangladesh&apos;s Premium Online Vape &amp; E-Liquid Destination
                </p>
              </div>
            </div>

            {isRestricted ? (
              <div className="p-5 rounded-xl bg-red-950/30 border border-red-500/30 text-center space-y-4">
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-red-400">21+ Access Restricted</h3>
                  <p className="text-xs text-neutral-300 leading-relaxed">
                    You must be at least 21 years old to browse or purchase nicotine and vaping products from {storeName}. Please close this tab to exit.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsRestricted(false)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Go Back to Age Verification
                </button>
              </div>
            ) : (
              <>
                {/* Advisory Box */}
                <div className="p-4 rounded-xl bg-neutral-950/70 border border-neutral-800/80 space-y-2 text-xs sm:text-sm text-neutral-300">
                  <div className="flex items-center gap-2 text-amber-400 font-semibold text-xs uppercase">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                    Nicotine &amp; Regulatory Notice
                  </div>
                  <p className="leading-relaxed text-neutral-400 text-xs">
                    This website contains nicotine and electronic cigarette products intended strictly for adult vapers of legal smoking age (21 years or older).
                    By entering this site, you certify that you meet the legal age requirements in Bangladesh.
                  </p>
                </div>

                {/* Question */}
                <div className="text-center">
                  <p className="text-sm font-medium text-neutral-200">
                    Are you 21 years of age or older?
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    id="age-gate-decline-btn"
                    onClick={handleDecline}
                    className="w-full py-3 px-4 rounded-xl border border-neutral-700 bg-neutral-800/50 hover:bg-neutral-800 text-neutral-300 hover:text-white text-sm font-medium transition duration-200 cursor-pointer"
                  >
                    I am under 21
                  </button>
                  <button
                    type="button"
                    id="age-gate-confirm-btn"
                    onClick={handleConfirm}
                    className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-sm shadow-lg shadow-amber-500/20 transition duration-200 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    I am 21 or older
                  </button>
                </div>

                <p className="text-center text-[11px] text-neutral-500">
                  Your age verification will be saved securely in your browser session.
                </p>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
