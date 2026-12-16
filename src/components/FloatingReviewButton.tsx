import React from 'react';
import { createPortal } from 'react-dom';
import { Star } from 'lucide-react';

interface FloatingReviewButtonProps {
  isMobile?: boolean;
  isAdminBarVisible?: boolean;
}

export const FloatingReviewButton: React.FC<FloatingReviewButtonProps> = ({
  isMobile = false,
  isAdminBarVisible = false
}) => {
  if (typeof document === 'undefined') return null;

  const bottomPx = isMobile ? (isAdminBarVisible ? 248 : 204) : 188;
  const rightPx = isMobile ? 16 : 24;

  const handleScrollToReviews = () => {
    const el = document.getElementById('feedback-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return createPortal(
    <button
      type="button"
      id="floating-review-btn"
      onClick={handleScrollToReviews}
      aria-label="Leave a customer review"
      style={{
        position: 'fixed',
        bottom: `${bottomPx}px`,
        right: `${rightPx}px`,
        maxWidth: isMobile ? `calc(100vw - ${rightPx * 2}px)` : undefined,
        zIndex: 99975,
        opacity: 1,
        filter: 'none'
      }}
      className="h-10 px-3 sm:px-3.5 rounded-full bg-neutral-900 hover:bg-neutral-800 text-amber-300 border border-amber-500/40 shadow-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
    >
      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
      <span className="hidden sm:inline">Reviews</span>
    </button>,
    document.body
  );
};
