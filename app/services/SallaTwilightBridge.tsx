import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTwilight } from '@salla.sa/twilight-theme-engine';
import {
  useWishlist,
  useMoney,
} from '@salla.sa/twilight-theme-engine/hooks';
import { useNavigate, useLocation } from '@salla.sa/twilight-theme-engine/providers';
import { product as sallaProductApi } from '@salla.sa/twilight-theme-engine/api/product';
import { category as sallaCategoryApi } from '@salla.sa/twilight-theme-engine/api/category';
import { menu as sallaMenuApi } from '@salla.sa/twilight-theme-engine/api/menu';
import { home as sallaHomeApi } from '@salla.sa/twilight-theme-engine/api/home';
import type {
  Product as SallaProduct,
  Category as SallaCategory,
  MenuItem as SallaMenuItem,
  HomeComponentData,
} from '@salla.sa/twilight-theme-engine/types';
import {
  SumuRuntimeProvider,
  getWindowSalla,
  addToSallaOfficialCart,
  toggleSallaOfficialWishlist,
} from './sallaBridge';
import type {
  SumuCampaignBannerConfig,
  SumuCartItem,
  SumuCategory,
  SumuCurrencyOption,
  SumuHeaderTone,
  SumuHeroComponentData,
  SumuMenuItem,
  SumuPalette,
  SumuProduct,
  SumuReviewItem,
  SumuStoreContextValue,
  SumuThemeSettings,
  SumuVideoItem,
} from '../types/sumu';

function parsePriceValue(val: unknown): number {
  if (typeof val === 'number') return val;
  if (typeof val === 'string') {
    const num = Number.parseFloat(val.replace(/[^\d.-]/g, ''));
    return Number.isFinite(num) ? num : 0;
  }
  if (val && typeof val === 'object' && 'amount' in val) {
    return Number((val as { amount: number }).amount) || 0;
  }
  return 0;
}

function mapSallaProductToSumu(p: SallaProduct): SumuProduct {
  const price = parsePriceValue(p.price);
  const regularPrice = p.regular_price ? parsePriceValue(p.regular_price) : price;
  const salePrice = p.is_on_sale && p.sale_price ? parsePriceValue(p.sale_price) : undefined;
  const effective = salePrice ?? price;
  const discountPercent =
    regularPrice > effective ? Math.round(((regularPrice - effective) / regularPrice) * 100) : undefined;

  const rawFlags = p as unknown as { is_featured?: boolean; is_new?: boolean };

  return {
    id: Number(p.id),
    sku: p.sku || undefined,
    name: p.name,
    url: p.url,
    description: p.description,
    categoryId: String(p.category?.id ?? ''),
    categoryName: p.category?.name || '',
    price,
    regularPrice,
    salePrice,
    discountPercent,
    currency: p.currency || 'SAR',
    image: p.image?.url || '',
    images: p.images?.map((img) => img.url || '').filter(Boolean),
    rating: p.rating?.stars ?? 5,
    reviewsCount: p.rating?.count ?? 0,
    isAvailable: Boolean(p.is_available) && !p.is_out_of_stock,
    stockQuantity: typeof p.quantity === 'number' && p.quantity >= 0 ? p.quantity : undefined,
    isFlashDeal: Boolean(p.is_on_sale && discountPercent && discountPercent >= 10),
    isNew: rawFlags.is_new ?? true,
    isBestSeller: Boolean((p.rating?.count ?? 0) >= 5 || rawFlags.is_featured),
    isFeatured: Boolean(rawFlags.is_featured || (p.rating?.stars ?? 0) >= 4.5),
    options: (p.options || []).map((opt) => ({
      id: opt.id,
      name: opt.name,
      type: opt.type === 'color' ? 'color' : 'select',
      values: (opt.details || opt.values || []).map((v: any) => ({
        id: v.id,
        label: v.name,
        hex: v.color || undefined,
        inStock: v.is_out !== true,
        additionalPrice: typeof v.additional_price === 'number' ? v.additional_price : v.price,
      })),
    })),
  };
}

function mapSallaCategoryToSumu(c: SallaCategory): SumuCategory {
  const raw = c as unknown as { sub_categories?: SallaCategory[] };
  return {
    id: String(c.id),
    name: c.name,
    url: c.url,
    image: c.image || undefined,
    children: Array.isArray(raw.sub_categories)
      ? raw.sub_categories.map(mapSallaCategoryToSumu)
      : undefined,
  };
}

function mapSallaMenuToSumu(items: SallaMenuItem[]): SumuMenuItem[] {
  return items.map((m) => ({
    id: m.id,
    title: m.title,
    url: m.url,
    target: m.target,
    children: m.children ? mapSallaMenuToSumu(m.children) : undefined,
  }));
}

/**
 * Official Salla Twilight Runtime Bridge.
 * Supplies real Store, Theme, Catalog, Category, Menu, Cart, and Wishlist state to SUMU components.
 * Zero mock or hardcoded product data.
 */
export const SallaTwilightBridge: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const twilight = useTwilight();
  const navigate = useNavigate();
  const location = useLocation();
  const wishlistHook = useWishlist();
  const moneyHook = useMoney();

  const rawSettings = (twilight.theme?.settings || {}) as Record<string, any>;

  const [palette, setPaletteState] = useState<SumuPalette>(
    (rawSettings.sumu_palette as SumuPalette) || 'classic',
  );
  const [isDarkMode, setIsDarkMode] = useState<boolean>(
    Boolean(rawSettings.sumu_dark_mode_default ?? twilight.theme?.color?.is_dark),
  );
  const [heroOverride, setHeroOverride] = useState<Partial<SumuHeroComponentData>>({});
  const [heroHeaderTone, setHeroHeaderTone] = useState<SumuHeaderTone>('light');

  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickViewProductId, setQuickViewProductId] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [cartItems, setCartItems] = useState<SumuCartItem[]>([]);
  const [cartSubtotal, setCartSubtotal] = useState(0);
  const [cartDiscount, setCartDiscount] = useState(0);
  const [cartTotal, setCartTotal] = useState(0);
  const [cartCoupon, setCartCoupon] = useState<string | undefined>(undefined);
  const [cartLoading, setCartLoading] = useState(false);

  const notify = useCallback((msg: string) => {
    setToastMessage(msg);
    const salla = getWindowSalla();
    if (salla?.notify?.info) {
      salla.notify.info(msg);
    }
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const { data: productsResult } = useQuery(
    sallaProductApi.queries.list({ source: 'latest', perPage: 24 }),
  );
  const { data: categoriesResult } = useQuery(sallaCategoryApi.queries.list());
  const { data: menuResult } = useQuery(sallaMenuApi.queries.header());
  const { data: homeComponentsResult } = useQuery(sallaHomeApi.queries.components());

  const refreshCartFromSdk = useCallback(async () => {
    const salla = getWindowSalla();
    if (!salla?.api?.cart?.details) return;
    try {
      const resp = await salla.api.cart.details();
      const cartData = resp?.data?.cart;
      if (!cartData) return;

      setCartItems(
        (cartData.items || []).map((item: any) => ({
          itemId: String(item.id),
          productId: Number(item.product_id),
          name: item.product_name,
          image: item.product_image,
          url: item.url,
          variantSummary: (item.options || [])
            .map((o: any) => `${o.name}: ${o.value}`)
            .filter(Boolean)
            .join(' · '),
          selectedOptions: {},
          unitPrice: parsePriceValue(item.price),
          regularUnitPrice: item.original_price ? parsePriceValue(item.original_price) : undefined,
          quantity: item.quantity,
          isAvailable: item.is_available !== false,
        })),
      );
      setCartSubtotal(parsePriceValue(cartData.sub_total));
      setCartDiscount(parsePriceValue(cartData.discount));
      setCartTotal(parsePriceValue(cartData.total));
      setCartCoupon(cartData.coupon || undefined);
    } catch {
      // Salla SDK cart may be uninitialized on SSR or before ready
    }
  }, []);

  useEffect(() => {
    const salla = getWindowSalla();
    if (!salla) return;
    void refreshCartFromSdk();
    const handler = () => void refreshCartFromSdk();
    salla.cart?.event?.onUpdated?.(handler);
    return () => {
      salla.cart?.event?.offUpdated?.(handler);
    };
  }, [refreshCartFromSdk]);

  const sumuProducts = useMemo(
    () => (productsResult?.items || []).map(mapSallaProductToSumu),
    [productsResult],
  );
  const sumuCategories = useMemo(
    () => (categoriesResult || []).map(mapSallaCategoryToSumu),
    [categoriesResult],
  );
  const sumuMenu = useMemo(
    () => mapSallaMenuToSumu(menuResult || []),
    [menuResult],
  );

  // Extract merchant-configured videos & reviews directly from Salla home components
  const videos: SumuVideoItem[] = useMemo(() => {
    const block = (homeComponentsResult || []).find(
      (b: HomeComponentData) => b.path?.includes('sumu-video-commerce'),
    );
    const rawList = Array.isArray((block as any)?.videos) ? (block as any).videos : [];
    return rawList.map((v: any, idx: number) => ({
      id: String(v.id || `salla-video-${idx}`),
      is_active: v.is_active !== false,
      featured: Boolean(v.featured),
      sort_order: Number(v.sort_order ?? idx + 1),
      title: String(v.title || ''),
      description: String(v.description || ''),
      video_url: String(v.video_url || ''),
      poster: v.poster?.url || v.poster || '',
      aspect: v.aspect === 'horizontal' ? 'horizontal' : 'vertical',
      placement: v.placement || 'both',
      productIds: Array.isArray(v.products) ? v.products.map((id: any) => Number(id)) : [],
    }));
  }, [homeComponentsResult]);

  const campaignBanners: SumuCampaignBannerConfig[] = useMemo(() => {
    return (homeComponentsResult || [])
      .filter((b: HomeComponentData) => b.path?.includes('sumu-campaign-banner'))
      .map((b: any, idx: number) => ({
        id: String(b.id || `salla-campaign-${idx}`),
        is_visible: b.is_visible !== false,
        season_preset: b.season_preset || 'winter',
        media_type: b.media_type === 'video' ? 'video' : 'image',
        desktop_image: b.desktop_image?.url || b.desktop_image || '',
        mobile_image: b.mobile_image?.url || b.mobile_image || '',
        desktop_video_url: b.desktop_video_url || '',
        mobile_video_url: b.mobile_video_url || '',
        poster_image: b.poster_image?.url || b.poster_image || '',
        season_badge: b.season_badge || '',
        title: String(b.title || ''),
        subtitle: String(b.subtitle || ''),
        cta_text: String(b.cta_text || ''),
        cta_url: String(b.cta_url || '/products'),
        overlay_opacity: Number(b.overlay_opacity ?? 52),
        text_alignment: b.text_alignment || 'start',
        height_size: b.height_size || 'standard',
        start_date: b.start_date || undefined,
        end_date: b.end_date || undefined,
      }));
  }, [homeComponentsResult]);

  const reviews: SumuReviewItem[] = useMemo(() => {
    const block = (homeComponentsResult || []).find(
      (b: HomeComponentData) => b.path?.includes('testimonial'),
    );
    const rawItems = Array.isArray((block as any)?.items) ? (block as any).items : [];
    return rawItems.map((r: any, idx: number) => ({
      id: String(r.id || `rev-${idx}`),
      customerName: String(r.name || ''),
      rating: Number(r.rating ?? 5),
      comment: String(r.content || r.text || ''),
      image: r.image || undefined,
      verified: true,
    }));
  }, [homeComponentsResult]);

  const currencies: SumuCurrencyOption[] = useMemo(() => {
    const map = twilight.settings?.currencies || {};
    const list = Object.values(map).map((c) => ({
      code: c.code,
      name: c.name,
      symbol: c.symbol,
      countryFlag: c.country_code || 'SA',
      rate: c.amount || 1,
      decimals: 2,
    }));
    if (list.length === 0) {
      return [{ code: 'SAR', name: 'ريال سعودي', symbol: 'ر.س', countryFlag: 'SA', rate: 1, decimals: 2 }];
    }
    return list;
  }, [twilight.settings?.currencies]);

  const activeCurrency = useMemo(() => {
    const activeCode = twilight.currency?.code || 'SAR';
    return currencies.find((c) => c.code === activeCode) || currencies[0];
  }, [currencies, twilight.currency?.code]);

  const settings: SumuThemeSettings = useMemo(
    () => ({
      sumu_palette: palette,
      sumu_dark_mode_default: Boolean(rawSettings.sumu_dark_mode_default),
      sumu_allow_theme_toggle: rawSettings.sumu_allow_theme_toggle !== false,
      sumu_primary_color: rawSettings.sumu_primary_color || twilight.theme?.color?.primary,
      sumu_secondary_color: rawSettings.sumu_secondary_color,
      sumu_button_color: rawSettings.sumu_button_color || twilight.theme?.color?.primary,
      sumu_bg_color: rawSettings.sumu_bg_color,
      sumu_font_family: rawSettings.sumu_font_family || 'cairo_tajawal',
      sumu_border_radius: rawSettings.sumu_border_radius || 'rounded',
      header_is_sticky: rawSettings.header_is_sticky !== false,
      header_logo_size: Number(rawSettings.header_logo_size ?? 36),
      header_show_search: rawSettings.header_show_search !== false,
      header_show_account: rawSettings.header_show_account !== false,
      header_show_wishlist: rawSettings.header_show_wishlist !== false,
      header_show_cart: rawSettings.header_show_cart !== false,
      header_show_cart_total: rawSettings.header_show_cart_total !== false,
      header_show_currency: rawSettings.header_show_currency !== false,
      header_bg_color: rawSettings.header_bg_color,
      header_text_color: rawSettings.header_text_color,
      announcement_enabled: rawSettings.announcement_enabled !== false,
      announcement_mode: rawSettings.announcement_mode || 'ticker',
      announcement_height: rawSettings.announcement_height || 'compact',
      announcement_font_weight:
        rawSettings.announcement_font_weight === 'normal' ? 'normal' : 'bold',
      announcement_bg_color: rawSettings.announcement_bg_color,
      announcement_text_color: rawSettings.announcement_text_color,
      announcement_ticker_speed: Number(rawSettings.announcement_ticker_speed ?? 24),
      announcement_pause_on_hover: rawSettings.announcement_pause_on_hover !== false,
      announcement_message_duration: Number(rawSettings.announcement_message_duration ?? 5),
      announcement_static_text: String(rawSettings.announcement_static_text || ''),
      announcement_static_link: rawSettings.announcement_static_link || '',
      announcement_items: Array.isArray(rawSettings.announcement_items)
        ? rawSettings.announcement_items
        : [],
      hero_trust_badges_enabled: rawSettings.hero_trust_badges_enabled !== false,
      hero_trust_authenticity_label: String(
        rawSettings.hero_trust_authenticity_label || 'ضمان الأصالة 100%',
      ),
      hero_trust_shipping_label: String(
        rawSettings.hero_trust_shipping_label || 'شحن سريع ومجاني',
      ),
      hero_trust_rating_label: String(rawSettings.hero_trust_rating_label || 'تقييم العملاء'),
      hero_trust_like_enabled: rawSettings.hero_trust_like_enabled !== false,
      free_shipping_enabled: rawSettings.free_shipping_enabled !== false,
      free_shipping_threshold: Number(rawSettings.free_shipping_threshold ?? 299),
      products_desktop_cols: rawSettings.products_desktop_cols === '3' ? '3' : '4',
      products_mobile_cols: rawSettings.products_mobile_cols === '1' ? '1' : '2',
      product_card_style: rawSettings.product_card_style || 'sumu_rounded',
      product_show_rating: rawSettings.product_show_rating !== false,
      product_show_old_price: rawSettings.product_show_old_price !== false,
      product_show_discount: rawSettings.product_show_discount !== false,
      product_show_wishlist: rawSettings.product_show_wishlist !== false,
      videos_page_title: String(rawSettings.videos_page_title || 'تسوّق بالفيديو'),
      videos_autoplay_muted: rawSettings.videos_autoplay_muted !== false,
      show_back_to_top: rawSettings.show_back_to_top !== false,
      footer_style:
        rawSettings.footer_style === 'surface' || rawSettings.footer_style === 'brand_tint'
          ? rawSettings.footer_style
          : 'dark_editorial',
      footer_bg_color: rawSettings.footer_bg_color || undefined,
      footer_text_color: rawSettings.footer_text_color || undefined,
      footer_tagline: rawSettings.footer_tagline || undefined,
      footer_phone: rawSettings.footer_phone || undefined,
      footer_whatsapp: rawSettings.footer_whatsapp || undefined,
      footer_instagram: rawSettings.footer_instagram || undefined,
      footer_x: rawSettings.footer_x || undefined,
      footer_tiktok: rawSettings.footer_tiktok || undefined,
      footer_show_cr_vat: rawSettings.footer_show_cr_vat !== false,
      footer_show_payments: rawSettings.footer_show_payments !== false,
      footer_pay_mada: rawSettings.footer_pay_mada !== false,
      footer_pay_apple: rawSettings.footer_pay_apple !== false,
      footer_pay_visa: rawSettings.footer_pay_visa !== false,
      footer_pay_mastercard: rawSettings.footer_pay_mastercard !== false,
      footer_pay_tabby: rawSettings.footer_pay_tabby !== false,
      footer_pay_tamara: rawSettings.footer_pay_tamara !== false,
      footer_pay_stcpay: rawSettings.footer_pay_stcpay !== false,
      footer_pay_cod: rawSettings.footer_pay_cod !== false,
      footer_copyright_text: rawSettings.footer_copyright_text || undefined,
    }),
    [palette, rawSettings, twilight.theme?.color?.primary],
  );

  const heroConfig: SumuHeroComponentData = useMemo(
    () => ({
      hero_enabled: heroOverride.hero_enabled ?? true,
      hero_height: heroOverride.hero_height ?? 'standard',
      hero_autoplay: heroOverride.hero_autoplay ?? true,
      hero_autoplay_speed: heroOverride.hero_autoplay_speed ?? 7000,
      hero_pause_on_interact: heroOverride.hero_pause_on_interact ?? true,
      slides: heroOverride.slides ?? [],
    }),
    [heroOverride],
  );

  const value: SumuStoreContextValue = {
    isSallaConnected: true,
    storeName: twilight.store?.name || '',
    storeLogo: twilight.store?.logo,
    storeTagline: twilight.store?.slogan,
    storeUrl: twilight.store?.url || '/',
    supportEmail: twilight.store?.contacts?.email,
    crNumber: twilight.store?.settings?.commercial_number || undefined,
    vatNumber: twilight.store?.settings?.tax?.number || undefined,
    isRTL: twilight.dir === 'rtl',
    locale: twilight.locale === 'en' ? 'en' : 'ar',
    palette,
    setPalette: setPaletteState,
    isDarkMode,
    toggleDarkMode: () => setIsDarkMode((d) => !d),
    settings,
    heroConfig,
    updateHeroConfig: (patch) => setHeroOverride((prev) => ({ ...prev, ...patch })),
    campaignBanners,
    heroHeaderTone,
    setHeroHeaderTone,
    menuItems: sumuMenu,
    categories: sumuCategories,
    products: sumuProducts,
    videos,
    reviews,
    currencies,
    activeCurrency,
    setCurrency: (code) => {
      const salla = getWindowSalla();
      salla?.config?.set?.('currency', code);
    },
    formatMoney: (amount) => {
      const formatted = moneyHook.format(amount);
      return typeof formatted === 'string' ? formatted : `${amount.toFixed(0)} ${activeCurrency.symbol}`;
    },
    cart: {
      items: cartItems,
      count: cartItems.reduce((sum, i) => sum + i.quantity, 0),
      subtotal: cartSubtotal,
      discount: cartDiscount,
      total: cartTotal,
      couponCode: cartCoupon,
      isLoading: cartLoading,
      addItem: async (productId, quantity = 1, selectedOptions) => {
        setCartLoading(true);
        try {
          const ok = await addToSallaOfficialCart(productId, quantity, selectedOptions);
          if (ok) {
            await refreshCartFromSdk();
          }
          return ok;
        } finally {
          setCartLoading(false);
        }
      },
      updateQuantity: async (itemId, quantity) => {
        const salla = getWindowSalla();
        if (!salla?.cart) return;
        setCartLoading(true);
        try {
          if (quantity <= 0) {
            await salla.cart.deleteItem(itemId);
          } else {
            await salla.cart.updateItem({ id: itemId, quantity });
          }
          await refreshCartFromSdk();
        } finally {
          setCartLoading(false);
        }
      },
      removeItem: async (itemId) => {
        const salla = getWindowSalla();
        if (!salla?.cart) return;
        setCartLoading(true);
        try {
          await salla.cart.deleteItem(itemId);
          await refreshCartFromSdk();
        } finally {
          setCartLoading(false);
        }
      },
      applyCoupon: async (code) => {
        const salla = getWindowSalla();
        if (!salla?.cart) return { ok: false, message: 'SDK غير متصل' };
        try {
          await salla.cart.addCoupon(code);
          await refreshCartFromSdk();
          return { ok: true, message: 'تم تطبيق الكوبون بنجاح' };
        } catch {
          return { ok: false, message: 'تعذر تطبيق كود الخصم' };
        }
      },
      proceedToCheckout: () => {
        const salla = getWindowSalla();
        if (salla?.cart?.submit) {
          void salla.cart.submit();
        } else {
          navigate('/cart');
        }
      },
    },
    wishlist: {
      ids: wishlistHook.ids || [],
      has: (productId) => wishlistHook.has(productId),
      toggle: async (productId) => {
        const currentlyIn = wishlistHook.has(productId);
        await toggleSallaOfficialWishlist(productId, currentlyIn);
      },
    },
    ui: {
      currentPath: location.pathname,
      navigate: (path) => {
        navigate(path);
      },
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
