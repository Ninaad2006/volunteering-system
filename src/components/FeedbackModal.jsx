import React, { useState } from 'react';
import { Star, MessageSquareHeart, Check, X } from 'lucide-react';
import { dataService } from '../api/dataService';
import { useAuth } from '../context/AuthContext';

export default function FeedbackModal({ booking, opportunityTitle, onClose, onSuccess }) {
  const { profile } = useAuth();
  const [rating, setRating] = useState(5);
  const [comments, setComments] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await dataService.submitFeedback({
        bookingId: booking.id,
        givenBy: profile.id,
        rating,
        comments
      });
      setSuccess(true);
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1500);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-5 animate-in fade-in duration-200">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-warmth-100 text-warmth-800 rounded-xl">
              <MessageSquareHeart className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-stone-900">Session Reflection & Feedback</h3>
              <p className="text-[11px] text-stone-500">{opportunityTitle}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-stone-400 hover:text-stone-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        {success ? (
          <div className="py-8 text-center space-y-2">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
              <Check className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-stone-900 text-sm">Thank You for Your Feedback!</h4>
            <p className="text-xs text-stone-500">Your reflection helps the care home coordinators improve future sessions.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {/* Star Rating */}
            <div>
              <label className="font-bold text-stone-700 block mb-2">How was your interaction with the residents?</label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 text-2xl transition hover:scale-110 focus:outline-none"
                  >
                    <Star
                      className={`w-7 h-7 ${
                        star <= rating
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-stone-200'
                      }`}
                    />
                  </button>
                ))}
                <span className="text-xs font-semibold text-stone-600 ml-2">
                  {rating === 5 ? 'Heartwarming & Uplifting (5/5)' : `${rating}/5 Stars`}
                </span>
              </div>
            </div>

            {/* Comments */}
            <div>
              <label className="font-bold text-stone-700 block mb-1">
                Reflections & Moments with the Elders (Optional)
              </label>
              <textarea
                rows={3}
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Share a heartwarming moment, songs the elders enjoyed, or suggestions for the home..."
                className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-warmth-500/20 text-xs"
              />
            </div>

            <div className="pt-2 flex justify-end gap-2 border-t border-stone-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-xl font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 bg-warmth-600 hover:bg-warmth-700 text-white rounded-xl font-bold shadow-sm transition"
              >
                {submitting ? 'Submitting...' : 'Submit Feedback'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
