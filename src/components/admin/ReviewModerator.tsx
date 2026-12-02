import React, { useState } from 'react';
import { 
  Star, 
  MessageSquare, 
  ShieldCheck, 
  Trash2, 
  CheckCircle2, 
  MapPin, 
  Calendar,
  ThumbsUp,
  Search,
  Filter
} from 'lucide-react';
import { CustomerReview } from '../../types';

interface ReviewModeratorProps {
  reviews: CustomerReview[];
  onToggleVerified: (reviewId: string) => void;
  onDeleteReview: (reviewId: string) => void;
}

export const ReviewModerator: React.FC<ReviewModeratorProps> = ({
  reviews = [],
  onToggleVerified,
  onDeleteReview
}) => {
  const [search, setSearch] = useState('');
  const [ratingFilter, setRatingFilter] = useState<number | 'all'>('all');

  const filteredReviews = reviews.filter((r) => {
    if (ratingFilter !== 'all' && r.rating !== ratingFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        (r.author || '').toLowerCase().includes(q) ||
        (r.productName || '').toLowerCase().includes(q) ||
        (r.comment || '').toLowerCase().includes(q) ||
        (r.location || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-neutral-900 border border-neutral-800">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-amber-400" />
            Customer Reviews & Feedback Moderation
          </h3>
          <p className="text-xs text-neutral-400 mt-0.5">
            Manage genuine customer vape ratings, flavor reviews, and verified buyer badges
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs font-bold font-mono">
            {reviews.length} Total Reviews
          </span>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 p-4 rounded-2xl bg-neutral-900 border border-neutral-800">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reviews by customer name, product, or keyword..."
            className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          <button
            onClick={() => setRatingFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              ratingFilter === 'all'
                ? 'bg-amber-500 text-black'
                : 'bg-neutral-950 text-neutral-400 border border-neutral-800'
            }`}
          >
            All Ratings
          </button>
          {[5, 4, 3, 2, 1].map((stars) => (
            <button
              key={stars}
              onClick={() => setRatingFilter(stars)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer ${
                ratingFilter === stars
                  ? 'bg-amber-500 text-black'
                  : 'bg-neutral-950 text-neutral-400 border border-neutral-800'
              }`}
            >
              <span>{stars}</span>
              <Star className="w-3 h-3 fill-current" />
            </button>
          ))}
        </div>
      </div>

      {/* Reviews Grid */}
      {filteredReviews.length === 0 ? (
        <div className="p-10 rounded-2xl bg-neutral-900 border border-neutral-800 text-center space-y-2">
          <MessageSquare className="w-8 h-8 text-neutral-600 mx-auto" />
          <p className="text-sm font-bold text-white">No Reviews Found</p>
          <p className="text-xs text-neutral-400">
            {reviews.length === 0
              ? 'Customer reviews submitted from the storefront will appear here for moderation.'
              : 'Try clearing your search or star rating filter.'}
          </p>
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredReviews.map((review) => (
          <div
            key={review.id}
            className="p-5 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-white text-sm">{review.author}</h4>
                  <button
                    onClick={() => onToggleVerified(review.id)}
                    className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border cursor-pointer ${
                      review.verifiedBuyer
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        : 'bg-neutral-800 text-neutral-400 border-neutral-700'
                    }`}
                    title="Click to toggle Verified Buyer status"
                  >
                    <ShieldCheck className="w-3 h-3" />
                    <span>{review.verifiedBuyer ? 'Verified Buyer' : 'Unverified'}</span>
                  </button>
                </div>
                <p className="text-[11px] text-neutral-400 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3 text-neutral-500" /> {review.location} • {review.date}
                </p>
              </div>

              <button
                onClick={() => onDeleteReview(review.id)}
                className="p-1.5 text-neutral-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                title="Delete review"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {/* Product & Stars */}
            <div className="flex items-center justify-between text-xs pt-1 border-t border-neutral-800/80">
              <span className="text-amber-400 font-semibold truncate max-w-[200px]">
                {review.productName}
              </span>
              <div className="flex items-center gap-0.5 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-neutral-700'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Comment */}
            <p className="text-xs text-neutral-300 italic leading-relaxed">
              "{review.comment}"
            </p>

            {/* Metrics footer */}
            <div className="flex items-center justify-between pt-2 border-t border-neutral-800/60 text-[11px] text-neutral-400">
              <span className="flex items-center gap-1">
                <ThumbsUp className="w-3 h-3 text-amber-400" />
                {Number(review.likes) || 0} helpful votes
              </span>
              {review.flavorRating && (
                <span className="text-neutral-400">
                  Flavor Score: <strong className="text-amber-400">{review.flavorRating}/5</strong>
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
      )}
    </div>
  );
};
