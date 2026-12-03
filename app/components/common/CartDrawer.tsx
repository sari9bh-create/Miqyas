import React, { useEffect, useState } from 'react';
import { ShoppingBag, Trash2, Truck, X, ArrowLeft, Eye } from 'lucide-react';
import { useSumuStore } from '../../services/sallaBridge';

export const CartDrawer: React.FC = () => {
  const { cart, settings, formatMoney, ui } = useSumuStore();
  const [couponInput, setCouponInput] = useState('');
  const [couponMessage, setCouponMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!ui.cartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') ui.setCartOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [ui.cartOpen, ui]);

  if (!ui.cartOpen) return null;

  const threshold = settings.free_shipping_threshold || 299;
  const remaining = Math.max(0, threshold - cart.total);
  const progressPct = threshold > 0 ? Math.min(100, Math.round((cart.total / threshold) * 100)) : 100;
  const vatIncluded = cart.total - cart.total / 1.15;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = await cart.applyCoupon(couponInput.trim().toUpperCase());
    setCouponMessage(res.message);
  };

  const handleViewFullCart = () => {
    ui.setCartOpen(false);
    ui.navigate('/cart');
  };

  return (
    <div className="fixed inset-0 z-[95]">
      {/* Light frosted dark backdrop — click outside closes mini-cart */}
      <div
        className="absolute inset-0 bg-black/55 backdrop-blur-xs transition-opacity"
        onClick={() => ui.setCartOpen(false)}
      />

      {/* Modern Floating Mini Cart Overlay (bottom card on mobile, floating popover panel on desktop) */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="السلة المصغّرة"
        className="sumu-overlay-enter fixed inset-x-2.5 bottom-2.5 md:inset-x-auto md:bottom-auto md:top-20 md:left-6 md:w-[min(430px,92vw)] max-h-[86dvh] md:max-h-[82vh] rounded-[26px] border p-4 sm:p-5 flex flex-col shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
          color: 'var(--text-primary)',
        }}
      >
        <div className="w-10 h-1 rounded-full bg-slate-300/60 mx-auto mb-2.5 md:hidden shrink-0" />

        {/* Header */}
        <div
          className="flex items-center justify-between pb-3 border-b shrink-0"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2.5">
            <span
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--brand-50)', color: 'var(--brand-600)' }}
            >
              <ShoppingBag className="w-4 h-4" />
            </span>
            <div>
              <h3 className="font-display font-extrabold t-card-title">
                سلة المشتريات
              </h3>
              <span className="t-micro block" style={{ color: 'var(--text-muted)' }}>
                {cart.count > 0 ? `${cart.count} منتجات مضافة` : 'لا توجد منتجات حالياً'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => ui.setCartOpen(false)}
            aria-label="إغلاق السلة المصغّرة"
            className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-opacity hover:opacity-80"
            style={{ backgroundColor: 'var(--bg-muted)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {settings.free_shipping_enabled && cart.items.length > 0 && (
          <div
            className="my-3 p-3 rounded-2xl text-xs shrink-0"
            style={{ backgroundColor: 'var(--brand-50)', color: 'var(--brand-700)' }}
          >
            <div className="flex items-center justify-between mb-1.5 font-bold gap-2">
              <span className="truncate">
                {remaining === 0
                  ? 'مبروك! حصلت على شحن مجاني'
                  : `أضف بقيمة ${formatMoney(remaining)} للشحن المجاني`}
              </span>
              <Truck className="w-4 h-4 shrink-0" />
            </div>
            <div
              className="w-full h-1.5 rounded-full overflow-hidden"
              style={{ backgroundColor: 'var(--brand-100)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%`, backgroundColor: 'var(--brand-500)' }}
              />
            </div>
          </div>
        )}

        {/* Cart Items or Empty State */}
        <div className="flex-1 overflow-y-auto no-scrollbar space-y-2.5 py-2">
          {cart.items.length === 0 ? (
            <div className="py-10 px-4 text-center space-y-3">
              <div
                className="w-16 h-16 rounded-3xl mx-auto flex items-center justify-center"
                style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-muted)' }}
              >
                <ShoppingBag className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <p className="font-display font-extrabold text-sm">سلة مشترياتك فارغة</p>
                <p className="t-micro max-w-xs mx-auto" style={{ color: 'var(--text-muted)' }}>
                  تصفح التشكيلة أو شاهد فيديوهات المنتجات لإضافة القطع المناسبة لك.
                </p>
              </div>
              <button
                type="button"
                onClick={() => ui.setCartOpen(false)}
                className="min-h-[42px] px-5 py-2.5 rounded-xl font-bold text-xs text-white cursor-pointer hover:opacity-90"
                style={{ backgroundColor: settings.sumu_button_color || 'var(--brand-500)' }}
              >
                العودة للتسوق
              </button>
            </div>
          ) : (
            cart.items.map((item) => (
              <div
                key={item.itemId}
                className="flex items-center justify-between gap-3 p-2.5 rounded-2xl border"
                style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-xl object-cover shrink-0 border"
                  style={{ borderColor: 'var(--border-subtle)' }}
                />

                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-xs sm:text-sm line-clamp-1">{item.name}</h4>
                  {item.variantSummary && (
                    <span className="t-micro block truncate" style={{ color: 'var(--text-muted)' }}>
                      {item.variantSummary}
                    </span>
                  )}
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className="font-display font-extrabold text-xs sm:text-sm tabular-nums"
                      style={{ color: 'var(--brand-500)' }}
                    >
                      {formatMoney(item.unitPrice * item.quantity)}
                    </span>
                    {item.quantity > 1 && (
                      <span className="t-micro tabular-nums" style={{ color: 'var(--text-muted)' }}>
                        ({formatMoney(item.unitPrice)} للقطعة)
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void cart.removeItem(item.itemId)}
                    aria-label="حذف المنتج"
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-rose-500 hover:bg-rose-500/10 cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  <div
                    className="flex items-center gap-1 rounded-xl p-0.5 border"
                    style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                  >
                    <button
                      type="button"
                      onClick={() => void cart.updateQuantity(item.itemId, item.quantity + 1)}
                      aria-label="زيادة الكمية"
                      className="w-7 h-7 rounded-lg font-bold text-sm flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                    >
                      +
                    </button>
                    <span className="text-xs font-bold min-w-[20px] text-center tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => void cart.updateQuantity(item.itemId, item.quantity - 1)}
                      aria-label="تقليل الكمية"
                      className="w-7 h-7 rounded-lg font-bold text-sm flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                    >
                      -
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Summary & Dual Checkout / View Cart Actions */}
        {cart.items.length > 0 && (
          <div className="pt-3 mt-1 border-t shrink-0 space-y-3" style={{ borderColor: 'var(--border-subtle)' }}>
            <form onSubmit={handleApplyCoupon} className="flex gap-1.5">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="أدخل كوبون الخصم"
                className="flex-1 px-3 py-2 rounded-xl text-xs border outline-none uppercase"
                style={{
                  backgroundColor: 'var(--bg-muted)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer hover:opacity-85"
                style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-strong)' }}
              >
                تطبيق
              </button>
            </form>

            {couponMessage && (
              <p className="text-[11px] font-bold" style={{ color: 'var(--brand-600)' }}>
                {couponMessage}
              </p>
            )}

            <div className="space-y-1 text-xs">
              <div className="flex justify-between" style={{ color: 'var(--text-secondary)' }}>
                <span>المجموع الفرعي:</span>
                <span className="font-bold tabular-nums">{formatMoney(cart.subtotal)}</span>
              </div>
              {cart.discount > 0 && (
                <div className="flex justify-between text-emerald-500 font-bold">
                  <span>الخصم {cart.couponCode ? `(${cart.couponCode})` : ''}:</span>
                  <span className="tabular-nums">-{formatMoney(cart.discount)}</span>
                </div>
              )}
              <div className="flex justify-between" style={{ color: 'var(--text-muted)' }}>
                <span>ضريبة القيمة المضافة (15% مشمولة):</span>
                <span className="tabular-nums">{formatMoney(vatIncluded)}</span>
              </div>
              <div
                className="flex justify-between font-display font-black t-price-lg pt-2 border-t"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <span>الإجمالي النهائي:</span>
                <span style={{ color: 'var(--brand-500)' }}>{formatMoney(cart.total)}</span>
              </div>
            </div>

            {/* Required Dual Clear Actions: 1. متابعة الشراء  2. عرض السلة */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={cart.proceedToCheckout}
                className="min-h-[46px] py-3 px-4 rounded-2xl font-bold text-xs sm:text-sm text-white shadow-lg flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform cursor-pointer whitespace-nowrap"
                style={{ backgroundColor: settings.sumu_button_color || 'var(--brand-500)' }}
              >
                <span>متابعة الشراء</span>
                <ArrowLeft className="w-4 h-4 shrink-0" />
              </button>

              <button
                type="button"
                onClick={handleViewFullCart}
                className="min-h-[46px] py-3 px-4 rounded-2xl font-bold text-xs sm:text-sm border flex items-center justify-center gap-1.5 hover:opacity-85 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--bg-muted)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                <Eye className="w-4 h-4 shrink-0" />
                <span>عرض السلة</span>
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
