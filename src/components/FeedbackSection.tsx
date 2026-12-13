import React, { useState, useMemo, useRef } from 'react';
import {
  Star,
  MessageSquarePlus,
  CheckCircle2,
  ShieldCheck,
  Send,
  X
} from 'lucide-react';
import { CustomerReview, ProductCategory } from '../types';

interface FeedbackSectionProps {
  reviews: CustomerReview[];
  onAddReview: (review: CustomerReview) => Promise<unknown> | void;
  onSelectCategory?: (category: ProductCategory) => void;
  config?: {
    enabled?: boolean;
    title?: string;
    subtitle?: string;
  };
}

export const FeedbackSection: React.FC<FeedbackSectionProps> = ({
  reviews,
  onAddReview,
  config
}) => {
  const [isFormOpen, setIsFormOpen] = useState<boolean>(true);
  const [author, setAuthor] = useState<string>('');
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState<string>('');
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return '5.0';
    const sum = reviews.reduce((acc, r) => acc + (Number(r.rating) || 5), 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  const handleOpenAndFocusForm = () => {
    setIsFormOpen(true);
    setSubmitted(false);
    window.setTimeout(() => {
      nameInputRef.current?.focus();
      nameInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  const trimmedAuthor = author.trim();
  const trimmedComment = comment.trim();

  if (!trimmedAuthor) {
    setError('Please enter your name.');
    return;
  }

  if (trimmedComment.length < 5) {
    setError('Please write a short review (at least 5 characters).');
    return;
  }

  const reviewPayload: CustomerReview = {
    id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    author: trimmedAuthor,
    rating,
    comment: trimmedComment,
    date: new Date().toISOString().split('T')[0],
    verifiedBuyer: false,
    likes: 0
  };

  setError(null);

  try {
    await onAddReview(reviewPayload);
    setAuthor('');
    setComment('');
    setRating(5);
    setSubmitted(true);
  } catch (err) {
    setError(
      err instanceof Error && err.message
        ? err.message
        : 'Could not save your review right now. Please try again.'
    );
  }
};

    const newReview: CustomerReview = {
      id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      author: trimmedName,
      rating,
      comment: trimmedComment,
      date: new Date().toISOString().split('T')[0],
      verifiedBuyer: false,
      likes: 0
    };

    try {
      setError(null);
      await onAddReview(newReview);
      setAuthor('');
      setComment('');
      setRating(5);
      setSubmitted(true);
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'Could not save your review right now. Please try again.';
      setError(message);
    }
  };

  return (
    <section
      id="feedback-section"
      aria-labelledby="feedback-section-title"
      className="max-w-7xl w-full mx-auto px-3 sm:px-6 py-10 sm:py-14 border-t border-neutral-800/80 scroll-mt-20"
    >
      {/* Header + Prominent Mobile CTA */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold mb-2">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
            <span>
              {averageRating} / 5.0 • {reviews.length}{' '}
              {reviews.length === 1 ? 'Review' : 'Reviews'}
            </span>
          </div>
          <h2
            id="feedback-section-title"
            className="text-xl sm:text-2xl font-extrabold text-white tracking-tight"
          >
            {config?.title || 'Customer Reviews & Feedback'}
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            {config?.subtitle ||
              'Real feedback from Dhaka & nationwide buyers. Share your experience below.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAndFocusForm}
          className="w-full sm:w-auto px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/15 transition-colors cursor-pointer"
        >
          <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
          <span>Write a Review</span>
        </button>
      </div>

      {/* Mobile-First Layout: Form sits at the TOP on mobile, left column on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Write a Review Card */}
        {isFormOpen && (
          <div className="lg:col-span-5 bg-neutral-900 border border-amber-500/30 rounded-2xl p-5 sm:p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-white">Leave Your Review</h3>
                <p className="text-xs text-neutral-400">
                  Takes less than 20 seconds — no account needed.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                aria-label="Hide review form"
                className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {submitted ? (
              <div
                role="status"
                className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-2.5"
              >
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" aria-hidden="true" />
                <p className="text-sm font-bold text-white">Thank you for your review!</p>
                <p className="text-xs text-neutral-300">
                  Your feedback is now live and helps other buyers choose with confidence.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-1 px-4 py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-amber-300 cursor-pointer"
                >
                  Write another review
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Large Touch-Friendly Star Rating */}
                <div>
                  <span className="block text-xs font-semibold text-neutral-300 mb-1.5">
                    Your Rating
                  </span>
                  <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Star rating">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = star <= (hoverRating || rating);
                      return (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          aria-label={`Rate ${star} out of 5 stars`}
                          aria-pressed={rating === star}
                          className="p-1.5 rounded-lg bg-neutral-950 border border-neutral-800 hover:border-amber-500/50 transition-colors cursor-pointer"
                        >
                          <Star
                            className={`w-6 h-6 ${
                              active
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-neutral-600'
                            }`}
                          />
                        </button>
                      );
                    })}
                    <span className="ml-2 text-xs font-bold text-amber-400">
                      {rating}.0 / 5
                    </span>
                  </div>
                </div>

                {/* Name */}
                <div>
                  <label
                    htmlFor="review-author-input"
                    className="block text-xs font-semibold text-neutral-300 mb-1.5"
                  >
                    Your Name
                  </label>
                  <input
                    ref={nameInputRef}
                    id="review-author-input"
                    type="text"
                    value={author}
                    onChange={(e) => {
                      setAuthor(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="e.g. Tanvir Ahmed"
                    maxLength={60}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 focus:border-amber-500 focus:outline-none text-sm text-white placeholder:text-neutral-500"
                  />
                </div>

                {/* Comment */}
                <div>
                  <label
                    htmlFor="review-comment-input"
                    className="block text-xs font-semibold text-neutral-300 mb-1.5"
                  >
                    Your Review
                  </label>
                  <textarea
                    id="review-comment-input"
                    rows={3}
                    value={comment}
                    onChange={(e) => {
                      setComment(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="How was the product quality, flavor, or delivery speed?"
                    maxLength={500}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 focus:border-amber-500 focus:outline-none text-sm text-white placeholder:text-neutral-500 resize-none"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs font-medium text-red-400">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-extrabold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Post Review</span>
                </button>
              </form>
            )}
          </div>
        )}

        {/* Reviews List */}
        <div className={isFormOpen ? 'lg:col-span-7' : 'lg:col-span-12'}>
          {reviews.length === 0 ? (
            <div className="p-8 rounded-2xl bg-neutral-900/60 border border-neutral-800 text-center space-y-2">
              <p className="text-sm font-bold text-white">No reviews yet</p>
              <p className="text-xs text-neutral-400">
                Be the first to share your experience with Dhakaiya Smoke.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="p-4 sm:p-5 rounded-2xl bg-neutral-900/80 border border-neutral-800 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        role="img"
                        className="flex items-center gap-0.5"
                        aria-label={`${rev.rating || 5} out of 5 stars`}
                      >
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            aria-hidden="true"
                            className={`w-3.5 h-3.5 ${
                              s <= (Number(rev.rating) || 5)
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-neutral-700'
                            }`}
                          />
                        ))}
                      </div>
                      {rev.date && (
                        <span className="text-[11px] text-neutral-500">{rev.date}</span>
                      )}
                    </div>

                    <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-neutral-800/80">
                    <span className="text-xs font-bold text-white">{rev.author}</span>
                    {rev.verifiedBuyer && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold">
                        <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                        Verified Buyer
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
