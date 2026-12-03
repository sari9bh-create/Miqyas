import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, LayoutGrid, Search } from 'lucide-react';
import { useSumuStore } from '../../services/sallaBridge';
import type { SumuCategory } from '../../types/sumu';

function resolveCategoryPath(cat: SumuCategory): string {
  if (cat.url && cat.url.startsWith('/category/')) {
    return cat.url;
  }
  return `/category/${cat.id}`;
}

export const CategoriesDirectoryPage: React.FC = () => {
  const { categories, products, ui } = useSumuStore();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.children || []).some((sub) => sub.name.toLowerCase().includes(q)),
    );
  }, [categories, query]);

  return (
    <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-6 sm:py-10 space-y-6">
      {/* Breadcrumb + Top Back Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="مسار التنقل" className="flex items-center gap-1.5 text-xs font-bold">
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
          <span style={{ color: 'var(--brand-500)' }}>الأقسام</span>
        </nav>

        <button
          type="button"
          onClick={() => ui.navigate('/')}
          className="min-h-[36px] px-3.5 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:opacity-85"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-strong)',
          }}
        >
          <ArrowRight className="w-3.5 h-3.5" />
          <span>العودة للرئيسية</span>
        </button>
      </div>

      {/* Dedicated Categories Page Header */}
      <div
        className="sumu-card p-5 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--brand-500)' }}>
            <LayoutGrid className="w-4 h-4" />
            <span>دليل أقسام المتجر</span>
          </div>
          <h1 className="font-display font-black t-sec-title">جميع الأقسام والتصنيفات</h1>
          <p className="t-sec-sub" style={{ color: 'var(--text-muted)' }}>
            استكشف أقسام متجرنا المتنوعة وانتقل مباشرة إلى صفحة كل قسم ({categories.length} أقسام)
          </p>
        </div>

        <div
          className="w-full md:w-72 flex items-center gap-2 px-3.5 py-2.5 rounded-2xl border"
          style={{
            backgroundColor: 'var(--bg-muted)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <Search className="w-4 h-4 shrink-0 opacity-60" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن قسم..."
            className="w-full bg-transparent outline-none text-xs sm:text-sm"
          />
        </div>
      </div>

      {/* Categories Cards Grid */}
      {filtered.length === 0 ? (
        <div className="sumu-card p-10 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
          لا توجد أقسام مطابقة لبحثك.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {filtered.map((cat) => {
            const targetPath = resolveCategoryPath(cat);
            const catCount = products.filter((p) => p.categoryId === cat.id).length;

            return (
              <article
                key={cat.id}
                className="sumu-card overflow-hidden flex flex-col justify-between group"
              >
                <a
                  href={targetPath}
                  onClick={(e) => {
                    e.preventDefault();
                    ui.navigate(targetPath);
                  }}
                  className="block flex-1"
                >
                  <div className="relative aspect-[16/10] sm:aspect-[4/3] overflow-hidden bg-slate-900">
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
                        className="w-full h-full flex items-center justify-center font-display font-black text-2xl"
                        style={{ backgroundColor: 'var(--bg-muted)' }}
                      >
                        {cat.name.slice(0, 2)}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                    <div className="absolute bottom-3 right-3.5 left-3.5 flex items-end justify-between gap-2 text-white">
                      <div className="min-w-0">
                        <h2 className="font-display font-black text-base sm:text-lg truncate">
                          {cat.name}
                        </h2>
                        <span className="text-[11px] text-white/80 block">
                          {catCount > 0 ? `${catCount} منتجات متوفرة` : 'تصفح المنتجات'}
                        </span>
                      </div>
                      <span className="w-8 h-8 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center shrink-0 group-hover:bg-white group-hover:text-slate-950 transition-colors">
                        <ArrowLeft className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </a>

                {cat.children && cat.children.length > 0 && (
                  <div
                    className="p-3 flex flex-wrap gap-1.5 border-t"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    {cat.children.map((sub, sIdx) => {
                      const subPath = resolveCategoryPath(sub);
                      return (
                        <a
                          key={`${cat.id}-sub-${sIdx}`}
                          href={subPath}
                          onClick={(e) => {
                            e.preventDefault();
                            ui.navigate(subPath);
                          }}
                          className="text-[11px] font-bold px-2.5 py-1 rounded-xl hover:opacity-80 transition-opacity"
                          style={{
                            backgroundColor: 'var(--bg-muted)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {sub.name}
                        </a>
                      );
                    })}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
