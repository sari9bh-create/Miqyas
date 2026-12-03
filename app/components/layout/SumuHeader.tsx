import React, { useEffect, useState } from 'react';
import {
  Search,
  User,
  Heart,
  ShoppingBag,
  Sun,
  Moon,
  ChevronDown,
  Menu,
  PlayCircle,
} from 'lucide-react';
import { useSumuStore, getWindowSalla } from '../../services/sallaBridge';

export const SumuHeader: React.FC = () => {
  const {
    storeName,
    storeLogo,
    settings,
    heroConfig,
    heroHeaderTone,
    menuItems,
    currencies,
    activeCurrency,
    setCurrency,
    formatMoney,
    isDarkMode,
    toggleDarkMode,
    cart,
    wishlist,
    ui,
  } = useSumuStore();

  const [isStickyVisible, setIsStickyVisible] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);

  const isHomeRoute = ui.currentPath === '/' || ui.currentPath === '';
  const heroOverlayActive = isHomeRoute && heroConfig.hero_enabled && (heroConfig.slides?.length || 0) > 0;

  // Transition smoothly into sticky solid bar when Hero ends / scrolls past
  useEffect(() => {
    if (!settings.header_is_sticky) {
      setIsStickyVisible(false);
      return;
    }

    const heroEl = heroOverlayActive ? document.getElementById('sumuHeroSection') : null;

    if (heroEl && typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(
        ([entry]) => {
          setIsStickyVisible(!entry.isIntersecting && window.scrollY > 40);
        },
        { threshold: 0.08, rootMargin: '-56px 0px 0px 0px' },
      );
      observer.observe(heroEl);
      return () => observer.disconnect();
    }

    const onScroll = () => {
      const threshold = heroOverlayActive ? 420 : 100;
      setIsStickyVisible(window.scrollY > threshold);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [settings.header_is_sticky, heroOverlayActive]);

  const handleNavClick = (e: React.MouseEvent, url: string) => {
    if (url.startsWith('/')) {
      e.preventDefault();
      ui.navigate(url);
    } else if (url.startsWith('#')) {
      e.preventDefault();
      document.querySelector(url)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleAccountClick = () => {
    const salla = getWindowSalla();
    if (salla?.event?.dispatch) {
      salla.event.dispatch('login::open');
    } else {
      ui.notify('تسجيل الدخول وحساب العميل يرتبط تلقائياً بنظام سلة');
    }
  };

  const logoHeight = Math.min(60, Math.max(28, settings.header_logo_size || 36));
  const isLightInkOnHero = heroOverlayActive && heroHeaderTone === 'light';
  const isDarkInkOnHero = heroOverlayActive && heroHeaderTone === 'dark';

  const getOverlayButtonClass = (onHero: boolean) => {
    if (!onHero) {
      return 'hover:bg-black/5 dark:hover:bg-white/10';
    }
    if (isDarkInkOnHero) {
      return 'text-slate-950 hover:bg-slate-950/10';
    }
    return 'text-white hover:bg-white/15';
  };

  const renderBrandLogo = (compact = false, onHero = false) => (
    <a
      href="/"
      onClick={(e) => handleNavClick(e, '/')}
      className="flex items-center gap-2 shrink-0 min-w-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-xl py-1"
    >
      {storeLogo ? (
        <img
          src={storeLogo}
          alt={storeName}
          referrerPolicy="no-referrer"
          style={{ height: `${compact ? Math.max(26, logoHeight - 6) : logoHeight}px` }}
          className="w-auto object-contain"
        />
      ) : (
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center font-display font-black text-sm shadow-sm shrink-0 transition-colors duration-300"
            style={{
              backgroundColor:
                onHero && isDarkInkOnHero
                  ? '#0f172a'
                  : 'var(--brand-500)',
              color: '#ffffff',
            }}
          >
            م
          </span>
          <span
            className={`font-display font-black text-base sm:text-lg tracking-wide whitespace-nowrap truncate max-w-[130px] sm:max-w-none transition-colors duration-300 ${
              onHero ? (isDarkInkOnHero ? 'text-slate-950' : 'text-white') : ''
            }`}
          >
            {storeName}
          </span>
        </div>
      )}
    </a>
  );

  const renderActionControls = (onHeroOverlay: boolean) => {
    const iconColorClass = getOverlayButtonClass(onHeroOverlay);
    const cartButtonClass = onHeroOverlay
      ? isDarkInkOnHero
        ? 'bg-slate-950/10 hover:bg-slate-950/18 text-slate-950 border-slate-950/20 backdrop-blur-md'
        : 'bg-white/15 hover:bg-white/25 text-white border-white/25 backdrop-blur-md'
      : 'border';

    return (
      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
        {settings.sumu_allow_theme_toggle && (
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label="تبديل الوضع الليلي والنهاري"
            className={`hidden sm:flex w-10 h-10 rounded-xl items-center justify-center transition-colors duration-300 cursor-pointer ${iconColorClass}`}
          >
            {isDarkMode ? (
              <Sun className={`w-4 h-4 ${onHeroOverlay && isDarkInkOnHero ? 'text-amber-600' : 'text-amber-300'}`} />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>
        )}

        {settings.header_show_currency && currencies.length > 0 && (
          <div className="relative hidden md:block">
            <button
              type="button"
              onClick={() => setCurrencyOpen((o) => !o)}
              aria-label="اختيار العملة"
              className={`h-10 px-2.5 rounded-xl flex items-center gap-1 text-xs font-display font-bold transition-colors duration-300 cursor-pointer whitespace-nowrap ${iconColorClass}`}
            >
              <span>{activeCurrency.countryFlag}</span>
              <span>{activeCurrency.code}</span>
              <ChevronDown className="w-3 h-3 opacity-75" />
            </button>

            {currencyOpen && (
              <div
                className="absolute left-0 top-[calc(100%+8px)] min-w-[195px] rounded-2xl border p-1.5 shadow-2xl z-[75]"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-primary)',
                }}
              >
                {currencies.map((cur) => {
                  const active = cur.code === activeCurrency.code;
                  return (
                    <button
                      key={cur.code}
                      type="button"
                      onClick={() => {
                        setCurrency(cur.code);
                        setCurrencyOpen(false);
                      }}
                      className={`w-full px-2.5 py-2 rounded-xl flex items-center justify-between text-xs font-bold transition-colors cursor-pointer ${
                        active ? 'text-white' : 'hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                      style={active ? { backgroundColor: 'var(--brand-500)' } : undefined}
                    >
                      <span className="flex items-center gap-2">
                        <span>{cur.countryFlag}</span>
                        <span>{cur.name}</span>
                      </span>
                      <span className="font-display">{cur.code}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {settings.header_show_search && (
          <button
            type="button"
            onClick={() => ui.setSearchOpen(true)}
            aria-label="البحث"
            className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center transition-colors duration-300 cursor-pointer ${iconColorClass}`}
          >
            <Search className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
          </button>
        )}

        {settings.header_show_account && (
          <button
            type="button"
            onClick={handleAccountClick}
            aria-label="حساب العميل"
            className={`hidden sm:flex w-10 h-10 rounded-xl items-center justify-center transition-colors duration-300 cursor-pointer ${iconColorClass}`}
          >
            <User className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
          </button>
        )}

        {settings.header_show_wishlist && (
          <button
            type="button"
            onClick={() => ui.setWishlistOpen(true)}
            aria-label="المفضلة"
            className={`relative w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center transition-colors duration-300 cursor-pointer ${iconColorClass}`}
          >
            <Heart className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
            {wishlist.ids.length > 0 && (
              <span className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 min-w-[15px] h-[15px] sm:min-w-[16px] sm:h-[16px] px-1 rounded-full bg-rose-500 text-white text-[9px] sm:text-[10px] font-bold flex items-center justify-center tabular-nums">
                {wishlist.ids.length}
              </span>
            )}
          </button>
        )}

        {settings.header_show_cart && (
          <button
            type="button"
            onClick={() => ui.setCartOpen(true)}
            aria-label="سلة المشتريات"
            className={`relative flex items-center gap-2 h-8 px-2.5 sm:h-10 sm:px-3 rounded-xl border transition-colors duration-300 cursor-pointer ${cartButtonClass}`}
            style={
              !onHeroOverlay
                ? { backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-subtle)' }
                : undefined
            }
          >
            <div className="relative">
              <ShoppingBag className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
              <span
                className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] sm:min-w-[17px] sm:h-[17px] px-1 rounded-full text-[9px] sm:text-[10px] font-bold text-white flex items-center justify-center tabular-nums shadow-xs"
                style={{ backgroundColor: 'var(--brand-500)' }}
              >
                {cart.count}
              </span>
            </div>
            {settings.header_show_cart_total && (
              <span className="hidden md:inline font-display font-bold text-xs tabular-nums whitespace-nowrap">
                {formatMoney(cart.total)}
              </span>
            )}
          </button>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Primary Store Header:
          Overlaid seamlessly directly on top of the Hero media background when on Home with Hero active,
          adapting ink colors automatically based on live Hero image/video luminance. */}
      <header
        className={`w-full z-40 transition-colors duration-300 ${
          heroOverlayActive
            ? `absolute top-0 inset-x-0 bg-transparent ${
                isDarkInkOnHero ? 'text-slate-950' : 'text-white'
              }`
            : 'relative border-b'
        }`}
        style={
          !heroOverlayActive
            ? {
                backgroundColor: settings.header_bg_color || 'var(--bg-surface)',
                color: settings.header_text_color || 'var(--text-primary)',
                borderColor: 'var(--border-subtle)',
              }
            : undefined
        }
      >
        <div
          className={`max-w-7xl mx-auto px-3 sm:px-6 ${
            heroOverlayActive ? 'h-11 sm:h-[72px]' : 'h-14 sm:h-[72px]'
          } flex items-center justify-between gap-2 sm:gap-6`}
        >
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => ui.setMenuOpen(true)}
              aria-label="فتح القائمة الرئيسية"
              className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center transition-colors duration-300 cursor-pointer shrink-0 ${getOverlayButtonClass(
                heroOverlayActive,
              )}`}
            >
              <Menu className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            {renderBrandLogo(heroOverlayActive, heroOverlayActive)}
          </div>

          <nav className="hidden lg:flex items-center gap-7 text-sm font-bold">
            {menuItems.map((item) => {
              const isVideos = item.url === '/videos';
              const isActive =
                ui.currentPath === item.url ||
                (item.url === '/categories' && ui.currentPath.startsWith('/category/'));
              return (
                <a
                  key={item.id}
                  href={item.url}
                  onClick={(e) => handleNavClick(e, item.url)}
                  className={`whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 py-1.5 transition-opacity ${
                    isActive ? 'opacity-100 underline underline-offset-8' : 'opacity-90 hover:opacity-100'
                  }`}
                >
                  {isVideos && (
                    <PlayCircle
                      className={`w-4 h-4 ${
                        heroOverlayActive
                          ? isLightInkOnHero
                            ? 'text-amber-300'
                            : 'text-emerald-700'
                          : ''
                      }`}
                    />
                  )}
                  <span>{item.title}</span>
                </a>
              );
            })}
          </nav>

          {renderActionControls(heroOverlayActive)}
        </div>
      </header>

      {/* Scroll-Triggered Sticky Compact Header when Hero has scrolled away */}
      {settings.header_is_sticky && (
        <div
          aria-hidden={!isStickyVisible}
          className={`fixed top-0 left-0 right-0 z-[60] backdrop-blur-md border-b transition-all duration-300 ${
            isStickyVisible
              ? 'translate-y-0 opacity-100 pointer-events-auto'
              : '-translate-y-full opacity-0 pointer-events-none'
          }`}
          style={{
            backgroundColor: 'var(--glass-bg)',
            borderColor: 'var(--border-strong)',
            color: 'var(--text-primary)',
          }}
        >
          <div className="max-w-7xl mx-auto px-3.5 sm:px-6 h-14 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={() => ui.setMenuOpen(true)}
                aria-label="القائمة الرئيسية"
                className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>
              {renderBrandLogo(true, false)}
            </div>

            <nav
              className="hidden lg:flex items-center gap-6 text-xs sm:text-sm font-bold"
              style={{ color: 'var(--text-secondary)' }}
            >
              {menuItems.slice(0, 5).map((item) => (
                <a
                  key={`sticky-${item.id}`}
                  href={item.url}
                  onClick={(e) => handleNavClick(e, item.url)}
                  className="whitespace-nowrap shrink-0 hover:opacity-75 transition-opacity inline-flex items-center gap-1.5"
                >
                  {item.url === '/videos' && (
                    <PlayCircle className="w-3.5 h-3.5" style={{ color: 'var(--brand-500)' }} />
                  )}
                  <span>{item.title}</span>
                </a>
              ))}
            </nav>

            {renderActionControls(false)}
          </div>
        </div>
      )}
    </>
  );
};
