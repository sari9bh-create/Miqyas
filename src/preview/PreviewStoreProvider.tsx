import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { SumuRuntimeProvider } from '../../app/services/sallaBridge';
import type {
  SumuCampaignBannerConfig,
  SumuCartItem,
  SumuHeaderTone,
  SumuHeroComponentData,
  SumuPalette,
  SumuStoreContextValue,
  SumuThemeSettings,
  SumuVideoItem,
} from '../../app/types/sumu';
import {
  PREVIEW_CAMPAIGN_BANNERS,
  PREVIEW_CATEGORIES,
  PREVIEW_CURRENCIES,
  PREVIEW_HERO_CONFIG,
  PREVIEW_IMAGES,
  PREVIEW_MENU,
  PREVIEW_PRODUCTS,
  PREVIEW_REVIEWS,
  PREVIEW_SETTINGS,
  PREVIEW_VIDEOS,
} from './previewSeed';
import { createAmbientVideoBlobUrl } from './videoGenerator';

export const PreviewStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [palette, setPalette] = useState<SumuPalette>('classic');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [settings, setSettings] = useState<SumuThemeSettings>(PREVIEW_SETTINGS);
  const [heroConfig, setHeroConfig] = useState<SumuHeroComponentData>(PREVIEW_HERO_CONFIG);
  const [campaignBanners, setCampaignBanners] = useState<SumuCampaignBannerConfig[]>(
    PREVIEW_CAMPAIGN_BANNERS,
  );
  const [heroHeaderTone, setHeroHeaderTone] = useState<SumuHeaderTone>('light');
  const [videos, setVideos] = useState<SumuVideoItem[]>(PREVIEW_VIDEOS);

  const [currencyCode, setCurrencyCode] = useState('SAR');
  const [cartItems, setCartItems] = useState<SumuCartItem[]>([
    {
      itemId: 'item-201-obsidian',
      productId: 201,
      name: PREVIEW_PRODUCTS[0].name,
      image: PREVIEW_PRODUCTS[0].image,
      url: PREVIEW_PRODUCTS[0].url,
      variantSummary: 'اللون: أسود مطفي',
      selectedOptions: { اللون: 'أسود مطفي' },
      unitPrice: PREVIEW_PRODUCTS[0].salePrice ?? PREVIEW_PRODUCTS[0].price,
      regularUnitPrice: PREVIEW_PRODUCTS[0].regularPrice,
      quantity: 1,
      isAvailable: true,
    },
  ]);
  const [couponCode, setCouponCode] = useState<string | undefined>(undefined);
  const [wishlistIds, setWishlistIds] = useState<number[]>([202]);

  const [currentPath, setCurrentPath] = useState<string>(() => {
    if (typeof window === 'undefined') return '/';
    return `${window.location.pathname}${window.location.search}` || '/';
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickViewProductId, setQuickViewProductId] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Synthesize smooth HD motion loops in parallel for hero, mid & final campaign banners, and shoppable videos
  useEffect(() => {
    let active = true;
    const createdUrls: string[] = [];

    (async () => {
      const [heroVidUrl, ceramicsVidUrl] = await Promise.all([
        createAmbientVideoBlobUrl(PREVIEW_IMAGES.heroLounge),
        createAmbientVideoBlobUrl(PREVIEW_IMAGES.daylightCeramics),
      ]);

      if (!active) {
        if (heroVidUrl) URL.revokeObjectURL(heroVidUrl);
        if (ceramicsVidUrl) URL.revokeObjectURL(ceramicsVidUrl);
        return;
      }

      if (heroVidUrl) createdUrls.push(heroVidUrl);
      if (ceramicsVidUrl) createdUrls.push(ceramicsVidUrl);

      if (heroVidUrl || ceramicsVidUrl) {
        setHeroConfig((prev) => ({
          ...prev,
          slides: prev.slides.map((s, idx) => {
            const url = idx === 0 ? heroVidUrl : ceramicsVidUrl || heroVidUrl;
            return url ? { ...s, video_desktop_url: url, video_mobile_url: url } : s;
          }),
        }));

        setCampaignBanners((prev) =>
          prev.map((b, idx) => {
            if (b.media_type !== 'video') return b;
            const url = idx === 0 ? heroVidUrl : ceramicsVidUrl || heroVidUrl;
            return url ? { ...b, desktop_video_url: url, mobile_video_url: url } : b;
          }),
        );
      }

      const videoBlobs = await Promise.all(
        PREVIEW_VIDEOS.map((v) => createAmbientVideoBlobUrl(v.poster)),
      );
      if (!active) {
        videoBlobs.forEach((u) => u && URL.revokeObjectURL(u));
        return;
      }
      setVideos((prev) =>
        prev.map((v, idx) => {
          const url = videoBlobs[idx];
          if (url) createdUrls.push(url);
          return url ? { ...v, video_url: url } : v;
        }),
      );
    })();

    return () => {
      active = false;
      createdUrls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPopState = () => {
      setCurrentPath(`${window.location.pathname}${window.location.search}` || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const notify = useCallback((msg: string) => setToastMessage(msg), []);

  const navigate = useCallback(
    (path: string) => {
      if (path === '/products') {
        if (currentPath !== '/' && currentPath !== '') {
          window.history.pushState({}, '', '/');
          setCurrentPath('/');
          window.setTimeout(() => {
            document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
          }, 90);
        } else {
          document.getElementById('catalogSection')?.scrollIntoView({ behavior: 'smooth' });
        }
        return;
      }
      if (path === '/offers') {
        if (currentPath !== '/' && currentPath !== '') {
          window.history.pushState({}, '', '/');
          setCurrentPath('/');
          window.setTimeout(() => {
            document.getElementById('flashDealsSection')?.scrollIntoView({ behavior: 'smooth' });
          }, 90);
        } else {
          document.getElementById('flashDealsSection')?.scrollIntoView({ behavior: 'smooth' });
        }
        return;
      }

      window.history.pushState({}, '', path);
      setCurrentPath(path);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [currentPath],
  );

  const activeCurrency = useMemo(
    () => PREVIEW_CURRENCIES.find((c) => c.code === currencyCode) || PREVIEW_CURRENCIES[0],
    [currencyCode],
  );

  const formatMoney = useCallback(
    (amountInSar: number) => {
      const converted = amountInSar * activeCurrency.rate;
      const formattedNum =
        activeCurrency.decimals === 0
          ? Math.round(converted).toLocaleString('en-US')
          : converted.toFixed(activeCurrency.decimals);
      return `${formattedNum} ${activeCurrency.symbol}`;
    },
    [activeCurrency],
  );

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cartItems],
  );
  const discount =
    couponCode === 'MEQYAS15' || couponCode === 'SARI15' || couponCode === 'SUMU15'
      ? subtotal * 0.15
      : 0;
  const total = Math.max(0, subtotal - discount);

  const value: SumuStoreContextValue = {
    isSallaConnected: false,
    storeName: 'متجر مقياس',
    storeTagline: 'متجر متكامل مبني على بنية Salla Twilight React بتجربة شراء فاخرة وسريعة.',
    storeUrl: '/',
    supportEmail: 'care@meqyas-store.sa',
    crNumber: '1010847291',
    vatNumber: '310482910300003',
    isRTL: true,
    locale: 'ar',
    palette,
    setPalette,
    isDarkMode,
    toggleDarkMode: () => setIsDarkMode((d) => !d),
    settings,
    updateSettings: (patch) => setSettings((prev) => ({ ...prev, ...patch })),
    heroConfig,
    updateHeroConfig: (patch) => setHeroConfig((prev) => ({ ...prev, ...patch })),
    campaignBanners,
    heroHeaderTone,
    setHeroHeaderTone,
    menuItems: PREVIEW_MENU,
    categories: PREVIEW_CATEGORIES,
    products: PREVIEW_PRODUCTS,
    videos,
    reviews: PREVIEW_REVIEWS,
    currencies: PREVIEW_CURRENCIES,
    activeCurrency,
    setCurrency: (code) => {
      setCurrencyCode(code);
      notify(`تم تغيير العملة إلى ${code}`);
    },
    formatMoney,
    cart: {
      items: cartItems,
      count: cartItems.reduce((sum, i) => sum + i.quantity, 0),
      subtotal,
      discount,
      total,
      couponCode,
      isLoading: false,
      addItem: async (productId, quantity = 1, selectedOptions = {}) => {
        const prod = PREVIEW_PRODUCTS.find((p) => p.id === productId);
        if (!prod || !prod.isAvailable) return false;
        const summary = Object.entries(selectedOptions)
          .map(([k, v]) => `${k}: ${v}`)
          .join(' · ');
        const key = `${productId}-${summary || 'default'}`;

        setCartItems((prev) => {
          const existing = prev.find((i) => i.itemId === key);
          if (existing) {
            return prev.map((i) =>
              i.itemId === key ? { ...i, quantity: i.quantity + quantity } : i,
            );
          }
          return [
            ...prev,
            {
              itemId: key,
              productId: prod.id,
              name: prod.name,
              image: prod.image,
              url: prod.url,
              variantSummary: summary,
              selectedOptions,
              unitPrice: prod.salePrice ?? prod.price,
              regularUnitPrice: prod.regularPrice,
              quantity,
              isAvailable: prod.isAvailable,
            },
          ];
        });
        notify(`تمت إضافة "${prod.name}" إلى السلة`);
        return true;
      },
      updateQuantity: async (itemId, qty) => {
        setCartItems((prev) =>
          qty <= 0
            ? prev.filter((i) => i.itemId !== itemId)
            : prev.map((i) => (i.itemId === itemId ? { ...i, quantity: qty } : i)),
        );
      },
      removeItem: async (itemId) => {
        setCartItems((prev) => prev.filter((i) => i.itemId !== itemId));
      },
      applyCoupon: async (code) => {
        const clean = code.trim().toUpperCase();
        if (clean === 'MEQYAS15' || clean === 'SARI15' || clean === 'SUMU15') {
          setCouponCode(clean);
          return { ok: true, message: `تم تفعيل خصم 15% بنجاح (${clean})` };
        }
        return { ok: false, message: 'كود الخصم غير صالح — جرب MEQYAS15' };
      },
      proceedToCheckout: () => {
        setCartOpen(false);
        notify('في بيئة متجر سلة الحية يتم الانتقال مباشرة لصفحة الدفع الآمن من سلة');
      },
    },
    wishlist: {
      ids: wishlistIds,
      has: (id) => wishlistIds.includes(id),
      toggle: async (id) => {
        setWishlistIds((prev) => {
          const exists = prev.includes(id);
          notify(exists ? 'تمت الإزالة من المفضلة' : 'تمت الإضافة إلى المفضلة');
          return exists ? prev.filter((x) => x !== id) : [...prev, id];
        });
      },
    },
    ui: {
      currentPath: currentPath.split('?')[0] || '/',
      navigate,
      menuOpen,
      setMenuOpen,
      cartOpen,
      setCartOpen,
      wishlistOpen,
      setWishlistOpen,
      searchOpen,
      setSearchOpen,
      quickViewProductId,
      setQuickViewProductId,
      toastMessage,
      notify,
    },
  };

  return <SumuRuntimeProvider value={value}>{children}</SumuRuntimeProvider>;
};
