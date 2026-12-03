import React, { useEffect, useState } from 'react';
import { Star, Zap } from 'lucide-react';
import { useSumuStore } from '../../services/sallaBridge';

interface FlashDealsProps {
  title?: string;
  subtitle?: string;
  countdownEnd?: string;
}

export const FlashDeals: React.FC<FlashDealsProps> = ({
  title = 'عروض الفلاش',
  subtitle = 'خصومات لفترة محدودة على أبرز الاختيارات',
  countdownEnd,
}) => {
  const { products, formatMoney, cart, ui } = useSumuStore();
  const flashItems = products.filter((p) => p.isFlashDeal);

  const [secondsLeft, setSecondsLeft] = useState(6 * 3600 + 44 * 60 + 18);

  useEffect(() => {
    if (countdownEnd) {
      const targetMs = Date.parse(countdownEnd);
      if (!Number.isNaN(targetMs)) {
        const diff = Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
        setSecondsLeft(diff);
      }
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 0 ? 6 * 3600 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdownEnd]);

  if (flashItems.length === 0) return null;

  const h = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const m = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const s = String(secondsLeft % 60).padStart(2, '0');

  return (
    <section
      id="flashDealsSection"
      className="rounded-[22px] sm:rounded-[26px] p-3.5 sm:p-6 md:p-7 text-white shadow-xl relative overflow-hidden"
      style={{ background: 'var(--bg-flash)' }}
    >
      <div className="flex items-center justify-between gap-2.5 mb-4 sm:mb-5">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-400 shrink-0">
            <Zap className="w-4 h-4 sm:w-5 sm:h-5 fill-amber-400" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <h2 className="font-display font-black t-sec-title truncate">{title}</h2>
              <span className="hidden sm:inline px-2 py-0.5 rounded-md bg-rose-500 text-[10px] font-extrabold whitespace-nowrap">
                كمية محدودة
              </span>
            </div>
            <p className="t-sec-sub text-slate-300 mt-0.5 truncate">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 tabular-nums" dir="ltr">
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-lg sm:rounded-xl px-2 py-1 text-center min-w-[36px] sm:min-w-[46px]">
            <span className="font-display font-black text-xs sm:text-base block leading-none text-amber-400">
              {h}
            </span>
            <span className="text-[9px] sm:text-[10px] text-slate-300">ساعة</span>
          </div>
          <span className="font-bold text-amber-400 text-[10px]">:</span>
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-lg sm:rounded-xl px-2 py-1 text-center min-w-[36px] sm:min-w-[46px]">
            <span className="font-display font-black text-xs sm:text-base block leading-none text-amber-400">
              {m}
            </span>
            <span className="text-[9px] sm:text-[10px] text-slate-300">دقيقة</span>
          </div>
          <span className="font-bold text-amber-400 text-[10px]">:</span>
          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-lg sm:rounded-xl px-2 py-1 text-center min-w-[36px] sm:min-w-[46px]">
            <span className="font-display font-black text-xs sm:text-base block leading-none text-amber-400">
              {s}
            </span>
            <span className="text-[9px] sm:text-[10px] text-slate-300">ثانية</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {flashItems.map((p) => {
          const left = p.stockQuantity ?? 5;
          const total = p.stockTotal ?? 20;
          const pct = Math.max(15, Math.min(100, Math.round((left / total) * 100)));
          const effectivePrice = p.salePrice ?? p.price;

          return (
            <article
              key={p.id}
              className="rounded-[18px] sm:rounded-2xl p-2 sm:p-3 bg-white/10 backdrop-blur-md border border-white/15 flex flex-col justify-between transition-transform hover:-translate-y-1"
            >
              <div>
                <div
                  onClick={() => ui.setQuickViewProductId(p.id)}
                  className="relative aspect-[4/3.6] rounded-[13px] sm:rounded-xl overflow-hidden mb-2 cursor-pointer bg-slate-900"
                >
                  <img
                    src={p.image}
                    alt={p.name}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  {p.discountPercent && p.discountPercent > 0 && (
                    <span className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold tabular-nums">
                      -{p.discountPercent}%
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between t-micro mb-1 px-0.5">
                  <span className="flex items-center gap-0.5 font-bold text-amber-300 tabular-nums">
                    <Star className="w-3 h-3 fill-amber-400" />
                    <span>{p.rating.toFixed(1)}</span>
                  </span>
                  <span className="text-rose-300 font-bold">باقي {left}</span>
                </div>

                <h3
                  onClick={() => ui.setQuickViewProductId(p.id)}
                  className="font-display font-bold t-card-title text-white line-clamp-1 cursor-pointer mb-2 px-0.5"
                >
                  {p.name}
                </h3>

                <div className="w-full h-1 rounded-full bg-white/15 overflow-hidden mb-2">
                  <div
                    className="h-full rounded-full bg-gradient-to-l from-rose-500 to-amber-400"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-white/10 px-0.5">
                <div className="min-w-0 flex flex-wrap items-baseline gap-x-1">
                  <span className="font-display font-black t-price-lg text-amber-300 whitespace-nowrap">
                    {formatMoney(effectivePrice)}
                  </span>
                  {p.regularPrice && p.regularPrice > effectivePrice && (
                    <span className="text-[10px] line-through text-slate-400 whitespace-nowrap tabular-nums">
                      {formatMoney(p.regularPrice)}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!p.isAvailable}
                  onClick={async () => {
                    if (p.options.length > 0) {
                      ui.setQuickViewProductId(p.id);
                    } else {
                      await cart.addItem(p.id, 1);
                    }
                  }}
                  className="min-h-[32px] sm:min-h-[34px] px-2.5 sm:px-3 rounded-xl text-[11px] font-bold text-slate-950 bg-white hover:bg-amber-300 active:scale-95 transition-all shrink-0 cursor-pointer disabled:opacity-45 whitespace-nowrap"
                >
                  + أضف
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
