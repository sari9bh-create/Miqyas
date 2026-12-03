import React, { useEffect } from 'react';
import { ArrowLeft, Eye, Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import { useSumuStore } from '../../services/sallaBridge';

export const WishlistDrawer: React.FC = () => {
  const { products, wishlist, cart, formatMoney, ui, settings } = useSumuStore();

  useEffect(() => {
    if (!ui.wishlistOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') ui.setWishlistOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [ui.wishlistOpen, ui]);

  if (!ui.wishlistOpen) return null;

  const wishedProducts = products.filter((p) => wishlist.has(p.id));
  const totalValue = wishedProducts.reduce((sum, p) => sum + (p.salePrice ?? p.price), 0);

  const handleAddAllToCart = async () => {
    const simpleAvailable = wishedProducts.filter((p) => p.isAvailable && p.options.length === 0);
    const withOptions = wishedProducts.filter((p) => p.isAvailable && p.options.length > 0);

    for (const prod of simpleAvailable) {
      await cart.addItem(prod.id, 1);
    }

    if (simpleAvailable.length > 0) {
      ui.setWishlistOpen(false);
      ui.setCartOpen(true);
      return;
    }

    if (withOptions.length > 0) {
      ui.setWishlistOpen(false);
      ui.setQuickViewProductId(withOptions[0].id);
    }
  };

  return (
    <div className="fixed inset-0 z-[95]">
      {/* Frosted backdrop matching CartDrawer — click outside closes */}
      <div
        className="absolute inset-0 bg-black/55 backdrop-blur-xs transition-opacity"
        onClick={() => ui.setWishlistOpen(false)}
      />

      {/* Modern Floating Mini Wishlist Card matching CartDrawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="قائمة المفضلة"
        className="sumu-overlay-enter fixed inset-x-2.5 bottom-2.5 md:inset-x-auto md:bottom-auto md:top-20 md:left-6 md:w-[min(430px,92vw)] max-h-[86dvh] md:max-h-[82vh] rounded-[26px] border p-4 sm:p-5 flex flex-col shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
          color: 'var(--text-primary)',
        }}
      >
        <div className="w-10 h-1 rounded-full bg-slate-300/60 mx-auto mb-2.5 md:hidden shrink-0" />

        {/* Header matching CartDrawer */}
        <div
          className="flex items-center justify-between pb-3 border-b shrink-0"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl flex items-center justify-center bg-rose-500/12 text-rose-500">
              <Heart className="w-4 h-4 fill-rose-500" />
            </span>
            <div>
              <h3 className="font-display font-extrabold t-card-title">المفضلة</h3>
              <span className="t-micro block" style={{ color: 'var(--text-muted)' }}>
                {wishedProducts.length > 0
                  ? `${wishedProducts.length} منتجات محفوظة`
                  : 'لا توجد منتجات حالياً'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => ui.setWishlistOpen(false)}
            aria-label="إغلاق المفضلة"
            className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-opacity hover:opacity-80"
            style={{ backgroundColor: 'var(--bg-muted)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Wishlist Items or Empty State */}
        <div className="flex-1 overflow-y-auto no-scrollbar space-y-2.5 py-2">
          {wishedProducts.length === 0 ? (
            <div className="py-10 px-4 text-center space-y-3">
              <div
                className="w-16 h-16 rounded-3xl mx-auto flex items-center justify-center"
                style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-muted)' }}
              >
                <Heart className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <p className="font-display font-extrabold text-sm">قائمة المفضلة فارغة</p>
                <p className="t-micro max-w-xs mx-auto" style={{ color: 'var(--text-muted)' }}>
                  احفظ المنتجات التي تعجبك لتصل إليها وتضيفها إلى السلة بضغطة واحدة.
                </p>
              </div>
              <button
                type="button"
                onClick={() => ui.setWishlistOpen(false)}
                className="min-h-[42px] px-5 py-2.5 rounded-xl font-bold text-xs text-white cursor-pointer hover:opacity-90"
                style={{ backgroundColor: settings.sumu_button_color || 'var(--brand-500)' }}
              >
                تصفح المنتجات
              </button>
            </div>
          ) : (
            wishedProducts.map((p) => {
              const effectivePrice = p.salePrice ?? p.price;
              const hasDiscount = Boolean(p.regularPrice && p.regularPrice > effectivePrice);

              return (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 p-2.5 rounded-2xl border"
                  style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      ui.setWishlistOpen(false);
                      ui.setQuickViewProductId(p.id);
                    }}
                    className="shrink-0 cursor-pointer"
                    aria-label={`معاينة ${p.name}`}
                  >
                    <img
                      src={p.image}
                      alt={p.name}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-xl object-cover border"
                      style={{ borderColor: 'var(--border-subtle)' }}
                    />
                  </button>

                  <div className="flex-1 min-w-0">
                    {p.categoryName && (
                      <span className="t-micro block truncate" style={{ color: 'var(--text-muted)' }}>
                        {p.categoryName}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        ui.setWishlistOpen(false);
                        ui.setQuickViewProductId(p.id);
                      }}
                      className="text-right w-full cursor-pointer"
                    >
                      <h4 className="font-bold text-xs sm:text-sm line-clamp-1 hover:opacity-80">
                        {p.name}
                      </h4>
                    </button>

                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className="font-display font-extrabold text-xs sm:text-sm tabular-nums"
                        style={{ color: 'var(--brand-500)' }}
                      >
                        {formatMoney(effectivePrice)}
                      </span>
                      {hasDiscount && (
                        <span
                          className="t-micro line-through tabular-nums opacity-70"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {formatMoney(p.regularPrice as number)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void wishlist.toggle(p.id)}
                      aria-label="إزالة من المفضلة"
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-rose-500 hover:bg-rose-500/10 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      disabled={!p.isAvailable}
                      onClick={async () => {
                        ui.setWishlistOpen(false);
                        if (p.options.length > 0) {
                          ui.setQuickViewProductId(p.id);
                        } else {
                          await cart.addItem(p.id, 1);
                          ui.setCartOpen(true);
                        }
                      }}
                      className="min-h-[30px] px-2.5 py-1 rounded-xl text-[11px] font-bold text-white flex items-center gap-1 cursor-pointer disabled:opacity-45 hover:opacity-90 active:scale-95 transition-all whitespace-nowrap"
                      style={{ backgroundColor: settings.sumu_button_color || 'var(--brand-500)' }}
                    >
                      <ShoppingBag className="w-3 h-3" />
                      <span>{p.isAvailable ? 'للسلة' : 'نفد'}</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Summary & Dual Actions matching CartDrawer */}
        {wishedProducts.length > 0 && (
          <div className="pt-3 mt-1 border-t shrink-0 space-y-3" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="flex items-center justify-between font-display font-black t-price-lg">
              <span className="text-xs sm:text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>
                إجمالي المنتجات المحفوظة:
              </span>
              <span className="tabular-nums" style={{ color: 'var(--brand-500)' }}>
                {formatMoney(totalValue)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleAddAllToCart}
                className="min-h-[44px] py-2.5 px-3.5 rounded-2xl font-bold text-xs sm:text-sm text-white shadow-lg flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform cursor-pointer whitespace-nowrap"
                style={{ backgroundColor: settings.sumu_button_color || 'var(--brand-500)' }}
              >
                <span>نقل للسلة</span>
                <ArrowLeft className="w-4 h-4 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => {
                  ui.setWishlistOpen(false);
                  ui.navigate('/categories');
                }}
                className="min-h-[44px] py-2.5 px-3.5 rounded-2xl font-bold text-xs sm:text-sm border flex items-center justify-center gap-1.5 hover:opacity-85 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: 'var(--bg-muted)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                <Eye className="w-4 h-4 shrink-0" />
                <span>تصفح الأقسام</span>
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
