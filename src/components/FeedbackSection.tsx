import React, { useState } from 'react';
import { 
  Star, 
  MessageSquareHeart, 
  CheckCircle2, 
  ThumbsUp, 
  Plus, 
  Sparkles, 
  MapPin, 
  X, 
  Send,
  Flame,
  ShieldCheck
} from 'lucide-react';
import { CustomerReview, ProductCategory } from '../types';
import { SiteLayoutConfig } from '../config/layoutConfig';

interface FeedbackSectionProps {
  reviews: CustomerReview[];
  onAddReview: (review: CustomerReview) => void;
  onSelectCategory: (cat: ProductCategory) => void;
  config?: SiteLayoutConfig['testimonials'];
}

export const FeedbackSection: React.FC<FeedbackSectionProps> = ({
  reviews = [],
  onAddReview,
  onSelectCategory: _onSelectCategory,
  config
}) => {
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [isWriteModalOpen, setIsWriteModalOpen] = useState(false);
  const [likedReviews, setLikedReviews] = useState<Record<string, boolean>>({});

  // Form State for new review
  const [authorName, setAuthorName] = useState('');
  const [location, setLocation] = useState('Dhanmondi, Dhaka');
  const [rating, setRating] = useState(5);
  const [productName, setProductName] = useState('Tokyo Crazy Fruits - Watermelon Ice Salt');
  const [productCategory, setProductCategory] = useState('nicsalts');
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [flavorRating] = useState(5);
  const [smoothnessRating] = useState(5);

  const handleLike = (id: string) => {
    setLikedReviews((prev) => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !comment.trim() || !title.trim()) return;

    const newRev: CustomerReview = {
      id: `rev-${Date.now()}`,
      author: authorName.trim(),
      location: location.trim(),
      rating,
      date: 'Just now',
      productName,
      productCategory,
      title: title.trim(),
      comment: comment.trim(),
      verifiedBuyer: true,
      likes: 1,
      flavorRating,
      smoothnessRating
    };

    onAddReview(newRev);
    setIsWriteModalOpen(false);
    // Reset
    setAuthorName('');
    setTitle('');
    setComment('');
  };

  const filteredReviews = reviews.filter((r) => {
    if (selectedFilter === 'all') return true;
    return r.productCategory === selectedFilter;
  });

  const totalReviews = reviews.length;
  const averageRating =
    totalReviews > 0
      ? (reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / totalReviews).toFixed(1)
      : '0.0';
  const positiveRate =
    totalReviews > 0
      ? `${Math.round((reviews.filter((r) => (Number(r.rating) || 0) >= 4).length / totalReviews) * 100)}%`
      : '0%';

  return (
    <section id="feedback-section" className="py-12 bg-neutral-950 border-t border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Header & Stats Strip */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-neutral-800">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider">
              <MessageSquareHeart className="w-3.5 h-3.5" />
              Verified Community Feedback
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white">
              {config?.title || 'Vaper Reviews & Testimonials'}
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400 max-w-xl">
              {config?.subtitle || 'Authentic reviews from fellow vapers in Dhaka, Chittagong, Sylhet, and across Bangladesh.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-neutral-900 border border-neutral-800">
              <div className="text-center pr-3 border-r border-neutral-800">
                <div className="text-2xl font-black text-amber-400 leading-none">
                  {averageRating}
                </div>
                <div className="flex text-amber-400 mt-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3 h-3 ${
                        totalReviews > 0 && i < Math.round(Number(averageRating))
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-neutral-700'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div className="text-xs space-y-0.5">
                <div className="font-bold text-white">
                  {totalReviews} {totalReviews === 1 ? 'Review' : 'Reviews'}
                </div>
                <div className="text-emerald-400 text-[11px] font-semibold">
                  {totalReviews > 0 ? `${positiveRate} Positive` : 'Be the first to review'}
                </div>
              </div>
            </div>

            {(config?.allowCustomerSubmissions ?? true) && (
              <button
                id="write-review-btn"
                onClick={() => setIsWriteModalOpen(true)}
                className="px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-xs sm:text-sm flex items-center gap-2 cursor-pointer shadow-lg shadow-amber-500/20"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                Write a Review
              </button>
            )}
          </div>
        </div>

        {/* Category Filters for Reviews */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: 'All Reviews' },
            { id: 'nicsalts', label: 'Nicsalts' },
            { id: 'freebase', label: 'Freebase' },
            { id: 'device', label: 'Devices & Pods' },
            { id: 'disposable', label: 'Disposables' },
            { id: 'coils-cartridge', label: 'Coils & Cartridges' },
            { id: 'cotton', label: 'Cotton' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                selectedFilter === tab.id
                  ? 'bg-amber-500 text-black border-amber-500'
                  : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Reviews Grid */}
        {filteredReviews.length === 0 ? (
          <div className="p-8 rounded-2xl bg-neutral-900/60 border border-neutral-800 text-center space-y-2">
            <MessageSquareHeart className="w-8 h-8 text-neutral-600 mx-auto" />
            <p className="text-sm font-bold text-neutral-300">No reviews in this category yet.</p>
            <p className="text-xs text-neutral-500">
              {selectedFilter !== 'all'
                ? 'Try switching to All Reviews or share your experience with a quick review.'
                : 'Be the first verified customer to leave a review!'}
            </p>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredReviews.map((rev) => {
            const isLiked = !!likedReviews[rev.id];
            const currentLikes = (Number(rev.likes) || 0) + (isLiked ? 1 : 0);

            return (
              <div
                key={rev.id}
                id={`review-card-${rev.id}`}
                className="p-5 rounded-2xl bg-neutral-900/90 border border-neutral-800 hover:border-neutral-700 flex flex-col justify-between space-y-4 transition-all"
              >
                <div className="space-y-3">
                  {/* Top line: Stars & Date */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-neutral-700'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-[11px] text-neutral-500 font-mono">{rev.date}</span>
                  </div>

                  {/* Title & Comment */}
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                      "{rev.title}"
                    </h3>
                    <p className="text-xs text-neutral-300 mt-1.5 leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>

                  {/* Product Tag */}
                  <div className="p-2 rounded-lg bg-neutral-950 border border-neutral-800/80 text-[11px] text-neutral-400 flex items-center justify-between">
                    <span className="truncate max-w-[200px] text-amber-400/90 font-medium">
                      📦 {rev.productName}
                    </span>
                    <span className="text-[10px] uppercase font-bold text-neutral-500">
                      {rev.productCategory}
                    </span>
                  </div>
                </div>

                {/* Bottom Author Row */}
                <div className="pt-3 border-t border-neutral-800/80 flex items-center justify-between text-xs">
                  <div>
                    <div className="flex items-center gap-1.5 font-bold text-white">
                      <span>{rev.author}</span>
                      {rev.verifiedBuyer && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded border border-emerald-500/20">
                          <CheckCircle2 className="w-3 h-3" />
                          Verified
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-neutral-500 mt-0.5">
                      <MapPin className="w-3 h-3 text-neutral-400" />
                      <span>{rev.location}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleLike(rev.id)}
                    aria-pressed={isLiked}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition-colors cursor-pointer text-xs ${
                      isLiked
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white'
                    }`}
                    title={isLiked ? 'Remove Helpful Vote' : 'Helpful Review'}
                  >
                    <ThumbsUp className="w-3 h-3" />
                    <span>{currentLikes}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        )}

        {/* Submit Review Modal */}
        {isWriteModalOpen && (
          <div
            onClick={() => setIsWriteModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden text-neutral-100 p-6 sm:p-7 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                <div className="flex items-center gap-2">
                  <MessageSquareHeart className="w-5 h-5 text-amber-400" />
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    Submit Customer Feedback
                  </h3>
                </div>
                <button
                  onClick={() => setIsWriteModalOpen(false)}
                  className="p-1 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmitReview} className="space-y-4 text-xs sm:text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-1">
                      Your Name <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      placeholder="e.g. Mahim Sarwar"
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-1">
                      Location in BD
                    </label>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Dhanmondi, Dhaka"
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-1">
                      Product Name
                    </label>
                    <input
                      type="text"
                      value={productName}
                      onChange={(e) => setProductName(e.target.value)}
                      placeholder="e.g. Caliburn G3 Pod Kit"
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-1">
                      Category
                    </label>
                    <select
                      value={productCategory}
                      onChange={(e) => setProductCategory(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="nicsalts">Nicsalts</option>
                      <option value="freebase">Freebase</option>
                      <option value="device">Device</option>
                      <option value="disposable">Disposable</option>
                      <option value="coils-cartridge">Coils & Cartridges</option>
                      <option value="cotton">Cotton</option>
                    </select>
                  </div>
                </div>

                {/* Rating Stars */}
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
                    Overall Star Rating
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setRating(num)}
                        className={`p-2 rounded-xl border transition-all cursor-pointer ${
                          rating >= num
                            ? 'bg-amber-500/20 border-amber-500 text-amber-400'
                            : 'bg-neutral-950 border-neutral-800 text-neutral-600'
                        }`}
                      >
                        <Star className={`w-5 h-5 ${rating >= num ? 'fill-amber-400' : ''}`} />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Review Headline <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Best flavor & same day delivery in Dhaka!"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 mb-1">
                    Your Experience / Review <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share details on flavor sweetness, throat hit, coil life, delivery speed..."
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="pt-2 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsWriteModalOpen(false)}
                    className="w-1/2 py-2.5 rounded-xl bg-neutral-800 text-neutral-300 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="w-1/2 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold flex items-center justify-center gap-1.5 shadow-md"
                  >
                    <Send className="w-4 h-4" />
                    Submit Review
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
