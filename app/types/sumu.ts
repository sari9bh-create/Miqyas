export type SumuPalette = 'classic' | 'luxury' | 'vibrant';

export type HeroMediaMode = 'image' | 'video' | 'image_and_video';
export type HeroHybridBehavior = 'image_then_video' | 'poster_for_video';
export type HeroHeightMode = 'compact' | 'standard' | 'cinematic';
export type AnnouncementMode = 'ticker' | 'static';
export type SumuHeaderTone = 'light' | 'dark';

export interface SumuAnnouncementItem {
  text: string;
  link?: string;
  badge?: string;
}

export interface SumuHeroSlideConfig {
  id: string;
  media_mode: HeroMediaMode;
  image_and_video_behavior: HeroHybridBehavior;
  transition_delay_sec: number;
  transition_duration_ms: number;
  image: string;
  mobile_image?: string;
  video_desktop_url?: string;
  video_mobile_url?: string;
  video_fit: 'cover' | 'contain';
  video_position: 'center' | 'top' | 'bottom';
  video_loop: boolean;
  video_show_sound_toggle: boolean;
  overlay_opacity: number;
  text_alignment: 'start' | 'center' | 'end';
  badge?: string;
  title: string;
  subtitle?: string;
  primary_cta_text?: string;
  primary_cta_url?: string;
  secondary_cta_text?: string;
  secondary_cta_url?: string;
}

export interface SumuHeroComponentData {
  hero_enabled: boolean;
  hero_height: HeroHeightMode;
  hero_autoplay: boolean;
  hero_autoplay_speed: number;
  hero_pause_on_interact: boolean;
  slides: SumuHeroSlideConfig[];
}

export type CampaignSeasonPreset = 'winter' | 'summer' | 'ramadan' | 'eid' | 'sale' | 'custom';

export interface SumuCampaignBannerConfig {
  id: string;
  is_visible: boolean;
  season_preset: CampaignSeasonPreset;
  media_type: 'image' | 'video';
  desktop_image: string;
  mobile_image?: string;
  desktop_video_url?: string;
  mobile_video_url?: string;
  poster_image?: string;
  season_badge?: string;
  title: string;
  subtitle?: string;
  cta_text?: string;
  cta_url?: string;
  overlay_opacity: number;
  text_alignment: 'start' | 'center' | 'end';
  height_size: 'compact' | 'standard' | 'tall';
  start_date?: string;
  end_date?: string;
}

export interface SumuProductVariantOption {
  id: string | number;
  name: string;
  type: 'select' | 'color' | 'size';
  values: Array<{
    id: string | number;
    label: string;
    hex?: string;
    inStock: boolean;
    additionalPrice?: number;
  }>;
}

export interface SumuProduct {
  id: number;
  sku?: string;
  name: string;
  url: string;
  description?: string;
  categoryId: string;
  categoryName: string;
  price: number;
  regularPrice?: number;
  salePrice?: number;
  discountPercent?: number;
  currency: string;
  image: string;
  images?: string[];
  rating: number;
  reviewsCount: number;
  isAvailable: boolean;
  stockQuantity?: number;
  stockTotal?: number;
  isFlashDeal?: boolean;
  isNew?: boolean;
  isBestSeller?: boolean;
  isFeatured?: boolean;
  options: SumuProductVariantOption[];
}

export interface SumuCategory {
  id: string;
  name: string;
  url: string;
  image?: string;
  subtitle?: string;
  children?: SumuCategory[];
}

export interface SumuVideoItem {
  id: string;
  is_active: boolean;
  featured: boolean;
  sort_order: number;
  title: string;
  description?: string;
  video_url?: string;
  poster: string;
  aspect: 'vertical' | 'horizontal';
  placement: 'both' | 'home' | 'videos_page';
  viewsLabel?: string;
  durationLabel?: string;
  productIds: number[];
}

export interface SumuCartItem {
  itemId: string;
  productId: number;
  name: string;
  image: string;
  url: string;
  variantSummary: string;
  selectedOptions: Record<string, string>;
  unitPrice: number;
  regularUnitPrice?: number;
  quantity: number;
  isAvailable: boolean;
}

export interface SumuReviewItem {
  id: string;
  customerName: string;
  city?: string;
  rating: number;
  comment: string;
  productName?: string;
  productId?: number;
  image?: string;
  verified: boolean;
}

export interface SumuCurrencyOption {
  code: string;
  name: string;
  symbol: string;
  countryFlag: string;
  rate: number;
  decimals: number;
}

export interface SumuMenuItem {
  id: string | number;
  title: string;
  url: string;
  target?: string;
  children?: SumuMenuItem[];
}

export type FooterStyleVariant = 'dark_editorial' | 'surface' | 'brand_tint';

export interface SumuThemeSettings {
  sumu_palette: SumuPalette;
  sumu_dark_mode_default: boolean;
  sumu_allow_theme_toggle: boolean;
  sumu_primary_color?: string;
  sumu_secondary_color?: string;
  sumu_button_color?: string;
  sumu_bg_color?: string;
  sumu_font_family: 'cairo_tajawal' | 'tajawal' | 'cairo';
  sumu_border_radius: 'rounded' | 'balanced' | 'sharp';
  header_is_sticky: boolean;
  header_logo_size: number;
  header_show_search: boolean;
  header_show_account: boolean;
  header_show_wishlist: boolean;
  header_show_cart: boolean;
  header_show_cart_total: boolean;
  header_show_currency: boolean;
  header_bg_color?: string;
  header_text_color?: string;
  announcement_enabled: boolean;
  announcement_mode: AnnouncementMode;
  announcement_height: 'compact' | 'slim';
  announcement_font_weight?: 'bold' | 'normal';
  announcement_bg_color?: string;
  announcement_text_color?: string;
  announcement_ticker_speed: number;
  announcement_pause_on_hover: boolean;
  announcement_message_duration: number;
  announcement_static_text: string;
  announcement_static_link?: string;
  announcement_items: SumuAnnouncementItem[];
  hero_trust_badges_enabled: boolean;
  hero_trust_authenticity_label: string;
  hero_trust_shipping_label: string;
  hero_trust_rating_label: string;
  hero_trust_like_enabled: boolean;
  free_shipping_enabled: boolean;
  free_shipping_threshold: number;
  products_desktop_cols: '3' | '4';
  products_mobile_cols: '1' | '2';
  product_card_style: 'sumu_rounded' | 'editorial' | 'compact';
  product_show_rating: boolean;
  product_show_old_price: boolean;
  product_show_discount: boolean;
  product_show_wishlist: boolean;
  videos_page_title: string;
  videos_autoplay_muted: boolean;
  show_back_to_top: boolean;
  footer_style: FooterStyleVariant;
  footer_bg_color?: string;
  footer_text_color?: string;
  footer_tagline?: string;
  footer_phone?: string;
  footer_whatsapp?: string;
  footer_instagram?: string;
  footer_x?: string;
  footer_tiktok?: string;
  footer_show_cr_vat: boolean;
  footer_show_payments: boolean;
  footer_pay_mada: boolean;
  footer_pay_apple: boolean;
  footer_pay_visa: boolean;
  footer_pay_mastercard: boolean;
  footer_pay_tabby: boolean;
  footer_pay_tamara: boolean;
  footer_pay_stcpay: boolean;
  footer_pay_cod: boolean;
  footer_copyright_text?: string;
}

export interface SumuStoreContextValue {
  isSallaConnected: boolean;
  storeName: string;
  storeLogo?: string;
  storeTagline?: string;
  storeUrl: string;
  supportEmail?: string;
  crNumber?: string;
  vatNumber?: string;
  isRTL: boolean;
  locale: 'ar' | 'en';
  palette: SumuPalette;
  setPalette: (p: SumuPalette) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  settings: SumuThemeSettings;
  updateSettings?: (patch: Partial<SumuThemeSettings>) => void;
  heroConfig: SumuHeroComponentData;
  updateHeroConfig?: (patch: Partial<SumuHeroComponentData>) => void;
  campaignBanners: SumuCampaignBannerConfig[];
  heroHeaderTone: SumuHeaderTone;
  setHeroHeaderTone?: (tone: SumuHeaderTone) => void;
  menuItems: SumuMenuItem[];
  categories: SumuCategory[];
  products: SumuProduct[];
  videos: SumuVideoItem[];
  reviews: SumuReviewItem[];
  currencies: SumuCurrencyOption[];
  activeCurrency: SumuCurrencyOption;
  setCurrency: (code: string) => void;
  formatMoney: (amountInBaseCurrency: number) => string;
  cart: {
    items: SumuCartItem[];
    count: number;
    subtotal: number;
    discount: number;
    total: number;
    couponCode?: string;
    isLoading: boolean;
    addItem: (
      productId: number,
      quantity?: number,
      selectedOptions?: Record<string, string>,
    ) => Promise<boolean>;
    updateQuantity: (itemId: string, quantity: number) => Promise<void>;
    removeItem: (itemId: string) => Promise<void>;
    applyCoupon: (code: string) => Promise<{ ok: boolean; message: string }>;
    proceedToCheckout: () => void;
  };
  wishlist: {
    ids: number[];
    has: (productId: number) => boolean;
    toggle: (productId: number) => Promise<void>;
  };
  ui: {
    currentPath: string;
    navigate: (path: string) => void;
    menuOpen: boolean;
    setMenuOpen: (open: boolean) => void;
    cartOpen: boolean;
    setCartOpen: (open: boolean) => void;
    wishlistOpen: boolean;
    setWishlistOpen: (open: boolean) => void;
    searchOpen: boolean;
    setSearchOpen: (open: boolean) => void;
    quickViewProductId: number | null;
    setQuickViewProductId: (id: number | null) => void;
    toastMessage: string | null;
    notify: (msg: string) => void;
  };
}
