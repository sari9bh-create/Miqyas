import React from 'react';
import { LayoutGrid, ArrowLeft } from 'lucide-react';
import { useSumuStore } from '../../services/sallaBridge';

interface FeaturedCategoriesProps {
  title?: string;
  subtitle?: string;
  selectedCategoryId: string;
  onSelectCategory: (catId: string) => void;
}

export const FeaturedCategories: React.FC<FeaturedCategoriesProps> = ({
  title = 'أقسام المتجر',
  subtitle = 'استكشف التشكيلة حسب الفئة',
  selectedCategoryId,
  onSelectCategory,
}) => {
  const { categories, products, ui } = useSumuStore();
  if (categories.length === 0) return null;

  const handleSelect = (catId: string) => {
    onSelectCategory(catId);
    if (catId === 'all') {
      ui.navigate('/categories');
      return;
    }
    const target = categories.find((c) => c.id === catId);
    if (target?.url && target.url.startsWith('/category/')) {
      ui.navigate(target.url);
    } else {
      ui.navigate(`/category/${catId}`);
    }
  };

  return (
    <section id="categoryStripSection" className="space-y-3.5 sm:space-y-4">
      <div className="flex items-center justify-between gap-2.5">
        <div className="min-w-0">
          <h2 className="font-display font-extrabold t-sec-title truncate">{title}</h2>
          <p className="t-sec-sub mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
            {subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleSelect('all')}
          className="min-h-[34px] sm:min-h-[38px] px-2.5 sm:px-3 py-1 rounded-xl text-[11px] sm:text-xs font-bold flex items-center gap-1 cursor-pointer hover:opacity-80 whitespace-nowrap shrink-0 border"
          style={{
            color: 'var(--brand-500)',
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <span>الكل</span>
          <LayoutGrid className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Responsive Visual Category Tiles (2 cols mobile, 4 cols desktop) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4">
        {categories.map((cat) => {
          const isSelected = selectedCategoryId === cat.id;
          const catCount = products.filter((p) => p.categoryId === cat.id).length;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleSelect(cat.id)}
              className={`group relative rounded-[18px] sm:rounded-[22px] overflow-hidden aspect-[4/3] sm:aspect-[16/11] text-right shadow-sm border transition-all cursor-pointer ${
                isSelected ? 'ring-2 ring-emerald-500' : 'hover:-translate-y-0.5'
              }`}
              style={{
                borderColor: isSelected ? 'var(--brand-500)' : 'var(--border-subtle)',
                backgroundColor: 'var(--bg-surface)',
              }}
            >
              {cat.image ? (
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center font-display font-black text-xl"
                  style={{ backgroundColor: 'var(--bg-muted)' }}
                >
                  {cat.name.slice(0, 2)}
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

              <div className="absolute bottom-2.5 right-2.5 left-2.5 sm:bottom-3 sm:right-3 sm:left-3 flex items-end justify-between gap-1.5 text-white">
                <div className="min-w-0">
                  <span className="font-display font-extrabold text-xs sm:text-base block truncate">
                    {cat.name}
                  </span>
                  {catCount > 0 && (
                    <span className="text-[10px] sm:text-[11px] text-white/80 block truncate">
                      {catCount} منتجات
                    </span>
                  )}
                </div>
                <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center shrink-0 group-hover:bg-white group-hover:text-slate-950 transition-colors">
                  <ArrowLeft className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
