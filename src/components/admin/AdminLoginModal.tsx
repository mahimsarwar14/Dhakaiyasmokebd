import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Lock,
  ShieldCheck,
  X,
  CheckCircle2,
  AlertTriangle,
  Eye,
  EyeOff,
  Mail,
  KeyRound,
  ArrowRight
} from 'lucide-react';
import { DhakaiyaLogo } from '../DhakaiyaLogo';
import {
  DEFAULT_OWNER_EMAIL,
  getLockoutRemainingSeconds,
  getOwnerEmail,
  isOwnerSetupComplete,
  setOwnerSessionActive,
  setupOwnerCredentials,
  verifyOwnerLogin
} from '../../utils/ownerAuth';
import { useFirebase } from '../../contexts/FirebaseContext';

interface AdminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  logoUrl?: string;
  storeName?: string;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  logoUrl,
  storeName
}) => {
  const [setupMode, setSetupMode] = useState<boolean>(() => !isOwnerSetupComplete());
  const [email, setEmail] = useState<string>(() => getOwnerEmail() || DEFAULT_OWNER_EMAIL);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lockoutSeconds, setLockoutSeconds] = useState<number>(0);
  const successTimerRef = useRef<number | null>(null);
  const { signInWithGoogle, signOutFirebase, isAuthLoading } = useFirebase();

  const handleGoogleOwnerLogin = async () => {
    setErrorMessage('');
    const res = await signInWithGoogle();
    if (!res.user) {
      if (res.error) setErrorMessage(res.error);
      return;
    }
    if (res.isAdmin) {
      setOwnerSessionActive(true);
      handleCompleteSuccess();
    } else {
      await signOutFirebase();
      setErrorMessage(
        `The account (${res.user.email || 'unknown'}) is not authorized as a store owner.`
      );
    }
  };

  useEffect(() => {
    if (isOpen) {
      const needsSetup = !isOwnerSetupComplete();
      setSetupMode(needsSetup);
      setEmail(needsSetup ? DEFAULT_OWNER_EMAIL : getOwnerEmail());
      setPassword('');
      setConfirmPassword('');
      setErrorMessage('');
      setIsSuccess(false);
      setIsSubmitting(false);
      setLockoutSeconds(getLockoutRemainingSeconds());
    } else if (successTimerRef.current) {
      window.clearTimeout(successTimerRef.current);
      successTimerRef.current = null;
    }

    return () => {
      if (successTimerRef.current) {
        window.clearTimeout(successTimerRef.current);
        successTimerRef.current = null;
      }
    };
  }, [isOpen]);

  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const timer = window.setInterval(() => {
      const remaining = getLockoutRemainingSeconds();
      setLockoutSeconds(remaining);
      if (remaining <= 0) {
        setErrorMessage('');
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockoutSeconds]);

  const handleCompleteSuccess = () => {
    setIsSuccess(true);
    setErrorMessage('');
    successTimerRef.current = window.setTimeout(() => {
      successTimerRef.current = null;
      onSuccess();
      setIsSuccess(false);
      setPassword('');
      setConfirmPassword('');
    }, 450);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || lockoutSeconds > 0) return;

    setErrorMessage('');
    setIsSubmitting(true);

    try {
      if (setupMode) {
        if (password !== confirmPassword) {
          setErrorMessage('Passwords do not match. Please re-enter.');
          setIsSubmitting(false);
          return;
        }
        const res = await setupOwnerCredentials(email, password);
        if (res.ok) {
          handleCompleteSuccess();
        } else {
          setErrorMessage(res.error || 'Could not save owner credentials.');
        }
      } else {
        const res = await verifyOwnerLogin(email, password);
        if (res.ok) {
          handleCompleteSuccess();
        } else {
          setErrorMessage(res.error || 'Invalid owner email or password.');
          if (res.lockedSeconds) {
            setLockoutSeconds(res.lockedSeconds);
          }
          setPassword('');
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          className={`relative w-full max-w-md bg-neutral-900 border rounded-2xl shadow-2xl overflow-hidden ${
            errorMessage ? 'border-red-500/70' : 'border-amber-500/40 shadow-amber-500/10'
          }`}
        >
          {/* Header Bar */}
          <div className="bg-neutral-950 px-6 py-4 border-b border-neutral-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white leading-none">
                  {setupMode ? 'Create Private Owner Login' : 'Private Owner Sign-In'}
                </h3>
                <span className="text-[10px] text-neutral-400">
                  Restricted Store Owner Control Studio
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors cursor-pointer"
              aria-label="Close owner login"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 space-y-5">
            {/* Logo Center */}
            <div className="text-center flex flex-col items-center justify-center space-y-2">
              <DhakaiyaLogo
                variant="full"
                size="sm"
                showTagline={false}
                logoUrl={logoUrl}
                storeName={storeName}
              />
              <p className="text-xs text-neutral-400 max-w-xs leading-relaxed">
                {setupMode
                  ? 'First-time setup: Set your private owner email and password. Only you will be able to sign in and edit products, photos, and store details.'
                  : 'Sign in with your private owner credentials to manage products, upload photos, and edit your storefront.'}
              </p>
            </div>

            {/* Firebase Google Owner Login */}
            <button
              type="button"
              disabled={isAuthLoading || isSubmitting || isSuccess}
              onClick={handleGoogleOwnerLogin}
              className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-neutral-100 text-neutral-900 font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer disabled:opacity-50"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>
                {isAuthLoading ? 'Signing in with Google...' : 'Sign in with Google (Cloud Sync)'}
              </span>
            </button>

            <div className="relative flex items-center justify-center">
              <div className="w-full border-t border-neutral-800" />
              <span className="px-2.5 bg-neutral-900 text-[10px] font-bold uppercase tracking-wider text-neutral-500 whitespace-nowrap">
                Or local owner password
              </span>
              <div className="w-full border-t border-neutral-800" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="text-neutral-400 font-semibold block mb-1">Owner Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    autoComplete="username"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrorMessage('');
                    }}
                    placeholder="owner@email.com"
                    className="w-full bg-neutral-950 border border-neutral-800 focus:border-amber-500 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-neutral-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-neutral-400 font-semibold block mb-1">
                  {setupMode ? 'Create Owner Password (min 6 chars)' : 'Owner Password'}
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete={setupMode ? 'new-password' : 'current-password'}
                    autoFocus
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setErrorMessage('');
                    }}
                    placeholder={setupMode ? 'Choose a strong password' : 'Enter your private password'}
                    className="w-full bg-neutral-950 border border-neutral-800 focus:border-amber-500 rounded-xl pl-10 pr-10 py-2.5 text-white placeholder-neutral-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300 cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {setupMode && (
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">
                    Confirm Owner Password
                  </label>
                  <div className="relative">
                    <ShieldCheck className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        setErrorMessage('');
                      }}
                      placeholder="Re-enter your password"
                      className="w-full bg-neutral-950 border border-neutral-800 focus:border-amber-500 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-neutral-600 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {errorMessage && (
                <div className="flex items-center gap-2 text-xs text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-2.5 rounded-xl">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {isSuccess && (
                <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-2.5 rounded-xl justify-center font-bold">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>Verified! Opening Owner Studio...</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting || lockoutSeconds > 0 || isSuccess}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all cursor-pointer disabled:opacity-50"
              >
                <span>
                  {lockoutSeconds > 0
                    ? `Locked (${lockoutSeconds}s)`
                    : isSubmitting
                    ? 'Verifying...'
                    : setupMode
                    ? 'Set Password & Enter Owner Studio'
                    : 'Unlock Owner Studio'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="pt-2 border-t border-neutral-800/80 text-center">
              <p className="text-[10px] text-neutral-500">
                Protected by salted SHA-256 verification • Hidden from storefront visitors
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
