import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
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
  verifyOwnerLogin
} from '../../utils/ownerAuth';
import { useFirebase } from '../../contexts/FirebaseContext';

const AUTHORIZED_OWNER_EMAILS = [String(DEFAULT_OWNER_EMAIL || '').toLowerCase()].filter(Boolean);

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
  storeName = 'Dhakaiya Smoke'
}) => {
  const [hasLocalCredentials, setHasLocalCredentials] = useState<boolean>(() =>
    Boolean(isOwnerSetupComplete())
  );
  const [email, setEmail] = useState<string>(() => String(getOwnerEmail() || ''));
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [lockoutSeconds, setLockoutSeconds] = useState<number>(0);
  const successTimerRef = useRef<number | null>(null);

  const firebaseCtx = useFirebase();
  const signInWithGoogle = firebaseCtx?.signInWithGoogle;
  const signOutFirebase = firebaseCtx?.signOutFirebase;
  const isAuthLoading = Boolean(firebaseCtx?.isAuthLoading);

  const safeStoreName = String(storeName || 'Dhakaiya Smoke');
  const safeLogoUrl = typeof logoUrl === 'string' && logoUrl.trim() ? logoUrl : undefined;

  const handleCompleteSuccess = () => {
    setIsSuccess(true);
    setErrorMessage('');
    if (successTimerRef.current !== null) {
      window.clearTimeout(successTimerRef.current);
    }
    successTimerRef.current = window.setTimeout(() => {
      successTimerRef.current = null;
      setIsSuccess(false);
      setPassword('');
      onSuccess();
    }, 350);
  };

  const handleGoogleOwnerLogin = async () => {
    if (!signInWithGoogle || isAuthLoading || isSubmitting || isSuccess) return;
    setErrorMessage('');
    setIsSubmitting(true);
    try {
      const res = await signInWithGoogle();
      if (!res?.user) {
        if (res?.error) {
          setErrorMessage(String(res.error));
        }
        return;
      }

      const signedInEmail = String(res.user.email || '').trim().toLowerCase();
      const isAuthorizedOwner =
        Boolean(res.isAdmin) &&
        (AUTHORIZED_OWNER_EMAILS.length === 0 || AUTHORIZED_OWNER_EMAILS.includes(signedInEmail));

      if (isAuthorizedOwner) {
        setOwnerSessionActive(true, signedInEmail);
        handleCompleteSuccess();
      } else {
        if (signOutFirebase) {
          await signOutFirebase();
        }
        setErrorMessage(
          `The account (${signedInEmail || 'unknown'}) is not authorized as a store owner.`
        );
      }
    } catch {
      setErrorMessage('Google sign-in failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (!isOpen) {
      if (successTimerRef.current !== null) {
        window.clearTimeout(successTimerRef.current);
        successTimerRef.current = null;
      }
      return;
    }

    const localReady = Boolean(isOwnerSetupComplete());
    setHasLocalCredentials(localReady);
    setEmail(localReady ? String(getOwnerEmail() || '') : '');
    setPassword('');
    setErrorMessage('');
    setIsSuccess(false);
    setIsSubmitting(false);
    setLockoutSeconds(Number(getLockoutRemainingSeconds()) || 0);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = prevOverflow;
      if (successTimerRef.current !== null) {
        window.clearTimeout(successTimerRef.current);
        successTimerRef.current = null;
      }
    };
  }, [isOpen]);

  useEffect(() => {
    if (lockoutSeconds <= 0) return;
    const timer = window.setInterval(() => {
      const remaining = Number(getLockoutRemainingSeconds()) || 0;
      setLockoutSeconds(remaining);
      if (remaining <= 0) {
        setErrorMessage('');
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockoutSeconds]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasLocalCredentials || isSubmitting || lockoutSeconds > 0 || isSuccess) return;

    setErrorMessage('');
    setIsSubmitting(true);

    try {
      const res = await verifyOwnerLogin(email, password);
      if (res?.ok) {
        handleCompleteSuccess();
      } else {
        setErrorMessage(String(res?.error || 'Invalid owner email or password.'));
        if (res?.lockedSeconds) {
          setLockoutSeconds(Number(res.lockedSeconds) || 0);
        }
        setPassword('');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen || typeof document === 'undefined' || !document.body) {
    return null;
  }

  return createPortal(
    <div
      id="admin-login-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Private Owner Sign-In"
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
        padding: '16px',
        backgroundColor: 'rgba(0, 0, 0, 0.88)',
        backdropFilter: 'none',
        filter: 'none'
      }}
    >
      <div
        id="admin-login-modal"
        onClick={(e) => e.stopPropagation()}
        style={{
          opacity: 1,
          filter: 'none',
          transform: 'none'
        }}
        className={`relative w-full max-w-md max-h-[90dvh] overflow-y-auto bg-neutral-900 border rounded-2xl shadow-2xl text-neutral-100 ${
          errorMessage ? 'border-red-500/70' : 'border-amber-500/40 shadow-amber-500/10'
        }`}
      >
        <div className="bg-neutral-950 px-6 py-4 border-b border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white leading-none">
                Private Owner Sign-In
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
          <div className="text-center flex flex-col items-center justify-center space-y-2">
            <DhakaiyaLogo
              variant="full"
              size="sm"
              showTagline={false}
              logoUrl={safeLogoUrl}
              storeName={safeStoreName}
            />
            <p className="text-xs text-neutral-400 max-w-xs leading-relaxed">
              Sign in with your authorized Store Owner Google account to access Owner Studio from
              any device.
            </p>
          </div>

          <button
            type="button"
            disabled={isAuthLoading || isSubmitting || isSuccess}
            onClick={() => void handleGoogleOwnerLogin()}
            className="w-full py-3 px-4 rounded-xl bg-white hover:bg-neutral-100 text-neutral-900 font-extrabold text-xs flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer disabled:opacity-50"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>
              {isAuthLoading || isSubmitting
                ? 'Verifying Owner Account...'
                : 'Sign in with Google (Authorized Owner)'}
            </span>
          </button>

          {!hasLocalCredentials && Boolean(errorMessage) && (
            <div className="flex items-center gap-2 text-xs text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-2.5 rounded-xl">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {!hasLocalCredentials && isSuccess && (
            <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-2.5 rounded-xl justify-center font-bold">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>Verified! Opening Owner Studio...</span>
            </div>
          )}

          {hasLocalCredentials && (
            <>
              <div className="relative flex items-center justify-center">
                <div className="w-full border-t border-neutral-800" />
                <span className="px-2.5 bg-neutral-900 text-[10px] font-bold uppercase tracking-wider text-neutral-500 whitespace-nowrap">
                  Or local owner password
                </span>
                <div className="w-full border-t border-neutral-800" />
              </div>

              <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5 text-xs">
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
                    Owner Password
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setErrorMessage('');
                      }}
                      placeholder="Enter your private password"
                      className="w-full bg-neutral-950 border border-neutral-800 focus:border-amber-500 rounded-xl pl-10 pr-10 py-2.5 text-white placeholder-neutral-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300 cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {Boolean(errorMessage) && (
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
                      : 'Unlock Owner Studio'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </>
          )}

          <div className="pt-2 border-t border-neutral-800/80 text-center">
            <p className="text-[10px] text-neutral-500">
              Protected by verified Owner Google Auth • New-device password setup disabled
            </p>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
