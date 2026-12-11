import React from 'react';
import { Star } from 'lucide-react';

interface FloatingReviewButtonProps {
  isMobile?: boolean;
  isAdminBarVisible?: boolean;
}

export const FloatingReviewButton: React.FC<FloatingReviewButtonProps> = ({
  isMobile = false,
  isAdminBarVisible = false
}) => {
  const handleJumpToReview = () => {
    const section = document.getElementById('feedback-section');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      const input = document.getElementById('review-author-input') as HTMLInputElement | null;
      input?.focus({ preventScroll: true });
    }, 450);
  };

  // Shift up if the Owner Preview bar is visible on the bottom-left
  const positionClass = isMobile
    ? isAdminBarVisible
      ? 'bottom-36 left-3'
      : 'bottom-20 left-3'
    : isAdminBarVisible
    ? 'bottom-20 left-5'
    : 'bottom-6 left-5';

  return (
    <button
      type="button"
      onClick={handleJumpToReview}
      aria-label="Write a review"
      className={`vibe-detent fixed ${positionClass} z-40 flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-neutral-900/95 hover:bg-neutral-800 border border-amber-500/50 text-amber-300 hover:text-amber-200 shadow-xl shadow-black/40 backdrop-blur-md transition-all cursor-pointer`}
    >
      <Star className="w-4 h-4 fill-amber-400 text-amber-400 shrink-0" aria-hidden="true" />
      <span className="text-xs font-extrabold tracking-wide">
        <span className="sm:hidden">Review</span>
        <span className="hidden sm:inline">Write a Review</span>
      </span>
    </button>
  );
};
