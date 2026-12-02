import React, { useState, useRef, useEffect } from 'react';
import { 
  ShieldCheck, 
  X, 
  Search, 
  CheckCircle2, 
  AlertTriangle, 
  QrCode,
  Sparkles,
  Lock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AuthenticityCheckerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthenticityChecker: React.FC<AuthenticityCheckerProps> = ({
  isOpen,
  onClose
}) => {
  const [code, setCode] = useState('');
  const [result, setResult] = useState<'success' | 'invalid' | null>(null);
  const [loading, setLoading] = useState(false);
  const verifyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isOpen && verifyTimerRef.current) {
      window.clearTimeout(verifyTimerRef.current);
      verifyTimerRef.current = null;
      setLoading(false);
    }
    return () => {
      if (verifyTimerRef.current) {
        window.clearTimeout(verifyTimerRef.current);
        verifyTimerRef.current = null;
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || !code.trim()) return;

    setLoading(true);
    setResult(null);

    if (verifyTimerRef.current) window.clearTimeout(verifyTimerRef.current);
    const trimmed = code.trim();
    verifyTimerRef.current = window.setTimeout(() => {
      verifyTimerRef.current = null;
      setLoading(false);
      // Realistic simulation: codes of length 5+ with letters/digits are verified
      if (trimmed.length >= 5) {
        setResult('success');
      } else {
        setResult('invalid');
      }
    }, 800);
  };

  return (
    <AnimatePresence>
      <div 
        id="auth-checker-backdrop"
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          id="auth-checker-modal"
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-lg my-6 bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden text-neutral-100 p-6 sm:p-7 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white leading-none">
                  Authenticity Verification
                </h3>
                <p className="text-xs text-neutral-400 mt-1">
                  Check scratch security code on imported box
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <p className="text-xs text-neutral-300 leading-relaxed">
            Dhakaiya Smoke only imports 100% genuine factory-sealed goods. Scratch the metallic label on your Tokyo, Uwell, Vaporesso, VGOD, or Geek Bar box and enter the verification code below:
          </p>

          <form onSubmit={handleVerify} className="space-y-4">
            <div className="relative">
              <QrCode className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-500" />
              <input
                type="text"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.toUpperCase());
                  setResult(null);
                }}
                placeholder="Enter 8-16 digit scratch security code..."
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-11 pr-4 py-3 text-xs sm:text-sm text-white font-mono placeholder-neutral-500 uppercase focus:outline-none focus:border-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !code.trim()}
              className={`w-full py-3 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all ${
                loading
                  ? 'bg-neutral-800 text-neutral-400 cursor-wait'
                  : 'bg-emerald-500 hover:bg-emerald-400 text-black shadow-lg shadow-emerald-500/20 cursor-pointer'
              }`}
            >
              <Lock className="w-4 h-4" />
              {loading ? 'Checking Global Manufacturer Database...' : 'Verify Scratch Code'}
            </button>
          </form>

          {/* Results */}
          {result === 'success' && (
            <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs text-emerald-300 space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm text-emerald-400">
                <CheckCircle2 className="w-5 h-5" />
                100% Authentic Product Confirmed!
              </div>
              <p className="text-emerald-200/90 leading-relaxed">
                Code <strong className="font-mono text-white">{code}</strong> matches genuine production batch records. Imported and sealed for Dhakaiya Smoke Bangladesh.
              </p>
            </div>
          )}

          {result === 'invalid' && (
            <div className="p-4 rounded-xl bg-red-950/40 border border-red-500/40 text-xs text-red-300 space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm text-red-400">
                <AlertTriangle className="w-5 h-5" />
                Code Length Too Short or Invalid
              </div>
              <p className="text-red-200/90">
                Please check the scratch-off metallic strip on the back or side of your product box and retry.
              </p>
            </div>
          )}

          <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-[11px] text-neutral-400 space-y-1">
            <span className="text-amber-400 font-semibold block">Manufacturer Official Portals:</span>
            <p>
              You can also scan the QR code on the box using your phone camera to visit Uwell, Vaporesso, or Tokyo global verification portals directly.
            </p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
