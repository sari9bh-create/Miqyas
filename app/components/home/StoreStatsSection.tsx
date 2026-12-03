import React, { useState } from 'react';
import { Heart, ShieldCheck, Sparkles, Star, Truck } from 'lucide-react';
import { useSumuStore } from '../../services/sallaBridge';

export const StoreStatsSection: React.FC = () => {
  const { products, reviews, settings, formatMoney } = useSumuStore();
  const [likedStore, setLikedStore] = useState(false);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : '4.9';

  return (
    <section
      aria-label="مزايا وثقة المتجر"
      className="sumu-card p-4 sm:p-6 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
    >
      <div
        className="p-3.5 rounded-2xl border flex items-center gap-3"
        style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}
      >
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: 'var(--brand-50)', color: 'var(--brand-600)' }}
        >
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="font-display font-extrabold text-sm">ضمان الأصالة</div>
          <p className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
            منتجات أصلية 100% ({products.length} منتج)
          </p>
        </div>
      </div>

      <div
        className="p-3.5 rounded-2xl border flex items-center gap-3"
        style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}
      >
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: 'var(--brand-50)', color: 'var(--brand-600)' }}
        >
          <Truck className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="font-display font-extrabold text-sm">شحن سريع ومجاني</div>
          <p className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
            للطلبات فوق {formatMoney(settings.free_shipping_threshold || 299)}
          </p>
        </div>
      </div>

      <div
        className="p-3.5 rounded-2xl border flex items-center gap-3"
        style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-amber-500/15 text-amber-500">
          <Star className="w-5 h-5 fill-amber-400" />
        </div>
        <div className="min-w-0">
          <div className="font-display font-extrabold text-sm">تقييم {avgRating} / 5</div>
          <p className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
            بناءً على آراء العملاء الموثقة
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setLikedStore((prev) => !prev)}
        className="p-3.5 rounded-2xl border flex items-center justify-between gap-2 text-right transition-all cursor-pointer hover:opacity-90"
        style={{
          backgroundColor: likedStore ? 'var(--brand-50)' : 'var(--bg-muted)',
          borderColor: likedStore ? 'var(--brand-500)' : 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              likedStore ? 'bg-rose-500 text-white' : 'bg-rose-500/10 text-rose-500'
            }`}
          >
            <Heart className={`w-5 h-5 ${likedStore ? 'fill-white' : ''}`} />
          </div>
          <div className="min-w-0">
            <div className="font-display font-extrabold text-sm truncate">إعجاب بالمتجر</div>
            <p className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
              {likedStore ? 'شكراً لدعمك' : 'أضف إعجابك بتجربة مقياس'}
            </p>
          </div>
        </div>
        <Sparkles className="w-4 h-4 shrink-0 opacity-60" />
      </button>
    </section>
  );
};
