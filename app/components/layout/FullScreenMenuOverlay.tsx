import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  Moon,
  PlayCircle,
  Search,
  ShoppingBag,
  Sparkles,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useSumuStore, getWindowSalla } from '../../services/sallaBridge';

interface FullScreenMenuOverlayProps {
  onSelectCategory?: (categoryId: string) => void;
}

export const FullScreenMenuOverlay: React.FC<FullScreenMenuOverlayProps> = ({
  onSelectCategory,
}) => {
  const {
    storeName,
    storeLogo,
    menuItems,
    categories,
    products,
    videos,
    currencies,
    activeCurrency,
    setCurrency,
    isDarkMode,
    toggleDarkMode,
    settings,
    formatMoney,
    ui,
  } = useSumuStore();

  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!ui.menuOpen) {
      setQuery('');
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') ui.setMenuOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [ui.menuOpen, ui]);

  const trimmedQuery = query.trim().toLowerCase();

  const filteredCategories = useMemo(() => {
    if (!trimmedQuery) return categories;
    return categories.filter((c) => c.name.toLowerCase().includes(trimmedQuery));
  }, [categories, trimmedQuery]);

  const matchingProducts = useMemo(() => {
    if (!trimmedQuery) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(trimmedQuery) ||
          p.categoryName.toLowerCase().includes(trimmedQuery),
      )
      .slice(0, 4);
  }, [products, trimmedQuery]);

  if (!ui.menuOpen) return null;

  const activeVideosCount = videos.filter((v) => v.is_active).length;

  const navigateAndClose = (url: string) => {
    ui.setMenuOpen(false);
    if (url.startsWith('/')) {
      ui.navigate(url);
    } else if (url.startsWith('#')) {
      document.querySelector(url)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.location.href = url;
    }
  };

  const handleCategorySelect = (catId: string, catUrl: string) => {
    ui.setMenuOpen(false);
    if (onSelectCategory) {
      onSelectCategory(catId);
    }
    if (catId === 'all') {
      ui.navigate('/categories');
      return;
    }
    if (catUrl && catUrl.startsWith('/category')) {
      ui.navigate(catUrl);
      return;
    }
    if (catUrl && catUrl.startsWith('http')) {
      window.location.href = catUrl;
      return;
    }
    ui.navigate(`/category/${catId}`);
  };

  const handleAccount = () => {
    ui.setMenuOpen(false);
    const salla = getWindowSalla();
    if (salla?.event?.dispatch) {
      salla.event.dispatch('login::open');
    } else {
      ui.notify('بوابة حساب العميل والطلبات متكاملة مع نظام سلة');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="القائمة الرئيسية والتصنيفات"
      className="fixed inset-0 z-[92] flex flex-col overflow-hidden sumu-overlay-enter"
      style={{
        backgroundColor: 'var(--bg-canvas)',
        color: 'var(--text-primary)',
      }}
    >
      {/* Top Bar inside Full-Screen Menu */}
      <div
        className="w-full border-b px-4 sm:px-8 py-3.5 shrink-0"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateAndClose('/');
            }}
            className="flex items-center gap-2.5 shrink-0"
          >
            {storeLogo ? (
              <img
                src={storeLogo}
                alt={storeName}
                referrerPolicy="no-referrer"
                className="h-8 w-auto object-contain"
              />
            ) : (
              <div className="flex items-center gap-2">
                <span
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-display font-black text-sm shadow-sm"
                  style={{ backgroundColor: 'var(--brand-500)' }}
                >
                  م
                </span>
                <span className="font-display font-black text-lg whitespace-nowrap">{storeName}</span>
              </div>
            )}
          </a>

          {/* Desktop inline search inside menu */}
          <div className="hidden md:flex flex-1 max-w-md mx-6">
            <div
              className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border"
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
                placeholder="ابحث في الأقسام والمنتجات..."
                className="w-full bg-transparent outline-none text-sm"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="مسح البحث"
                  className="text-xs opacity-60 hover:opacity-100 cursor-pointer"
                >
                  مسح
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {settings.sumu_allow_theme_toggle && (
              <button
                type="button"
                onClick={toggleDarkMode}
                aria-label="تبديل المظهر"
                className="w-11 h-11 rounded-2xl border flex items-center justify-center cursor-pointer transition-colors"
                style={{
                  backgroundColor: 'var(--bg-muted)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              </button>
            )}

            <button
              type="button"
              onClick={() => ui.setMenuOpen(false)}
              aria-label="إغلاق القائمة"
              className="w-11 h-11 rounded-2xl border flex items-center justify-center cursor-pointer transition-transform active:scale-95"
              style={{
                backgroundColor: 'var(--bg-muted)',
                borderColor: 'var(--border-strong)',
              }}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mobile inline search bar */}
        <div className="md:hidden mt-3">
          <div
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border"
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
              placeholder="ابحث عن منتج أو تصنيف..."
              className="w-full bg-transparent outline-none text-sm"
            />
          </div>
        </div>
      </div>

      {/* Main Overlay Content */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 sm:py-8">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Live Search Matches (when typing inside menu) */}
          {trimmedQuery && matchingProducts.length > 0 && (
            <section className="space-y-3">
              <h3 className="font-display font-extrabold text-sm" style={{ color: 'var(--text-muted)' }}>
                نتائج سريعة في المنتجات
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {matchingProducts.map((prod) => (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => {
                      ui.setMenuOpen(false);
                      ui.setQuickViewProductId(prod.id);
                    }}
                    className="sumu-card p-3 flex items-center gap-3 text-right hover:-translate-y-0.5 transition-transform cursor-pointer"
                  >
                    <img
                      src={prod.image}
                      alt={prod.name}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-xs sm:text-sm truncate">{prod.name}</div>
                      <div
                        className="font-display font-black text-xs mt-1 tabular-nums"
                        style={{ color: 'var(--brand-500)' }}
                      >
                        {formatMoney(prod.salePrice ?? prod.price)}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Desktop 12-col / Mobile stacked Mega Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8">
            {/* Primary Navigation & Highlight Column */}
            <div className="lg:col-span-4 space-y-6">
              <div>
                <h3
                  className="text-xs font-bold mb-3"
                  style={{ color: 'var(--text-muted)' }}
                >
                  تصفح المتجر
                </h3>
                <nav className="space-y-1.5">
                  {menuItems.map((item) => {
                    const isActive = ui.currentPath === item.url;
                    return (
                      <div key={item.id} className="space-y-1">
                        <a
                          href={item.url}
                          onClick={(e) => {
                            e.preventDefault();
                            navigateAndClose(item.url);
                          }}
                          className={`min-h-[46px] px-4 py-2.5 rounded-2xl flex items-center justify-between font-display font-extrabold text-base transition-colors border ${
                            isActive ? 'text-white border-transparent' : 'hover:opacity-90'
                          }`}
                          style={
                            isActive
                              ? { backgroundColor: 'var(--brand-500)' }
                              : {
                                  backgroundColor: 'var(--bg-surface)',
                                  borderColor: 'var(--border-subtle)',
                                }
                          }
                        >
                          <span className="flex items-center gap-2.5">
                            {item.url === '/videos' && (
                              <PlayCircle
                                className="w-4 h-4"
                                style={{ color: isActive ? '#ffffff' : 'var(--brand-500)' }}
                              />
                            )}
                            <span>{item.title}</span>
                          </span>
                          <ChevronLeft className="w-4 h-4 opacity-60" />
                        </a>

                        {item.children && item.children.length > 0 && (
                          <div className="pr-4 flex flex-wrap gap-2 pt-1">
                            {item.children.map((sub) => (
                              <a
                                key={sub.id}
                                href={sub.url}
                                onClick={(e) => {
                                  e.preventDefault();
                                  navigateAndClose(sub.url);
                                }}
                                className="text-xs font-bold px-3 py-1.5 rounded-xl border hover:opacity-80"
                                style={{
                                  backgroundColor: 'var(--bg-muted)',
                                  borderColor: 'var(--border-subtle)',
                                  color: 'var(--text-secondary)',
                                }}
                              >
                                {sub.title}
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </nav>
              </div>

              {/* Video Commerce Featured Entry */}
              {activeVideosCount > 0 && (
                <button
                  type="button"
                  onClick={() => navigateAndClose('/videos')}
                  className="w-full p-4 rounded-3xl text-right text-white shadow-lg flex items-center justify-between gap-3 cursor-pointer hover:opacity-95 transition-opacity"
                  style={{ background: 'var(--bg-flash)' }}
                >
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>تجربة تسوق مباشرة</span>
                    </div>
                    <div className="font-display font-black text-base">
                      شاهد فيديوهات المنتجات ({activeVideosCount})
                    </div>
                    <p className="text-xs text-slate-300">
                      استعرض المنتجات بالفيديو وأضفها للسلة فوراً
                    </p>
                  </div>
                  <span className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                    <PlayCircle className="w-5 h-5 text-amber-300" />
                  </span>
                </button>
              )}

              {/* Account & Currency Controls (cleanly housed inside Mega Menu for uncluttered mobile header) */}
              <div
                className="sumu-card p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handleAccount}
                    className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold cursor-pointer hover:opacity-85"
                    style={{
                      backgroundColor: 'var(--bg-muted)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <User className="w-4 h-4" style={{ color: 'var(--brand-500)' }} />
                    <span>حسابي والطلبات</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateAndClose('/cart')}
                    className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold cursor-pointer hover:opacity-85"
                    style={{
                      backgroundColor: 'var(--bg-muted)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <ShoppingBag className="w-4 h-4" style={{ color: 'var(--brand-500)' }} />
                    <span>صفحة السلة</span>
                  </button>
                </div>

                {settings.header_show_currency && currencies.length > 0 && (
                  <div className="pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                    <span className="text-xs font-bold block mb-2" style={{ color: 'var(--text-muted)' }}>
                      العملة المعروضة
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-1.5">
                      {currencies.map((cur) => {
                        const active = cur.code === activeCurrency.code;
                        return (
                          <button
                            key={cur.code}
                            type="button"
                            onClick={() => setCurrency(cur.code)}
                            className={`min-h-[38px] px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center justify-between border cursor-pointer ${
                              active ? 'text-white border-transparent' : ''
                            }`}
                            style={
                              active
                                ? { backgroundColor: 'var(--brand-500)' }
                                : {
                                    backgroundColor: 'var(--bg-muted)',
                                    borderColor: 'var(--border-subtle)',
                                  }
                            }
                          >
                            <span>{cur.countryFlag} {cur.code}</span>
                            <span className="opacity-75 text-[11px]">{cur.symbol}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Visual Categories Mega Grid */}
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display font-black t-sec-title">أقسام وتصنيفات المتجر</h2>
                  <p className="t-sec-sub" style={{ color: 'var(--text-muted)' }}>
                    اختر القسم للانتقال المباشر إلى منتجاته
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCategorySelect('all', '/categories')}
                  className="text-xs font-bold flex items-center gap-1 cursor-pointer hover:opacity-80 whitespace-nowrap"
                  style={{ color: 'var(--brand-500)' }}
                >
                  <span>عرض جميع الأقسام</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
              </div>

              {filteredCategories.length === 0 ? (
                <div className="sumu-card p-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                  لا توجد تصنيفات مطابقة لـ &quot;{query}&quot;
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                  {filteredCategories.map((cat) => {
                    const catCount = products.filter((p) => p.categoryId === cat.id).length;
                    return (
                      <div
                        key={cat.id}
                        className="sumu-card overflow-hidden flex flex-col group"
                      >
                        <button
                          type="button"
                          onClick={() => handleCategorySelect(cat.id, cat.url)}
                          className="text-right flex-1 flex flex-col cursor-pointer"
                        >
                          <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
                            {cat.image ? (
                              <img
                                src={cat.image}
                                alt={cat.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center font-display font-black text-lg">
                                {cat.name.slice(0, 2)}
                              </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                            <div className="absolute bottom-2.5 right-3 left-3 text-white">
                              <div className="font-display font-extrabold text-sm sm:text-base leading-snug">
                                {cat.name}
                              </div>
                              <div className="text-[11px] text-white/80 mt-0.5">
                                {catCount > 0 ? `${catCount} منتج متاح` : 'تصفح التشكيلة'}
                              </div>
                            </div>
                          </div>
                        </button>

                        {cat.children && cat.children.length > 0 && (
                          <div className="p-2.5 flex flex-wrap gap-1.5 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                            {cat.children.map((sub) => (
                              <button
                                key={sub.id}
                                type="button"
                                onClick={() => handleCategorySelect(sub.id, sub.url)}
                                className="text-[11px] font-bold px-2.5 py-1 rounded-lg hover:opacity-80 cursor-pointer"
                                style={{
                                  backgroundColor: 'var(--bg-muted)',
                                  color: 'var(--text-secondary)',
                                }}
                              >
                                {sub.name}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
