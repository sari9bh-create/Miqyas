import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useSumuStore } from '../../services/sallaBridge';

export const SearchModal: React.FC = () => {
  const { products, formatMoney, ui } = useSumuStore();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q)),
    );
  }, [products, query]);

  if (!ui.searchOpen) return null;

  return (
    <div className="fixed inset-0 z-[95] flex items-start justify-center pt-16 sm:pt-24 px-3.5">
      <div
        className="absolute inset-0 bg-black/65 backdrop-blur-sm"
        onClick={() => ui.setSearchOpen(false)}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="البحث في المتجر"
        className="relative w-full max-w-xl rounded-3xl border p-4 sm:p-5 shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
          color: 'var(--text-primary)',
        }}
      >
        <div className="flex items-center gap-2 pb-3 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          <Search className="w-4 h-4 opacity-60 shrink-0" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن منتج، عطر، ساعة، عباية..."
            className="flex-1 bg-transparent outline-none text-sm"
          />
          <button
            type="button"
            onClick={() => ui.setSearchOpen(false)}
            aria-label="إغلاق البحث"
            className="w-8 h-8 rounded-full flex items-center justify-center cursor-pointer"
            style={{ backgroundColor: 'var(--bg-muted)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-3 max-h-[60vh] overflow-y-auto space-y-2 no-scrollbar">
          {results.length === 0 ? (
            <div className="py-8 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
              لم يتم العثور على منتجات مطابقة لـ &quot;{query}&quot;
            </div>
          ) : (
            results.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  ui.setSearchOpen(false);
                  ui.setQuickViewProductId(p.id);
                }}
                className="w-full p-2.5 rounded-2xl flex items-center gap-3 text-right hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
              >
                <img
                  src={p.image}
                  alt={p.name}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-xs sm:text-sm truncate">{p.name}</h4>
                  <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {p.categoryName}
                  </span>
                </div>
                <span
                  className="font-display font-black text-xs sm:text-sm shrink-0 tabular-nums"
                  style={{ color: 'var(--brand-500)' }}
                >
                  {formatMoney(p.salePrice ?? p.price)}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
