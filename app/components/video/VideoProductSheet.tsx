import React, { useEffect, useState } from 'react';
import {
  X,
  ShoppingBag,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import { useSumuStore } from '../../services/sallaBridge';
import type { SumuProduct } from '../../types/sumu';

interface VideoProductSheetProps {
  products: SumuProduct[];
  initialProductId: number | null;
  onClose: () => void;
}

export const VideoProductSheet: React.FC<VideoProductSheetProps> = ({
  products,
  initialProductId,
  onClose,
}) => {
  const { formatMoney, cart, ui, settings } = useSumuStore();
  const [activeProductId, setActiveProductId] = useState<number>(
    initialProductId ?? products[0]?.id ?? 0,
  );
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [qty, setQty] = useState(1);
  const [addedJustNow, setAddedJustNow] = useState(false);

  const activeProduct =
    products.find((p) => p.id === activeProductId) || products[0] || null;

  useEffect(() => {
    if (initialProductId) {
      setActiveProductId(initialProductId);
    }
  }, [initialProductId]);

  useEffect(() => {
    if (!activeProduct) return;
    const defaults: Record<string, string> = {};
    for (const opt of activeProduct.options) {
      const firstInStock = opt.values.find((v) => v.inStock) || opt.values[0];
      if (firstInStock) defaults[opt.name] = firstInStock.label;
    }
    setSelectedOptions(defaults);
    setQty(1);
    setAddedJustNow(false);
  }, [activeProduct]);

  if (!activeProduct) return null;

  const effectivePrice = activeProduct.salePrice ?? activeProduct.price;
  const hasDiscount =
    Boolean(activeProduct.regularPrice) && (activeProduct.regularPrice as number) > effectivePrice;

  const handleAddToCart = async () => {
    if (!activeProduct.isAvailable) return;
    const ok = await cart.addItem(activeProduct.id, qty, selectedOptions);
    if (ok) {
      setAddedJustNow(true);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-end md:items-center justify-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={activeProduct.name}
        className="relative w-full md:max-w-lg rounded-t-[26px] md:rounded-[26px] border p-5 sm:p-6 shadow-2xl max-h-[88dvh] overflow-y-auto"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
          color: 'var(--text-primary)',
        }}
      >
        <div className="w-10 h-1 rounded-full bg-slate-300/60 mx-auto mb-3 md:hidden" />

        <div className="flex items-center justify-between pb-3 mb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          <span className="text-xs font-bold" style={{ color: 'var(--brand-500)' }}>
            تفاصيل المنتج والشراء المباشر
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق تفاصيل المنتج"
            className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
            style={{ backgroundColor: 'var(--bg-muted)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Multi-product switcher when video features more than 1 Salla product */}
        {products.length > 1 && (
          <div className="mb-4">
            <p className="text-[11px] font-bold mb-2" style={{ color: 'var(--text-muted)' }}>
              اختر المنتج من هذا الفيديو ({products.length}):
            </p>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {products.map((prod) => {
                const selected = prod.id === activeProduct.id;
                return (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => setActiveProductId(prod.id)}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-xs font-bold shrink-0 cursor-pointer transition-all ${
                      selected ? 'ring-1' : 'opacity-80 hover:opacity-100'
                    }`}
                    style={
                      selected
                        ? {
                            borderColor: 'var(--brand-500)',
                            backgroundColor: 'var(--brand-50)',
                            color: 'var(--brand-700)',
                          }
                        : {
                            borderColor: 'var(--border-subtle)',
                            backgroundColor: 'var(--bg-muted)',
                          }
                    }
                  >
                    <img
                      src={prod.image}
                      alt={prod.name}
                      referrerPolicy="no-referrer"
                      className="w-7 h-7 rounded-lg object-cover shrink-0"
                    />
                    <span className="max-w-[130px] truncate">{prod.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Active Product Header */}
        <div className="flex gap-3.5 items-start mb-4">
          <img
            src={activeProduct.image}
            alt={activeProduct.name}
            referrerPolicy="no-referrer"
            className="w-24 h-24 rounded-2xl object-cover border shrink-0"
            style={{ borderColor: 'var(--border-subtle)' }}
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              {activeProduct.isAvailable ? (
                <span className="text-[11px] font-bold text-emerald-600">
                  متوفر في المخزون
                  {typeof activeProduct.stockQuantity === 'number'
                    ? ` (${activeProduct.stockQuantity} متبقية)`
                    : ''}
                </span>
              ) : (
                <span className="text-[11px] font-bold text-rose-500 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  نفد المخزون
                </span>
              )}
            </div>
            <h3 className="font-display font-extrabold text-sm sm:text-base leading-snug">
              {activeProduct.name}
            </h3>
            <div className="flex items-center gap-2 mt-1.5">
              <span
                className="font-display font-black t-price-lg"
                style={{ color: 'var(--brand-500)' }}
              >
                {formatMoney(effectivePrice)}
              </span>
              {hasDiscount && (
                <span className="text-xs line-through tabular-nums" style={{ color: 'var(--text-muted)' }}>
                  {formatMoney(activeProduct.regularPrice as number)}
                </span>
              )}
            </div>
          </div>
        </div>

        {activeProduct.description && (
          <p className="text-xs leading-relaxed mb-4" style={{ color: 'var(--text-secondary)' }}>
            {activeProduct.description}
          </p>
        )}

        {/* Options / Variants */}
        {activeProduct.options.length > 0 && (
          <div className="space-y-3 mb-4">
            {activeProduct.options.map((opt) => (
              <div key={opt.id}>
                <label className="block text-xs font-bold mb-1.5">
                  {opt.name}:{' '}
                  <span style={{ color: 'var(--brand-500)' }}>{selectedOptions[opt.name]}</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {opt.values.map((val) => {
                    const isSelected = selectedOptions[opt.name] === val.label;
                    return (
                      <button
                        key={val.id}
                        type="button"
                        disabled={!val.inStock}
                        onClick={() =>
                          setSelectedOptions((prev) => ({ ...prev, [opt.name]: val.label }))
                        }
                        className="px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:line-through"
                        style={
                          isSelected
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
                        {!val.inStock && <span className="text-[10px]">(غير متوفر)</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <div
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-2xl border"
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
            disabled={!activeProduct.isAvailable || cart.isLoading}
            onClick={handleAddToCart}
            className="flex-1 py-3 rounded-2xl font-bold text-sm text-white shadow-lg flex items-center justify-center gap-2 disabled:opacity-45 cursor-pointer"
            style={{ backgroundColor: settings.sumu_button_color || 'var(--brand-500)' }}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>
              {activeProduct.isAvailable
                ? `أضف للسلة • ${formatMoney(effectivePrice * qty)}`
                : 'المنتج غير متوفر'}
            </span>
          </button>
        </div>

        {addedJustNow && (
          <div
            className="mt-3 p-3 rounded-2xl border flex items-center justify-between gap-2"
            style={{ backgroundColor: 'var(--brand-50)', borderColor: 'var(--brand-100)' }}
          >
            <span className="text-xs font-bold flex items-center gap-1.5" style={{ color: 'var(--brand-700)' }}>
              <CheckCircle2 className="w-4 h-4" />
              تمت الإضافة لسلة المتجر
            </span>
            <button
              type="button"
              onClick={() => {
                onClose();
                cart.proceedToCheckout();
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
              style={{ backgroundColor: 'var(--brand-500)' }}
            >
              <span>إتمام الطلب</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="mt-3 pt-3 border-t flex items-center justify-between text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
          <a
            href={activeProduct.url}
            onClick={onClose}
            className="inline-flex items-center gap-1 font-bold hover:underline"
            style={{ color: 'var(--text-muted)' }}
          >
            <span>صفحة المنتج الأصلية</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <button
            type="button"
            onClick={() => {
              onClose();
              ui.setCartOpen(true);
            }}
            className="font-bold hover:underline cursor-pointer"
            style={{ color: 'var(--brand-500)' }}
          >
            عرض السلة ({cart.count})
          </button>
        </div>
      </div>
    </div>
  );
};
