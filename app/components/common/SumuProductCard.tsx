import React, { useState } from 'react';
import { Heart, Eye, ShoppingBag, Star, Plus } from 'lucide-react';
import { useSumuStore } from '../../services/sallaBridge';
import type { SumuProduct } from '../../types/sumu';

interface SumuProductCardProps {
  product: SumuProduct;
}

export const SumuProductCard: React.FC<SumuProductCardProps> = ({ product }) => {
  const { settings, formatMoney, wishlist, cart, ui } = useSumuStore();
  const [imgError, setImgError] = useState(false);

  const wished = wishlist.has(product.id);
  const styleVariant = settings.product_card_style || 'sumu_rounded';
  const colorOption = product.options.find((opt) => opt.type === 'color');
  const effectivePrice = product.salePrice ?? product.price;
  const hasDiscount =
    Boolean(settings.product_show_old_price) &&
    Boolean(product.regularPrice) &&
    (product.regularPrice as number) > effectivePrice;

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!product.isAvailable) return;
    if (product.options.length > 0) {
      ui.setQuickViewProductId(product.id);
      return;
    }
    await cart.addItem(product.id, 1);
  };

  return (
    <article
      className={`group sumu-card rounded-[20px] sm:rounded-[24px] overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 ${
        styleVariant === 'compact' ? 'p-1.5 sm:p-2' : 'p-1.5 sm:p-2'
      }`}
    >
      {/* Top Media Stage */}
      <div>
        <div
          onClick={() => ui.setQuickViewProductId(product.id)}
          className={`relative overflow-hidden cursor-pointer rounded-[15px] sm:rounded-[18px] bg-slate-100 dark:bg-slate-900 ${
            styleVariant === 'compact' ? 'aspect-square' : 'aspect-[4/4.25]'
          }`}
        >
          {!imgError && product.image ? (
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.045]"
            />
          ) : (
            <div
              className="w-full h-full flex flex-col items-center justify-center p-4 text-center"
              style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-muted)' }}
            >
              <ShoppingBag className="w-7 h-7 mb-1.5 opacity-40" />
              <span className="text-xs font-bold line-clamp-2">{product.name}</span>
            </div>
          )}

          {/* Subtle gradient sheen at bottom edge for depth */}
          <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

          {/* Minimal Frosted Discount Indicator */}
          {settings.product_show_discount && product.discountPercent && product.discountPercent > 0 && (
            <span
              className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-extrabold text-white backdrop-blur-md shadow-xs tabular-nums"
              style={{ backgroundColor: 'var(--brand-500)' }}
            >
              -{product.discountPercent}%
            </span>
          )}

          {/* Out-of-stock Veil */}
          {!product.isAvailable && (
            <div className="absolute inset-0 bg-black/50 backdrop-blur-[1px] flex items-center justify-center">
              <span className="px-3 py-1 rounded-full bg-rose-600/95 text-white text-[11px] font-bold">
                نفد المخزون
              </span>
            </div>
          )}

          {/* Clean Floating Action Icons */}
          <div className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5 flex flex-col gap-1.5">
            {settings.product_show_wishlist && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  void wishlist.toggle(product.id);
                }}
                aria-label={wished ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full backdrop-blur-md bg-white/88 dark:bg-slate-900/80 text-slate-800 dark:text-white border border-black/5 dark:border-white/15 flex items-center justify-center shadow-xs hover:scale-105 active:scale-95 transition-transform cursor-pointer"
              >
                <Heart
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                    wished ? 'fill-rose-500 text-rose-500' : 'text-current'
                  }`}
                />
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                ui.setQuickViewProductId(product.id);
              }}
              aria-label="معاينة سريعة"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full backdrop-blur-md bg-white/88 dark:bg-slate-900/80 text-slate-800 dark:text-white border border-black/5 dark:border-white/15 hidden sm:flex items-center justify-center shadow-xs opacity-0 group-hover:opacity-100 hover:scale-105 transition-all cursor-pointer"
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Clean Unboxed Metadata & Title */}
        <div className="px-2 pt-2.5 pb-1 sm:px-2.5 sm:pt-3 space-y-1">
          <div
            className="flex items-center justify-between gap-1.5 t-micro"
            style={{ color: 'var(--text-muted)' }}
          >
            <div className="flex items-center gap-1 min-w-0 truncate">
              <span className="truncate font-medium">{product.categoryName}</span>
              {settings.product_show_rating && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-0.5 font-bold text-amber-500 shrink-0 tabular-nums">
                    <Star className="w-3 h-3 fill-amber-400" />
                    <span>{product.rating.toFixed(1)}</span>
                  </span>
                </>
              )}
            </div>

            {colorOption && (
              <div className="flex items-center gap-1 shrink-0">
                {colorOption.values.slice(0, 3).map((val) => (
                  <span
                    key={val.id}
                    title={val.label}
                    className="w-2.5 h-2.5 rounded-full ring-1 ring-black/15 dark:ring-white/25"
                    style={{ backgroundColor: val.hex || '#334155' }}
                  />
                ))}
              </div>
            )}
          </div>

          <h4
            onClick={() => ui.setQuickViewProductId(product.id)}
            className="font-display font-bold t-card-title line-clamp-1 sm:line-clamp-2 sm:min-h-[2.7em] cursor-pointer hover:opacity-80 transition-opacity"
          >
            {product.name}
          </h4>
        </div>
      </div>

      {/* Contemporary Hairline Split Price & Quick-Add Bar */}
      <div
        className="mx-2 sm:mx-2.5 mt-2 pt-2.5 pb-1.5 border-t flex items-center justify-between gap-1.5 sm:gap-2"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="min-w-0 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
          <span
            className="font-display font-black t-price-lg whitespace-nowrap"
            style={{ color: 'var(--brand-500)' }}
          >
            {formatMoney(effectivePrice)}
          </span>
          {hasDiscount && (
            <span
              className="text-[10px] sm:text-[11px] line-through whitespace-nowrap tabular-nums opacity-75"
              style={{ color: 'var(--text-muted)' }}
            >
              {formatMoney(product.regularPrice as number)}
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={!product.isAvailable}
          onClick={handleQuickAdd}
          aria-label={product.isAvailable ? `إضافة ${product.name} للسلة` : 'نفد المخزون'}
          className="min-h-[34px] sm:min-h-[38px] px-2.5 sm:px-3.5 rounded-xl text-[11px] sm:text-xs font-bold text-white flex items-center gap-1 shrink-0 shadow-xs hover:opacity-90 active:scale-95 transition-all disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
          style={{ backgroundColor: settings.sumu_button_color || 'var(--brand-500)' }}
        >
          <Plus className="w-3.5 h-3.5 shrink-0" />
          <span>{product.isAvailable ? 'أضف' : 'نفد'}</span>
        </button>
      </div>
    </article>
  );
};
