import React, { useEffect, useRef, useState } from 'react';
import { Award, CheckCircle2, ChevronLeft, ChevronRight, Quote, Star, X } from 'lucide-react';
import { useSumuStore } from '../../services/sallaBridge';
import type { SumuReviewItem } from '../../types/sumu';

interface PhotoReviewsProps {
  title?: string;
  subtitle?: string;
  showVerifiedBadge?: boolean;
  showCity?: boolean;
  showProductLink?: boolean;
}

export const PhotoReviews: React.FC<PhotoReviewsProps> = ({
  title = 'آراء العملاء',
  subtitle = 'تجارب موثقة من عملاء المتجر',
  showVerifiedBadge = true,
  showCity = true,
  showProductLink = true,
}) => {
  const { reviews } = useSumuStore();
  const [selectedReview, setSelectedReview] = useState<SumuReviewItem | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!selectedReview) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedReview(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedReview]);

  if (reviews.length === 0) return null;

  const scrollRail = (dir: 'prev' | 'next') => {
    const rail = railRef.current;
    if (!rail) return;
    const step = 320;
    rail.scrollBy({ left: dir === 'next' ? -step : step, behavior: 'smooth' });
  };

  return (
    <section id="reviewsSection" className="space-y-3.5 sm:space-y-4">
      <div className="flex items-center justify-between gap-2.5">
        <div className="min-w-0">
          <h2 className="font-display font-extrabold t-sec-title truncate">{title}</h2>
          <p className="t-sec-sub truncate" style={{ color: 'var(--text-muted)' }}>
            {subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollRail('prev')}
              aria-label="التقييم السابق"
              className="w-8 h-8 rounded-full border flex items-center justify-center hover:opacity-80 cursor-pointer"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollRail('next')}
              aria-label="التقييم التالي"
              className="w-8 h-8 rounded-full border flex items-center justify-center hover:opacity-80 cursor-pointer"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          <div
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-[11px] sm:text-xs font-bold whitespace-nowrap"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <Award className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500" />
            <span>آراء موثقة</span>
          </div>
        </div>
      </div>

      {/* Text-Only Horizontal Scrollable Review Strip */}
      <div
        ref={railRef}
        className="flex items-stretch gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2"
      >
        {reviews.map((rev) => (
          <article
            key={rev.id}
            onClick={() => setSelectedReview(rev)}
            className="snap-start shrink-0 w-[278px] sm:w-[318px] sumu-card p-4 sm:p-5 flex flex-col justify-between gap-3.5 cursor-pointer hover:-translate-y-0.5 transition-transform"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div
                  className="flex items-center gap-0.5 text-amber-500"
                  aria-label={`تقييم ${rev.rating} من 5`}
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < Math.round(rev.rating) ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                      }`}
                    />
                  ))}
                </div>

                {showVerifiedBadge && rev.verified && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>مشتري موثق</span>
                  </span>
                )}
              </div>

              <div className="relative">
                <Quote
                  className="w-4 h-4 opacity-25 mb-1"
                  style={{ color: 'var(--brand-500)' }}
                />
                <p
                  className="text-xs sm:text-sm leading-relaxed line-clamp-3"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {rev.comment}
                </p>
              </div>
            </div>

            <div
              className="pt-3 border-t flex items-center justify-between gap-2 text-xs"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div className="min-w-0">
                <span className="font-bold block truncate">{rev.customerName}</span>
                {showCity && rev.city && (
                  <span className="text-[11px] block" style={{ color: 'var(--text-muted)' }}>
                    {rev.city}
                  </span>
                )}
              </div>
              {showProductLink && rev.productName && (
                <span
                  className="text-[11px] font-bold truncate max-w-[130px]"
                  style={{ color: 'var(--brand-500)' }}
                >
                  {rev.productName}
                </span>
              )}
            </div>
          </article>
        ))}
      </div>

      {/* Text-Only Review Modal */}
      {selectedReview && (
        <div
          className="fixed inset-0 z-[100] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedReview(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border p-5 sm:p-6 space-y-4 relative sumu-overlay-enter"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${
                      i < Math.round(selectedReview.rating)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setSelectedReview(null)}
                aria-label="إغلاق التقييم"
                className="w-8 h-8 rounded-full flex items-center justify-center border cursor-pointer hover:opacity-80"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              «{selectedReview.comment}»
            </p>

            <div
              className="pt-3 border-t flex items-center justify-between gap-2"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div>
                <h3 className="font-display font-extrabold text-sm">{selectedReview.customerName}</h3>
                {showCity && selectedReview.city && (
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {selectedReview.city}
                  </p>
                )}
              </div>
              {showProductLink && selectedReview.productName && (
                <p className="text-xs font-bold truncate max-w-[180px]" style={{ color: 'var(--brand-500)' }}>
                  {selectedReview.productName}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
