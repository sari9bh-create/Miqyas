import React, { useEffect, useState } from 'react';
import { Heart, ShoppingBag, X, ExternalLink, AlertCircle } from 'lucide-react';
import { useSumuStore } from '../../services/sallaBridge';

export const QuickViewModal: React.FC = () => {
  const { products, formatMoney, wishlist, cart, ui, settings } = useSumuStore();
  const product = products.find((p) => p.id === ui.quickViewProductId) || null;

  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!product) return;
    const defaults: Record<string, string> = {};
    for (const opt of product.options) {
      const firstAvail = opt.values.find((v) => v.inStock) || opt.values[0];
      if (firstAvail) {
        defaults[opt.name] = firstAvail.label;
      }
    }
    setSelectedOptions(defaults);
    setQty(1);
  }, [product]);

  if (!product) return null;

  const wished = wishlist.has(product.id);
  const effectivePrice = product.salePrice ?? product.price;

  const handleConfirm = async () => {
    const ok = await cart.addItem(product.id, qty, selectedOptions);
    if (ok) {
      ui.setQuickViewProductId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-end md:items-center justify-center">
      <div
        className="absolute inset-0 bg-black/65 backdrop-blur-sm"
        onClick={() => ui.setQuickViewProductId(null)}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        className="relative w-full md:max-w-lg rounded-t-[26px] md:rounded-[26px] border p-5 sm:p-6 shadow-2xl max-h-[90dvh] overflow-y-auto"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
          color: 'var(--text-primary)',
        }}
      >
        <div className="w-10 h-1 rounded-full bg-slate-300/60 mx-auto mb-3 md:hidden" />

        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="w-20 h-20 rounded-2xl object-cover border shrink-0"
              style={{ borderColor: 'var(--border-subtle)' }}
            />
            <div className="min-w-0">
              {product.discountPercent && product.discountPercent > 0 && (
                <span
                  className="inline-block px-2 py-0.5 rounded-md text-[11px] font-extrabold text-white mb-1"
                  style={{ backgroundColor: 'var(--brand-500)' }}
                >
                  -{product.discountPercent}%
                </span>
              )}
              <h3 className="font-display font-extrabold t-card-title truncate">{product.name}</h3>
              <div className="flex items-center gap-2 mt-0.5">
                <span
                  className="font-display font-black t-price-lg"
                  style={{ color: 'var(--brand-500)' }}
                >
                  {formatMoney(effectivePrice)}
                </span>
                {product.regularPrice && product.regularPrice > effectivePrice && (
                  <span className="text-xs line-through tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    {formatMoney(product.regularPrice)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => void wishlist.toggle(product.id)}
              aria-label="المفضلة"
              className="w-8 h-8 rounded-full flex items-center justify-center border cursor-pointer"
              style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}
            >
              <Heart className={`w-4 h-4 ${wished ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => ui.setQuickViewProductId(null)}
              aria-label="إغلاق"
              className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
              style={{ backgroundColor: 'var(--bg-muted)' }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {product.description && (
          <p className="text-xs sm:text-sm mb-4 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {product.description}
          </p>
        )}

        {!product.isAvailable && (
          <div className="mb-4 p-3 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-500 text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>عذراً، هذا المنتج غير متوفر حالياً في مخزون المتجر.</span>
          </div>
        )}

        <div className="space-y-3.5 mb-5">
          {product.options.map((opt) => (
            <div key={opt.id}>
              <label className="block text-xs font-bold mb-1.5">
                {opt.name}:{' '}
                <span style={{ color: 'var(--brand-500)' }}>{selectedOptions[opt.name]}</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {opt.values.map((val) => {
                  const active = selectedOptions[opt.name] === val.label;
                  return (
                    <button
                      key={val.id}
                      type="button"
                      disabled={!val.inStock}
                      onClick={() =>
                        setSelectedOptions((prev) => ({ ...prev, [opt.name]: val.label }))
                      }
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-40 disabled:line-through ${
                        active ? 'ring-1' : ''
                      }`}
                      style={
                        active
                          ? {
                              backgroundColor: 'var(--brand-500)',
                              color: '#fff',
                              borderColor: 'var(--brand-500)',
                            }
                          : {
                              backgroundColor: 'var(--bg-muted)',
                              borderColor: 'var(--border-subtle)',
                            }
                      }
                    >
                      {val.hex && (
                        <span
                          className="w-3 h-3 rounded-full border border-black/20"
                          style={{ backgroundColor: val.hex }}
                        />
                      )}
                      <span>{val.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <div
            className="flex items-center gap-3 px-3 py-2.5 rounded-2xl border"
            style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}
          >
            <button
              type="button"
              onClick={() => setQty((q) => q + 1)}
              className="w-5 h-5 font-black text-base flex items-center justify-center cursor-pointer"
            >
              +
            </button>
            <span className="font-display font-black text-sm min-w-[18px] text-center tabular-nums">
              {qty}
            </span>
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="w-5 h-5 font-black text-base flex items-center justify-center cursor-pointer"
            >
              -
            </button>
          </div>

          <button
            type="button"
            disabled={!product.isAvailable || cart.isLoading}
            onClick={handleConfirm}
            className="flex-1 py-3 rounded-2xl font-bold text-sm text-white shadow-lg flex items-center justify-center gap-2 disabled:opacity-45 cursor-pointer"
            style={{ backgroundColor: settings.sumu_button_color || 'var(--brand-500)' }}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>أضف للسلة • {formatMoney(effectivePrice * qty)}</span>
          </button>
        </div>

        <div className="mt-3 pt-3 border-t flex justify-center" style={{ borderColor: 'var(--border-subtle)' }}>
          <a
            href={product.url}
            onClick={() => ui.setQuickViewProductId(null)}
            className="inline-flex items-center gap-1.5 text-xs font-bold hover:underline"
            style={{ color: 'var(--text-muted)' }}
          >
            <span>عرض صفحة المنتج الكاملة</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
