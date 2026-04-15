import { useState, useEffect, useRef } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { Star, ChevronLeft, ChevronRight, Quote, Send, CheckCircle, X } from 'lucide-react';
import useSiteStore from '../store/siteStore';
import api from '../utils/api';
import toast from 'react-hot-toast';

// ── Single testimonial card ────────────────────────────────────
function TestimonialCard({ t }) {
  const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(t.name)}`;
  return (
    <div className="card p-7 h-full flex flex-col">
      <Quote className="w-7 h-7 text-brand-200 mb-4 flex-shrink-0" />
      <p className="text-gray-700 leading-relaxed flex-1 mb-6 text-base italic">"{t.content}"</p>
      <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
        <img
          src={avatar}
          alt={t.name}
          className="w-10 h-10 rounded-full border-2 border-gray-200 bg-gray-100 flex-shrink-0"
        />
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-gray-900 text-sm truncate">{t.name}</div>
          {(t.role || t.company) && (
            <div className="text-xs text-gray-500 truncate">{[t.role, t.company].filter(Boolean).join(' · ')}</div>
          )}
        </div>
        <div className="flex gap-0.5 flex-shrink-0">
          {[...Array(t.rating || 5)].map((_, i) => (
            <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Public review submission form ──────────────────────────────
function ReviewForm({ onClose, onSubmitted }) {
  const [form, setForm] = useState({ name: '', content: '', rating: 5 });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Please enter your name');
    if (!form.content.trim()) return toast.error('Please write your review');
    setLoading(true);
    try {
      await api.post('/testimonials/public', {
        name: form.name.trim(),
        content: form.content.trim(),
        rating: form.rating,
        // avatar auto-generated on frontend from name — no need to send
        role: '',
        company: '',
        is_active: false, // pending admin approval
      });
      setDone(true);
      toast.success('Review submitted! It will appear after approval.');
      setTimeout(() => {
        onSubmitted?.();
        onClose();
      }, 2500);
    } catch (err) {
      toast.error(err?.response?.data?.error || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div>
            <h3 className="font-display font-bold text-gray-900 text-lg">Write a Review</h3>
            <p className="text-xs text-gray-400 mt-0.5">Share your experience with others</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        <div className="p-6">
          {done ? (
            <div className="text-center py-6">
              <CheckCircle className="w-14 h-14 text-emerald-500 mx-auto mb-3" />
              <h4 className="font-display font-bold text-gray-900 text-lg mb-2">Thank you!</h4>
              <p className="text-gray-500 text-sm">Your review has been submitted and will appear after approval.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
                  Your Name *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Arjun Sharma"
                  required
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-400 transition-all"
                />
              </div>

              {/* Star rating */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
                  Rating *
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(r => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setForm(prev => ({ ...prev, rating: r }))}
                      className="transition-transform hover:scale-110 focus:outline-none"
                    >
                      <Star
                        className={`w-8 h-8 transition-colors ${
                          r <= form.rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-gray-200 hover:text-amber-200'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-sm text-gray-400 self-center">
                    {['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'][form.rating]}
                  </span>
                </div>
              </div>

              {/* Review text */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide">
                  Your Review *
                </label>
                <textarea
                  value={form.content}
                  onChange={e => setForm(prev => ({ ...prev, content: e.target.value }))}
                  rows={4}
                  placeholder="Share your experience with TechBharat..."
                  required
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-400 transition-all resize-none"
                />
                <p className="text-xs text-gray-400 mt-1">{form.content.length}/500 characters</p>
              </div>

              {/* Preview */}
              {form.name && (
                <div className="bg-gray-50 rounded-2xl p-4 flex items-center gap-3">
                  <img
                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(form.name)}`}
                    alt="Your avatar"
                    className="w-10 h-10 rounded-full border-2 border-gray-200 bg-white flex-shrink-0"
                  />
                  <div>
                    <p className="text-xs font-semibold text-gray-700">{form.name}</p>
                    <p className="text-xs text-gray-400">This is how your avatar will look</p>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full justify-center py-3 text-base disabled:opacity-60"
              >
                {loading ? 'Submitting…' : <><Send className="w-4 h-4" /> Submit Review</>}
              </button>
              <p className="text-center text-xs text-gray-400">
                Reviews appear after admin approval · No account needed
              </p>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
}

// ── Main section ───────────────────────────────────────────────
export default function TestimonialsSection({ section }) {
  const cfg = section?.config || {};
  const testimonials = useSiteStore(s => s.testimonials);
  const [active, setActive] = useState(0);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const perPage = 2;
  const pages = Math.ceil(testimonials.length / perPage);

  useEffect(() => {
    if (testimonials.length <= perPage) return;
    const timer = setInterval(() => setActive(p => (p + 1) % pages), 5000);
    return () => clearInterval(timer);
  }, [testimonials.length, pages]);

  const visible = testimonials.slice(active * perPage, active * perPage + perPage);

  return (
    <section id="testimonials" ref={ref} className="py-24 bg-gray-50">
      <div className="max-w-6xl mx-auto px-6">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          className="text-center mb-14"
        >
          <span className="tag bg-amber-50 text-amber-700 mb-4 inline-block">Success Stories</span>
          <h2 className="section-heading mb-4">{cfg.headline || 'What Our Students Say'}</h2>
          <p className="section-sub">{cfg.subheadline || 'Hear from graduates now leading at top companies.'}</p>
        </motion.div>

        {/* Testimonial cards */}
        {testimonials.length > 0 ? (
          <>
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.35 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8"
              >
                {visible.map(t => <TestimonialCard key={t.id} t={t} />)}
              </motion.div>
            </AnimatePresence>

            {pages > 1 && (
              <div className="flex items-center justify-center gap-3 mb-10">
                <button
                  onClick={() => setActive(p => (p - 1 + pages) % pages)}
                  className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-100 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4 text-gray-600" />
                </button>
                <div className="flex gap-1.5">
                  {[...Array(pages)].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setActive(i)}
                      className={`h-2 rounded-full transition-all duration-300 ${i === active ? 'w-6 bg-brand-600' : 'w-2 bg-gray-300'}`}
                    />
                  ))}
                </div>
                <button
                  onClick={() => setActive(p => (p + 1) % pages)}
                  className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center hover:bg-gray-100 transition-colors"
                >
                  <ChevronRight className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12 mb-8">
            <p className="text-gray-400">No reviews yet. Be the first to share your experience!</p>
          </div>
        )}

        {/* Write a review CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.3 }}
          className="text-center"
        >
          <div className="inline-flex flex-col sm:flex-row items-center gap-4 bg-white rounded-2xl border border-gray-100 shadow-sm px-8 py-5">
            <div className="text-left">
              <p className="font-semibold text-gray-900 text-sm">Studied with us?</p>
              <p className="text-xs text-gray-400">Share your experience and inspire others</p>
            </div>
            <button
              onClick={() => setShowReviewForm(true)}
              className="btn-primary whitespace-nowrap"
            >
              <Star className="w-4 h-4" /> Write a Review
            </button>
          </div>
        </motion.div>
      </div>

      {/* Review form modal */}
      <AnimatePresence>
        {showReviewForm && (
          <ReviewForm
            onClose={() => setShowReviewForm(false)}
            onSubmitted={() => {}}
          />
        )}
      </AnimatePresence>
    </section>
  );
}