import React, { useRef } from 'react';
import { motion } from 'motion/react';

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  withSheenBorder?: boolean;
}

export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = '',
  withSheenBorder = false
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty('--spot-x', `${x.toFixed(1)}%`);
    el.style.setProperty('--spot-y', `${y.toFixed(1)}%`);
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      className={`vibe-spotlight-card vibe-detent rounded-2xl ${
        withSheenBorder ? 'vibe-sheen-frame p-[1px]' : ''
      } ${className}`}
    >
      <div className="relative z-[2] h-full w-full rounded-[inherit] bg-neutral-900/95">
        {children}
      </div>
    </div>
  );
};

interface AmbientMotesProps {
  count?: number;
  className?: string;
}

export const AmbientMotes: React.FC<AmbientMotesProps> = ({
  count = 7,
  className = ''
}) => {
  const motes = Array.from({ length: count }, (_, idx) => {
    const leftPct = 10 + ((idx * 13) % 80);
    const sizePx = 3 + (idx % 3) * 2;
    const durationSec = 5.5 + (idx % 4) * 1.4;
    const delaySec = -(idx * 0.9);
    const driftPx = idx % 2 === 0 ? 14 : -14;
    const isAmber = idx % 3 !== 0;

    return {
      id: idx,
      style: {
        left: `${leftPct}%`,
        bottom: '6%',
        width: `${sizePx}px`,
        height: `${sizePx}px`,
        '--duration': `${durationSec}s`,
        '--delay': `${delaySec}s`,
        '--drift-x': `${driftPx}px`,
        backgroundColor: isAmber
          ? 'rgba(245, 158, 11, 0.45)'
          : 'rgba(16, 185, 129, 0.35)',
        boxShadow: isAmber
          ? '0 0 10px rgba(245, 158, 11, 0.35)'
          : '0 0 10px rgba(16, 185, 129, 0.25)'
      } as React.CSSProperties
    };
  });

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {motes.map((mote) => (
        <span key={mote.id} className="vibe-mote" style={mote.style} />
      ))}
    </div>
  );
};

interface VariantSwapBadgeProps {
  value: string;
  className?: string;
}

export const VariantSwapBadge: React.FC<VariantSwapBadgeProps> = ({
  value,
  className = ''
}) => {
  return (
    <motion.span
      key={value}
      initial={{ opacity: 0, y: 6, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      className={`inline-block ${className}`}
    >
      {value}
    </motion.span>
  );
};
