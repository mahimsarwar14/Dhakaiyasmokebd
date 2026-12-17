import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, ShieldCheck, Zap } from 'lucide-react';
import { DhakaiyaLogo } from './DhakaiyaLogo';

interface SplashIntroAnimationProps {
  onComplete: () => void;
  durationSeconds?: number;
  subtitle?: string;
  logoUrl?: string;
  storeName?: string;
}

export const SplashIntroAnimation: React.FC<SplashIntroAnimationProps> = ({
  onComplete,
  durationSeconds = 5,
  subtitle = 'Fast Nationwide Delivery • 100% Authentic Imports',
  logoUrl,
  storeName
}) => {
  const safeDuration = Math.max(1, Number(durationSeconds) || 5);
  const [timeLeft, setTimeLeft] = useState(safeDuration);
  const [isVisible, setIsVisible] = useState(true);
  const completedRef = useRef(false);
  const fallbackTimeoutRef = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const finishOnce = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    if (fallbackTimeoutRef.current !== null) {
      window.clearTimeout(fallbackTimeoutRef.current);
      fallbackTimeoutRef.current = null;
    }
    onCompleteRef.current();
  }, []);

  const handleClose = useCallback(() => {
    setIsVisible((prev) => {
      if (!prev) return prev;
      if (fallbackTimeoutRef.current === null) {
        fallbackTimeoutRef.current = window.setTimeout(() => {
          finishOnce();
        }, 700);
      }
      return false;
    });
  }, [finishOnce]);

  useEffect(() => {
    const startTime = Date.now();
    const totalMs = safeDuration * 1000;

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remainingMs = Math.max(0, totalMs - elapsed);
      const remainingSec = Math.ceil(remainingMs / 1000);
      setTimeLeft(remainingSec);

      if (remainingMs <= 0) {
        window.clearInterval(interval);
        handleClose();
      }
    }, 100);

    return () => {
      window.clearInterval(interval);
      if (fallbackTimeoutRef.current !== null) {
        window.clearTimeout(fallbackTimeoutRef.current);
        fallbackTimeoutRef.current = null;
      }
    };
  }, [safeDuration, handleClose]);

  return (
    <AnimatePresence mode="wait" onExitComplete={finishOnce}>
      {isVisible && (
        <motion.div
          key="dhakaiya-splash-intro"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="fixed inset-0 z-[100] bg-neutral-950 flex flex-col items-center justify-center overflow-hidden select-none"
        >
          {/* Ambient Vapor Glow & Particle Background */}
          <div className="absolute inset-0 pointer-events-none">
            {/* Golden radial background glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] sm:w-[800px] h-[600px] sm:h-[800px] bg-[radial-gradient(circle_at_center,rgba(217,119,6,0.20)_0%,rgba(245,158,11,0.08)_40%,transparent_72%)] rounded-full animate-pulse" />

            {/* Secondary smoke glow */}
            <div className="absolute top-1/3 left-1/4 w-72 h-72 bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.14)_0%,transparent_70%)] rounded-full" />
            <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-[radial-gradient(circle_at_center,rgba(239,68,68,0.14)_0%,transparent_70%)] rounded-full" />

            {/* Rising smoke rings SVG simulation */}
            <svg
              className="absolute inset-0 w-full h-full opacity-20"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <radialGradient id="smokeGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.4" />
                  <stop offset="60%" stopColor="#d97706" stopOpacity="0.1" />
                  <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle
                cx="50%"
                cy="50%"
                r="180"
                fill="none"
                stroke="url(#smokeGlow)"
                strokeWidth="1.5"
                className="animate-ping"
                style={{ animationDuration: '4s' }}
              />
              <circle
                cx="50%"
                cy="50%"
                r="280"
                fill="none"
                stroke="url(#smokeGlow)"
                strokeWidth="1"
                className="animate-ping"
                style={{ animationDuration: '6s' }}
              />
            </svg>
          </div>

          {/* Center Logo Showcase Container */}
          <div className="relative z-10 max-w-lg w-full px-6 flex flex-col items-center text-center space-y-7">
            {/* Animated Logo Container with Golden Light Trace */}
            <motion.div
              initial={{ scale: 0.7, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="relative"
            >
              {/* Outer Golden Aura Ring */}
              <div className="absolute -inset-4 bg-[radial-gradient(ellipse_at_center,rgba(245,158,11,0.28)_0%,rgba(217,119,6,0.10)_50%,transparent_75%)] rounded-3xl animate-pulse" />

              {/* Logo Emblem Box */}
              <div className="relative p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-neutral-900/98 to-[#0a0a0c]/98 border-2 border-amber-500/50 shadow-[inset_0_1px_0_rgba(251,191,36,0.2),0_20px_50px_rgba(0,0,0,0.65)] flex flex-col items-center justify-center">
                {/* Official Dhakaiya Smoke Logo */}
                <DhakaiyaLogo
                  variant="full"
                  size="xl"
                  showTagline={false}
                  logoUrl={logoUrl}
                  storeName={storeName}
                />

                {/* Animated Gold Shimmer Line */}
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 1.2, delay: 0.3, ease: 'easeOut' }}
                  className="h-0.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent mt-4 mb-3"
                />

                {/* Tagline Reveal */}
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.6 }}
                  className="space-y-1 text-center"
                >
                  <p className="text-xs sm:text-sm font-extrabold tracking-[0.25em] uppercase text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-yellow-300">
                    YOUR TRUSTED VAPE SHOP
                  </p>
                  <p className="text-[11px] sm:text-xs text-neutral-400 font-medium">
                    {subtitle}
                  </p>
                </motion.div>
              </div>
            </motion.div>

            {/* Badges strip */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
              className="flex flex-wrap items-center justify-center gap-2 pt-1"
            >
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/30">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                100% Genuine Scratch Codes
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-neutral-900 text-neutral-300 border border-neutral-800">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                Same-Day Dhaka Express
              </span>
            </motion.div>

            {/* Progress Countdown & Skip Action */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.5 }}
              className="w-full space-y-3 pt-2"
            >
              {/* Progress Bar */}
              <div className="w-full bg-neutral-800/80 rounded-full h-1.5 overflow-hidden p-0.5 border border-neutral-700/50">
                <motion.div
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: safeDuration, ease: 'linear' }}
                  className="h-full bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-300 rounded-full shadow-sm shadow-amber-400/50"
                />
              </div>

              {/* Action Bar */}
              <div className="flex items-center justify-between text-xs px-1">
                <span className="text-neutral-400 font-mono flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                  Entering shop in <strong className="text-white">{timeLeft}s</strong>...
                </span>

                <button
                  type="button"
                  id="skip-splash-intro-btn"
                  onClick={handleClose}
                  className="group flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs shadow-lg shadow-amber-500/20 transition-all cursor-pointer hover:scale-105 active:scale-95"
                >
                  <span>Enter Store Now</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
