import React, { useEffect, useMemo, useState } from 'react';
import { useSumuStore } from '../../services/sallaBridge';
import { SumuProductCard } from '../common/SumuProductCard';

export type CatalogSourceType = 'all' | 'latest' | 'best_selling' | 'offers' | 'top_rated' | 'selected';

interface CatalogGridProps {
  title?: string;
  subtitle?: string;
  sourceType?: CatalogSourceType;
  selectedCategoryId: string;
  onSelectCategory: (catId: string) => void;
  showFilters?: boolean;
  showSort?: boolean;
  limit?: number;
}

type SortMode = 'featured' | 'best_selling' | 'price-asc' | 'price-desc' | 'rating-desc';

export const CatalogGrid: React.FC<CatalogGridProps> = ({
  title = 'المنتجات المختارة والمميزة',
  subtitle = 'تصفية فورية للمنتجات حسب التصنيف أو السعر',
  sourceType = 'selected',
  selectedCategoryId,
  onSelectCategory,
  showFilters = true,
  showSort = true,
  limit = 8,
}) => {
  const { products, categories, settings } = useSumuStore();
  const [sortMode, setSortMode] = useState<SortMode>('featured');

  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<{ categoryId?: string }>;
      if (custom.detail?.categoryId) {
        onSelectCategory(custom.detail.categoryId);
      }
    };
    window.addEventListener('sumu:select-category', handler);
    return () => window.removeEventListener('sumu:select-category', handler);
  }, [onSelectCategory]);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategoryId !== 'all') {
      list = list.filter((p) => p.categoryId === selectedCategoryId);
    } else if (sourceType === 'offers') {
      list = list.filter((p) => Boolean(p.discountPercent && p.discountPercent > 0));
    } else if (sourceType === 'best_selling') {
      list = list.sort((a, b) => b.reviewsCount - a.reviewsCount);
    } else if (sourceType === 'top_rated') {
      list = list.sort((a, b) => b.rating - a.rating);
    } else if (sourceType === 'selected') {
      const featuredOnly = list.filter((p) => p.isFeatured || p.rating >= 4.8);
      if (featuredOnly.length > 0) list = featuredOnly;
    }

    if (sortMode === 'price-asc') {
      list.sort((a, b) => (a.salePrice ?? a.price) - (b.salePrice ?? b.price));
    } else if (sortMode === 'price-desc') {
      list.sort((a, b) => (b.salePrice ?? b.price) - (a.salePrice ?? a.price));
    } else if (sortMode === 'rating-desc') {
      list.sort((a, b) => b.rating - a.rating);
    } else if (sortMode === 'best_selling') {
      list.sort((a, b) => b.reviewsCount - a.reviewsCount);
    }

    return list.slice(0, limit);
  }, [products, selectedCategoryId, sourceType, sortMode, limit]);

  const mobileColsClass = settings.products_mobile_cols === '1' ? 'grid-cols-1' : 'grid-cols-2';
  const desktopColsClass =
    settings.products_desktop_cols === '3' ? 'lg:grid-cols-3' : 'lg:grid-cols-4';

  return (
    <section id="catalogSection" className="space-y-3.5 sm:space-y-4">
      <div className="flex items-center justify-between gap-2.5">
        <div className="min-w-0">
          <h2 className="font-display font-extrabold t-sec-title truncate">{title}</h2>
          <p className="t-sec-sub mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
            {subtitle} · {filteredProducts.length} من {products.length} منتج
          </p>
        </div>

        {showSort && (
          <div className="flex items-center gap-1.5 shrink-0">
            <label
              htmlFor="sumuSortSelect"
              className="hidden sm:inline text-xs font-bold"
              style={{ color: 'var(--text-secondary)' }}
            >
              الترتيب:
            </label>
            <select
              id="sumuSortSelect"
              aria-label="ترتيب المنتجات"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="min-h-[34px] sm:min-h-[38px] px-2.5 sm:px-3 py-1 rounded-xl text-[11px] sm:text-xs font-bold border outline-none cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <option value="featured">المختارة</option>
              <option value="best_selling">الأكثر مبيعاً</option>
              <option value="price-asc">الأقل سعراً</option>
              <option value="price-desc">الأعلى سعراً</option>
              <option value="rating-desc">الأعلى تقييماً</option>
            </select>
          </div>
        )}
      </div>

      {showFilters && categories.length > 0 && (
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className={`min-h-[32px] sm:min-h-[38px] px-3 sm:px-3.5 py-1 rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer border ${
              selectedCategoryId === 'all' ? 'text-white border-transparent' : ''
            }`}
            style={
              selectedCategoryId === 'all'
                ? { backgroundColor: 'var(--brand-500)' }
                : {
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-secondary)',
                  }
            }
          >
            الكل
          </button>
          {categories.map((cat) => {
            const active = selectedCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`min-h-[32px] sm:min-h-[38px] px-3 sm:px-3.5 py-1 rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer border ${
                  active ? 'text-white border-transparent' : ''
                }`}
                style={
                  active
                    ? { backgroundColor: 'var(--brand-500)' }
                    : {
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-secondary)',
                      }
                }
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      )}

      {filteredProducts.length === 0 ? (
        <div
          className="sumu-card p-10 text-center text-sm"
          style={{ color: 'var(--text-muted)' }}
        >
          لا توجد منتجات مطابقة للتصفية الحالية.
        </div>
      ) : (
        <div className={`grid ${mobileColsClass} sm:grid-cols-2 ${desktopColsClass} gap-2.5 sm:gap-4`}>
          {filteredProducts.map((product) => (
            <SumuProductCard key={`grid-${product.id}`} product={product} />
          ))}
        </div>
      )}
    </section>
  );
};
