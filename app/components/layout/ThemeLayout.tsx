import React, { useEffect, useState } from 'react';
import { ArrowUp, Check } from 'lucide-react';
import { useSumuStore } from '../../services/sallaBridge';
import { AnnouncementBar } from './AnnouncementBar';
import { SumuHeader } from './SumuHeader';
import { SumuFooter } from './SumuFooter';
import { FullScreenMenuOverlay } from './FullScreenMenuOverlay';
import { CartDrawer } from '../common/CartDrawer';
import { WishlistDrawer } from '../common/WishlistDrawer';
import { QuickViewModal } from '../common/QuickViewModal';
import { SearchModal } from '../common/SearchModal';

export const ThemeLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { palette, isDarkMode, settings, ui } = useSumuStore();
  const isVideosFullPage = ui.currentPath === '/videos';
  const [showTopBtn, setShowTopBtn] = useState(false);

  useEffect(() => {
    const activeTheme = isDarkMode ? 'luxury' : palette;
    document.body.setAttribute('data-theme', activeTheme);
    document.documentElement.classList.toggle('dark', isDarkMode || palette === 'luxury');
    document.documentElement.dir = 'rtl';
    document.documentElement.lang = 'ar';

    const radiusMap = {
      rounded: ['24px', '14px'],
      balanced: ['14px', '10px'],
      sharp: ['6px', '4px'],
    } as const;
    const [rOuter, rInner] = radiusMap[settings.sumu_border_radius || 'rounded'];
    document.documentElement.style.setProperty('--sumu-radius', rOuter);
    document.documentElement.style.setProperty('--sumu-radius-sm', rInner);
  }, [palette, isDarkMode, settings.sumu_border_radius]);

  useEffect(() => {
    if (isVideosFullPage || settings.show_back_to_top === false) {
      setShowTopBtn(false);
      return;
    }
    const onScroll = () => setShowTopBtn(window.scrollY > 560);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isVideosFullPage, settings.show_back_to_top]);

  return (
    <div className="min-h-screen flex flex-col">
      {ui.toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-[120] bg-slate-950/95 text-white px-4 py-2 rounded-full shadow-2xl flex items-center gap-2 text-xs font-bold border border-white/15 max-w-[92vw]"
        >
          <span className="w-4 h-4 rounded-full bg-emerald-500/25 text-emerald-400 flex items-center justify-center shrink-0">
            <Check className="w-3 h-3" />
          </span>
          <span className="truncate">{ui.toastMessage}</span>
        </div>
      )}

      {!isVideosFullPage && <AnnouncementBar />}

      {/* Relative stage allows SumuHeader to overlay directly atop SmartHeroMedia on Home without overlapping AnnouncementBar */}
      <div className="relative flex-1">
        {!isVideosFullPage && <SumuHeader />}
        <main>{children}</main>
      </div>

      {!isVideosFullPage && <SumuFooter />}

      {!isVideosFullPage && showTopBtn && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="العودة للأعلى"
          className="fixed bottom-5 left-4 sm:left-6 z-[55] w-11 h-11 rounded-full shadow-xl border backdrop-blur-md flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer"
          style={{
            backgroundColor: 'var(--glass-bg)',
            borderColor: 'var(--border-strong)',
            color: 'var(--text-primary)',
          }}
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}

      <FullScreenMenuOverlay />
      <CartDrawer />
      <WishlistDrawer />
      <QuickViewModal />
      <SearchModal />
    </div>
  );
};
