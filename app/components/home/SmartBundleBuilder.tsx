import React, { useState } from 'react';
import { Check, Gift, Plus, ShoppingBag } from 'lucide-react';
import { useSumuStore } from '../../services/sallaBridge';

interface SmartBundleBuilderProps {
  title?: string;
  subtitle?: string;
  tier2Discount?: number;
  tier3Discount?: number;
}

export const SmartBundleBuilder: React.FC<SmartBundleBuilderProps> = ({
  title = 'صمّم باقتك الذكية',
  subtitle = 'اختر منتجين أو 3 منتجات لإضافتها معاً والاستفادة من عروض الباقات المفعلة',
  tier2Discount = 15,
  tier3Discount = 25,
}) => {
  const { products, formatMoney, cart, ui, settings } = useSumuStore();
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [adding, setAdding] = useState(false);

  const eligibleProducts = products.filter((p) => p.isAvailable).slice(0, 6);
  if (eligibleProducts.length < 2) return null;

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        ui.notify('الحد الأقصى للباقة 3 منتجات');
        return prev;
      }
      return [...prev, id];
    });
  };

  const count = selectedIds.length;
  const pctProgress = Math.round((count / 3) * 100);
  const chosenProducts = selectedIds
    .map((id) => eligibleProducts.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const rawTotal = chosenProducts.reduce((sum, p) => sum + (p.salePrice ?? p.price), 0);
  const discountRate = count === 3 ? tier3Discount / 100 : count === 2 ? tier2Discount / 100 : 0;
  const estimatedAfterOffer = rawTotal * (1 - discountRate);

  const handleAddBundle = async () => {
    if (count < 2 || adding) return;
    setAdding(true);
    try {
      // Add each selected real Salla product individually so Salla's native Special Offers / Bundle rules apply accurately on checkout
      for (const prod of chosenProducts) {
        const defaultOptions: Record<string, string> = {};
        for (const opt of prod.options) {
          const firstAvail = opt.values.find((v) => v.inStock) || opt.values[0];
          if (firstAvail) defaultOptions[opt.name] = firstAvail.label;
        }
        await cart.addItem(prod.id, 1, defaultOptions);
      }
      setSelectedIds([]);
      ui.setCartOpen(true);
      ui.notify(`تمت إضافة ${count} منتجات للباقة إلى السلة`);
    } finally {
      setAdding(false);
    }
  };

  return (
    <section id="bundleBuilderSection" className="sumu-card p-3.5 sm:p-6 md:p-7">
      <div
        className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 sm:pb-5 border-b"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold" style={{ color: 'var(--brand-600)' }}>
            <Gift className="w-3.5 h-3.5 shrink-0" />
            <span>باقة مخصصة</span>
          </div>
          <h2 className="font-display font-black t-sec-title truncate">{title}</h2>
          <p className="t-sec-sub line-clamp-2 sm:line-clamp-none" style={{ color: 'var(--text-muted)' }}>
            {subtitle}
          </p>
        </div>

        <div
          className="p-3 sm:p-3.5 rounded-2xl border lg:min-w-[300px]"
          style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center justify-between text-xs font-bold mb-1.5">
            <span>المختار: {count} / 3</span>
            <span className="font-bold" style={{ color: 'var(--brand-600)' }}>
              تقدير الخصم {Math.round(discountRate * 100)}%
            </span>
          </div>

          <div className="w-full h-1.5 rounded-full overflow-hidden bg-slate-300/40 mb-2.5">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${pctProgress}%`, backgroundColor: 'var(--brand-500)' }}
            />
          </div>

          <div className="flex items-center justify-between text-xs mb-3">
            <span style={{ color: 'var(--text-secondary)' }}>الإجمالي التقديري:</span>
            <div className="flex items-center gap-1.5">
              <span
                className="font-display font-black t-price-lg"
                style={{ color: 'var(--brand-500)' }}
              >
                {formatMoney(estimatedAfterOffer)}
              </span>
              {count >= 2 && (
                <span className="text-[11px] line-through tabular-nums" style={{ color: 'var(--text-muted)' }}>
                  {formatMoney(rawTotal)}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={count < 2 || adding}
            onClick={handleAddBundle}
            className="w-full py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white transition-all disabled:opacity-45 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            style={{ backgroundColor: settings.sumu_button_color || 'var(--brand-500)' }}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>{adding ? 'جارٍ الإضافة...' : 'إضافة الباقة للسلة'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3.5 pt-5">
        {eligibleProducts.map((p) => {
          const picked = selectedIds.includes(p.id);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => toggleSelect(p.id)}
              className={`rounded-2xl p-2.5 border-2 text-right cursor-pointer transition-all flex flex-col justify-between ${
                picked ? 'scale-[1.01]' : 'opacity-90 hover:opacity-100'
              }`}
              style={{
                backgroundColor: 'var(--bg-muted)',
                borderColor: picked ? 'var(--brand-500)' : 'var(--border-subtle)',
              }}
            >
              <div>
                <div className="relative aspect-square rounded-xl overflow-hidden mb-2 bg-slate-200 dark:bg-slate-800">
                  <img
                    src={p.image}
                    alt={p.name}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <span
                    className={`absolute top-1.5 left-1.5 w-6 h-6 rounded-full flex items-center justify-center text-white shadow ${
                      picked ? '' : 'bg-black/50'
                    }`}
                    style={picked ? { backgroundColor: 'var(--brand-500)' } : undefined}
                  >
                    {picked ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  </span>
                </div>
                <h3 className="font-bold text-xs line-clamp-1">{p.name}</h3>
              </div>

              <div
                className="mt-2 pt-1.5 border-t flex items-center justify-between text-[11px] font-bold"
                style={{
                  borderColor: 'var(--border-subtle)',
                  color: picked ? 'var(--brand-500)' : 'var(--text-secondary)',
                }}
              >
                <span className="tabular-nums">{formatMoney(p.salePrice ?? p.price)}</span>
                <span>{picked ? 'مُختار' : 'اختيار'}</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
