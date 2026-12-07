import React, { useEffect, useState } from 'react';
import { X, Star, Send, MessageSquare } from 'lucide-react';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { translateProductName } from '../../../i18n/foodTranslations';

export const FoodRatingModal = ({ product, onClose, onRated }) => {
  const { i18n } = useTranslation();
  const [stars, setStars] = useState(5);
  const [hoverStars, setHoverStars] = useState(0);
  const [comment, setComment] = useState('');
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!product) return;
    setLoading(true);
    api.get(`/api/ratings/product/${product.id}`)
      .then((res) => { if (res.data?.success) setReviews(res.data.data || []); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [product]);

  if (!product) return null;

  const displayName = translateProductName(product.name, i18n.language);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/api/ratings', {
        productId: product.id,
        stars,
        comment: comment.trim(),
      });
      toast.success(res.data?.message || 'Thank you for your feedback!');
      setComment('');
      const revRes = await api.get(`/api/ratings/product/${product.id}`);
      if (revRes.data?.success) setReviews(revRes.data.data || []);
      if (onRated) onRated();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit rating');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#24100c] border-2 border-white dark:border-white/15 shadow-2xl p-6 text-[#1a0a06] dark:text-[#F5E3CD] relative max-h-[88vh] flex flex-col">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 text-[#6b4c3b] dark:text-[#F5E3CD]/70"
        >
          <X size={18} />
        </button>

        <h3 className="text-xl font-extrabold pr-8">{displayName}</h3>
        <p className="text-xs text-[#6b4c3b] dark:text-[#F5E3CD]/70 mb-4">
          {product.ratingCount > 0
            ? `⭐ ${Number(product.averageRating).toFixed(1)} average from ${product.ratingCount} review(s)`
            : 'Be the first to rate this dish!'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-3 pb-4 border-b border-black/10 dark:border-white/10">
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                type="button"
                key={n}
                onMouseEnter={() => setHoverStars(n)}
                onMouseLeave={() => setHoverStars(0)}
                onClick={() => setStars(n)}
                className="p-1 transition-transform hover:scale-110"
              >
                <Star
                  size={24}
                  className={
                    n <= (hoverStars || stars)
                      ? 'fill-[#FFD750] text-[#FFD750]'
                      : 'text-gray-300 dark:text-white/20'
                  }
                />
              </button>
            ))}
            <span className="ml-2 text-xs font-bold text-[#F91914] dark:text-[#FFD750]">{stars} / 5</span>
          </div>

          <textarea
            rows={2}
            maxLength={300}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your feedback about taste, spice, or portion..."
            className="w-full px-3.5 py-2 rounded-xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-[#1a0a06]/15 dark:border-white/15 text-sm outline-none focus:border-[#F91914]"
          />

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-xl bg-[#F91914] hover:bg-[#1a0a06] dark:hover:bg-[#ff6b35] text-[#F5E3CD] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
          >
            <Send size={14} /> {submitting ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </form>

        <div className="mt-4 flex-1 overflow-y-auto space-y-2.5 pr-1">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#6b4c3b] dark:text-[#F5E3CD]/60 flex items-center gap-1.5">
            <MessageSquare size={13} /> Customer Reviews ({reviews.length})
          </h4>
          {loading ? (
            <p className="text-xs text-[#6b4c3b] dark:text-[#F5E3CD]/60">Loading reviews...</p>
          ) : reviews.length === 0 ? (
            <p className="text-xs text-[#6b4c3b] dark:text-[#F5E3CD]/60">No written reviews yet.</p>
          ) : (
            reviews.map((r) => (
              <div key={r.id} className="p-3 rounded-xl bg-[#fdf6f0] dark:bg-[#1a0a06] border border-black/5 dark:border-white/10 text-xs">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold">@{r.username}</span>
                  <span className="inline-flex items-center gap-0.5 text-[#F91914] dark:text-[#FFD750] font-bold">
                    {'★'.repeat(r.stars)} <span className="opacity-40">{'★'.repeat(5 - r.stars)}</span>
                  </span>
                </div>
                {r.comment && <p className="text-[#3a2318] dark:text-[#F5E3CD]/85">{r.comment}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default FoodRatingModal;
