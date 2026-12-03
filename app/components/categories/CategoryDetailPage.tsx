import React, { useMemo, useState } from 'react';
import { ArrowRight, LayoutGrid, SlidersHorizontal } from 'lucide-react';
import { useSumuStore } from '../../services/sallaBridge';
import { SumuProductCard } from '../common/SumuProductCard';
import type { SumuCategory } from '../../types/sumu';

interface CategoryDetailPageProps {
  categoryId: string;
}

type CategorySortMode = 'featured' | 'best_selling' | 'price-asc' | 'price-desc' | 'rating-desc';

function resolveCategoryPath(cat: SumuCategory): string {
  if (cat.url && cat.url.startsWith('/category/')) {
    return cat.url;
  }
  return `/category/${cat.id}`;
}

export const CategoryDetailPage: React.FC<CategoryDetailPageProps> = ({ categoryId }) => {
  const { categories, products, ui } = useSumuStore();
  const [sortMode, setSortMode] = useState<CategorySortMode>('featured');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const normalizedId = decodeURIComponent(categoryId || 'all').trim();
  const isAll = normalizedId === 'all' || normalizedId === '';

  const activeCategory = useMemo(
    () =>
      categories.find(
        (c) =>
          c.id === normalizedId ||
          c.url === `/category/${normalizedId}` ||
          c.name === normalizedId,
      ),
    [categories, normalizedId],
  );

  const filteredProducts = useMemo(() => {
    let list = [...products];
    if (!isAll) {
      const targetId = activeCategory?.id || normalizedId;
      list = list.filter(
        (p) =>
          p.categoryId === targetId ||
          p.categoryName === activeCategory?.name ||
          p.categoryId === normalizedId,
      );
    }

    if (onlyAvailable) {
      list = list.filter((p) => p.isAvailable);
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

    return list;
  }, [products, isAll, activeCategory, normalizedId, onlyAvailable, sortMode]);

  const pageTitle = activeCategory?.name || (isAll ? 'جميع المنتجات' : 'منتجات القسم');

  return (
    <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-6 sm:py-10 space-y-6">
      {/* Breadcrumb + Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="مسار التنقل" className="flex items-center gap-1.5 text-xs font-bold flex-wrap">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              ui.navigate('/');
            }}
            className="hover:underline"
            style={{ color: 'var(--text-muted)' }}
          >
            الرئيسية
          </a>
          <span style={{ color: 'var(--text-muted)' }}>/</span>
          <a
            href="/categories"
            onClick={(e) => {
              e.preventDefault();
              ui.navigate('/categories');
            }}
            className="hover:underline"
            style={{ color: 'var(--text-muted)' }}
          >
            الأقسام
          </a>
          <span style={{ color: 'var(--text-muted)' }}>/</span>
          <span style={{ color: 'var(--brand-500)' }}>{pageTitle}</span>
        </nav>

        <button
          type="button"
          onClick={() => ui.navigate('/categories')}
          className="min-h-[36px] px-3.5 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:opacity-85"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-strong)',
          }}
        >
          <ArrowRight className="w-3.5 h-3.5" />
          <span>جميع الأقسام</span>
        </button>
      </div>

      {/* Category Editorial Banner Header */}
      <div className="sumu-card p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          {activeCategory?.image ? (
            <img
              src={activeCategory.image}
              alt={pageTitle}
              referrerPolicy="no-referrer"
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover shrink-0 border"
              style={{ borderColor: 'var(--border-subtle)' }}
            />
          ) : (
            <div
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--brand-50)', color: 'var(--brand-600)' }}
            >
              <LayoutGrid className="w-7 h-7" />
            </div>
          )}

          <div className="min-w-0 space-y-1">
            <h1 className="font-display font-black t-sec-title truncate">{pageTitle}</h1>
            <p className="t-sec-sub" style={{ color: 'var(--text-muted)' }}>
              {filteredProducts.length} منتجات متاحة في هذا القسم
            </p>
            {activeCategory?.children && activeCategory.children.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {activeCategory.children.map((sub, i) => (
                  <span
                    key={`sub-${i}`}
                    className="text-[11px] font-bold px-2.5 py-0.5 rounded-lg"
                    style={{
                      backgroundColor: 'var(--bg-muted)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {sub.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sort & Availability Filter */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setOnlyAvailable((v) => !v)}
            className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              onlyAvailable ? 'text-white border-transparent' : ''
            }`}
            style={
              onlyAvailable
                ? { backgroundColor: 'var(--brand-500)' }
                : {
                    backgroundColor: 'var(--bg-muted)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-secondary)',
                  }
            }
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>المتوفر فقط</span>
          </button>

          <select
            aria-label="ترتيب منتجات القسم"
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as CategorySortMode)}
            className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold border outline-none cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-muted)',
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
      </div>

      {/* Category Switcher Tabs to jump between dedicated Category pages */}
      {categories.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <a
            href="/categories"
            onClick={(e) => {
              e.preventDefault();
              ui.navigate('/categories');
            }}
            className="min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-bold border whitespace-nowrap shrink-0 flex items-center gap-1.5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>كل الأقسام</span>
          </a>
          {categories.map((cat) => {
            const path = resolveCategoryPath(cat);
            const active = activeCategory?.id === cat.id;
            return (
              <a
                key={cat.id}
                href={path}
                onClick={(e) => {
                  e.preventDefault();
                  ui.navigate(path);
                }}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-bold border whitespace-nowrap shrink-0 flex items-center transition-colors ${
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
              </a>
            );
          })}
        </div>
      )}

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="sumu-card p-12 text-center space-y-3">
          <p className="font-display font-bold text-sm sm:text-base">
            لا توجد منتجات مطابقة في هذا القسم حالياً
          </p>
          <button
            type="button"
            onClick={() => ui.navigate('/categories')}
            className="min-h-[40px] px-5 py-2 rounded-xl text-xs font-bold text-white cursor-pointer"
            style={{ backgroundColor: 'var(--brand-500)' }}
          >
            تصفح الأقسام الأخرى
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {filteredProducts.map((product) => (
            <SumuProductCard key={`cat-${product.id}`} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};
