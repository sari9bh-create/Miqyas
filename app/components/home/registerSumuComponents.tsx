import React, { useState } from 'react';
import {
  DefaultHomeComponents,
  registerHomeComponentConfig,
  registerHomeComponents,
} from '@salla.sa/twilight-theme-engine/routes/home';
import { SmartHeroMedia } from '../hero/SmartHeroMedia';
import { FeaturedCategories } from './FeaturedCategories';
import { FlashDeals } from './FlashDeals';
import { SmartBundleBuilder } from './SmartBundleBuilder';
import { VideoCommerceSection } from '../video/VideoCommerceSection';
import { CatalogGrid, type CatalogSourceType } from './CatalogGrid';
import { CuratedProductsRow, type CuratedSource } from './CuratedProductsRow';
import { CampaignBanner } from './CampaignBanner';
import { PhotoReviews } from './PhotoReviews';
import { FaqSection, type FaqEntry } from './FaqSection';
import { useSumuStore } from '../../services/sallaBridge';
import type { SumuCampaignBannerConfig, SumuHeroSlideConfig } from '../../types/sumu';

/**
 * Salla Home Component: `home.sumu-hero-media`
 * Reads merchant slides directly from `twilight.json` component data (`data.slides`).
 */
const SallaHeroMediaBlock: React.FC<{ data: Record<string, any> }> = ({ data }) => {
  const { updateHeroConfig } = useSumuStore();
  React.useEffect(() => {
    if (!updateHeroConfig || !data) return;
    const rawSlides = Array.isArray(data.slides) ? data.slides : [];
    if (rawSlides.length === 0) return;

    const mappedSlides: SumuHeroSlideConfig[] = rawSlides.map((s: any, idx: number) => ({
      id: `salla-slide-${idx}`,
      media_mode: s.media_mode || 'image_and_video',
      image_and_video_behavior: s.image_and_video_behavior || 'image_then_video',
      transition_delay_sec: Number(s.transition_delay_sec ?? 2),
      transition_duration_ms: Number(s.transition_duration_ms ?? 750),
      image: s.image?.url || s.image || '',
      mobile_image: s.mobile_image?.url || s.mobile_image || '',
      video_desktop_url: s.video_desktop_url || '',
      video_mobile_url: s.video_mobile_url || '',
      video_fit: s.video_fit || 'cover',
      video_position: s.video_position || 'center',
      video_loop: s.video_loop !== false,
      video_show_sound_toggle: s.video_show_sound_toggle !== false,
      overlay_opacity: Number(s.overlay_opacity ?? 52),
      text_alignment: s.text_alignment || 'start',
      badge: s.badge || '',
      title: s.title || '',
      subtitle: s.subtitle || '',
      primary_cta_text: s.primary_cta_text || '',
      primary_cta_url: s.primary_cta_url || '/products',
      secondary_cta_text: s.secondary_cta_text || '',
      secondary_cta_url: s.secondary_cta_url || '/videos',
    }));

    updateHeroConfig({
      hero_enabled: data.hero_enabled !== false,
      hero_height: data.hero_height || 'standard',
      hero_autoplay: data.hero_autoplay !== false,
      hero_autoplay_speed: Number(data.hero_autoplay_speed ?? 7000),
      hero_pause_on_interact: data.hero_pause_on_interact !== false,
      slides: mappedSlides,
    });
  }, [data, updateHeroConfig]);

  if (data?.hero_enabled === false) return null;
  return <SmartHeroMedia />;
};

const SallaCategoriesBlock: React.FC<{ data: Record<string, any> }> = ({ data }) => {
  const [selected, setSelected] = useState('all');
  if (data?.is_visible === false) return null;
  return (
    <div className="max-w-7xl mx-auto px-3.5 sm:px-6 my-8 sm:my-10">
      <FeaturedCategories
        title={data?.title}
        subtitle={data?.subtitle}
        selectedCategoryId={selected}
        onSelectCategory={setSelected}
      />
    </div>
  );
};

const SallaVideoCommerceBlock: React.FC<{ data: Record<string, any> }> = ({ data }) => {
  if (data?.is_visible === false) return null;
  return (
    <div className="max-w-7xl mx-auto px-3.5 sm:px-6 my-8 sm:my-10">
      <VideoCommerceSection
        title={data?.title}
        subtitle={data?.subtitle}
        maxItems={Number(data?.max_items ?? 20)}
      />
    </div>
  );
};

const SallaCuratedProductsBlock: React.FC<{ data: Record<string, any> }> = ({ data }) => {
  if (data?.is_visible === false) return null;
  const source: CuratedSource =
    data?.source_type === 'latest' ||
    data?.source_type === 'offers' ||
    data?.source_type === 'featured'
      ? data.source_type
      : 'best_selling';

  return (
    <div className="max-w-7xl mx-auto px-3.5 sm:px-6 my-8 sm:my-10">
      <CuratedProductsRow
        title={data?.title || 'المنتجات الأكثر مبيعاً'}
        subtitle={data?.subtitle}
        source={source}
        limit={Number(data?.limit ?? 4)}
        ctaText={data?.cta_text || 'عرض الكل'}
        ctaUrl={data?.cta_url || '/products'}
      />
    </div>
  );
};

const SallaCampaignBannerBlock: React.FC<{ data: Record<string, any> }> = ({ data }) => {
  if (data?.is_visible === false) return null;
  const banner: SumuCampaignBannerConfig = {
    id: String(data?.id || 'salla-campaign-banner'),
    is_visible: data?.is_visible !== false,
    season_preset: data?.season_preset || 'winter',
    media_type: data?.media_type === 'video' ? 'video' : 'image',
    desktop_image: data?.desktop_image?.url || data?.desktop_image || '',
    mobile_image: data?.mobile_image?.url || data?.mobile_image || '',
    desktop_video_url: data?.desktop_video_url || '',
    mobile_video_url: data?.mobile_video_url || '',
    poster_image: data?.poster_image?.url || data?.poster_image || '',
    season_badge: data?.season_badge || '',
    title: data?.title || '',
    subtitle: data?.subtitle || '',
    cta_text: data?.cta_text || '',
    cta_url: data?.cta_url || '/products',
    overlay_opacity: Number(data?.overlay_opacity ?? 52),
    text_alignment: data?.text_alignment || 'start',
    height_size: data?.height_size || 'standard',
    start_date: data?.start_date || undefined,
    end_date: data?.end_date || undefined,
  };

  return (
    <div className="max-w-7xl mx-auto px-3.5 sm:px-6 my-8 sm:my-10">
      <CampaignBanner banner={banner} />
    </div>
  );
};

const SallaFlashDealsBlock: React.FC<{ data: Record<string, any> }> = ({ data }) => {
  if (data?.is_visible === false) return null;
  return (
    <div className="max-w-7xl mx-auto px-3.5 sm:px-6 my-8 sm:my-10">
      <FlashDeals
        title={data?.title}
        subtitle={data?.subtitle}
        countdownEnd={data?.countdown_end}
      />
    </div>
  );
};

const SallaBundleBuilderBlock: React.FC<{ data: Record<string, any> }> = ({ data }) => {
  if (data?.is_visible === false) return null;
  return (
    <div className="max-w-7xl mx-auto px-3.5 sm:px-6 my-8 sm:my-10">
      <SmartBundleBuilder
        title={data?.title}
        subtitle={data?.subtitle}
        tier2Discount={Number(data?.tier_2_discount ?? 15)}
        tier3Discount={Number(data?.tier_3_discount ?? 25)}
      />
    </div>
  );
};

const SallaCatalogGridBlock: React.FC<{ data: Record<string, any> }> = ({ data }) => {
  const [selected, setSelected] = useState('all');
  if (data?.is_visible === false) return null;
  return (
    <div className="max-w-7xl mx-auto px-3.5 sm:px-6 my-8 sm:my-10">
      <CatalogGrid
        title={data?.title}
        subtitle={data?.subtitle}
        sourceType={(data?.source_type as CatalogSourceType) || 'selected'}
        selectedCategoryId={selected}
        onSelectCategory={setSelected}
        showFilters={data?.show_filters !== false}
        showSort={data?.show_sort !== false}
        limit={Number(data?.limit ?? 8)}
      />
    </div>
  );
};

const SallaPhotoReviewsBlock: React.FC<{ data: Record<string, any> }> = ({ data }) => {
  if (data?.is_visible === false) return null;
  return (
    <div className="max-w-7xl mx-auto px-3.5 sm:px-6 my-8 sm:my-10">
      <PhotoReviews
        title={data?.title}
        subtitle={data?.subtitle}
        showVerifiedBadge={data?.show_verified_badge !== false}
        showCity={data?.show_city !== false}
        showProductLink={data?.show_product_link !== false}
      />
    </div>
  );
};

const SallaFaqBlock: React.FC<{ data: Record<string, any> }> = ({ data }) => {
  if (data?.is_visible === false) return null;
  const items: FaqEntry[] | undefined = Array.isArray(data?.items)
    ? data.items.map((it: any) => ({
        question: String(it?.question || ''),
        answer: String(it?.answer || ''),
      }))
    : undefined;
  return (
    <div className="max-w-7xl mx-auto px-3.5 sm:px-6 my-8 sm:my-10">
      <FaqSection title={data?.title} items={items} />
    </div>
  );
};

let initialized = false;

/**
 * Registers all SUMU custom Salla home blocks alongside Salla's official DefaultHomeComponents.
 */
export function registerSumuHomeBlocks() {
  if (initialized) return;
  initialized = true;

  registerHomeComponentConfig({
    'sumu-hero-media': { height: '580px', renderOnMount: true, className: 's-block' },
    'sumu-categories': { height: '240px', renderOnMount: true, className: 's-block' },
    'sumu-video-commerce': { height: '460px', renderOnMount: true, className: 's-block' },
    'sumu-curated-products': { height: '420px', className: 's-block' },
    'sumu-campaign-banner': { height: '360px', className: 's-block' },
    'sumu-flash-deals': { height: '420px', className: 's-block' },
    'sumu-bundle-builder': { height: '440px', className: 's-block' },
    'sumu-catalog-grid': { height: '520px', className: 's-block' },
    'sumu-photo-reviews': { height: '320px', className: 's-block' },
    'sumu-faq': { height: '300px', className: 's-block' },
  });

  registerHomeComponents({
    ...DefaultHomeComponents,
    'sumu-hero-media': SallaHeroMediaBlock,
    'sumu-categories': SallaCategoriesBlock,
    'sumu-video-commerce': SallaVideoCommerceBlock,
    'sumu-curated-products': SallaCuratedProductsBlock,
    'sumu-campaign-banner': SallaCampaignBannerBlock,
    'sumu-flash-deals': SallaFlashDealsBlock,
    'sumu-bundle-builder': SallaBundleBuilderBlock,
    'sumu-catalog-grid': SallaCatalogGridBlock,
    'sumu-photo-reviews': SallaPhotoReviewsBlock,
    'sumu-faq': SallaFaqBlock,
  });
}
