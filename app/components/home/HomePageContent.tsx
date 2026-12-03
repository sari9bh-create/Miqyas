import React, { useState } from 'react';
import { useSumuStore } from '../../services/sallaBridge';
import { SmartHeroMedia } from '../hero/SmartHeroMedia';
import { VideoCommerceSection } from '../video/VideoCommerceSection';
import { CuratedProductsRow } from './CuratedProductsRow';
import { FlashDeals } from './FlashDeals';
import { CatalogGrid } from './CatalogGrid';
import { CampaignBanner } from './CampaignBanner';
import { SmartBundleBuilder } from './SmartBundleBuilder';
import { PhotoReviews } from './PhotoReviews';
import { FaqSection } from './FaqSection';

/**
 * Commercial Homepage Priority Order:
 * 1. Overlaid Adaptive Header + Smart Hero Media
 * 2. Video Commerce (All active videos, single-active-video autoplay)
 * 3. Best Selling Products
 * 4. Mid-Page Seasonal Campaign Banner
 * 5. New Arrivals
 * 6. Offers & Discounts (Flash Deals)
 * 7. Featured / Selected Catalog
 * 8. Secondary Seasonal Campaign Banner
 * 9. Complementary Sections (Bundle Builder, Reviews, FAQ)
 * (Store Categories live in dedicated `/categories` and `/category/:id` routes.)
 */
export const HomePageContent: React.FC = () => {
  const { campaignBanners } = useSumuStore();
  const [selectedCategoryId, setSelectedCategoryId] = useState('all');

  const midWinterBanner = campaignBanners[0];
  const secondarySeasonalBanner = campaignBanners[1];

  return (
    <div className="pb-12 sm:pb-16">
      {/* 1. Smart Hero Media (Overlaid Adaptive Header integrates directly atop Hero) */}
      <SmartHeroMedia />

      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 pt-4 sm:pt-7 space-y-9 sm:space-y-14">
        {/* 2. Video Commerce (Interactive Shoppable Videos) */}
        <VideoCommerceSection />

        {/* 3. Best Selling Products */}
        <CuratedProductsRow
          id="bestSellersSection"
          title="الأكثر مبيعاً"
          subtitle="اختيارات عملاء مقياس الأكثر طلباً"
          source="best_selling"
          limit={4}
          ctaText="عرض الكل"
          ctaUrl="#catalogSection"
        />

        {/* 4. Mid-page Seasonal Billboard */}
        {midWinterBanner && <CampaignBanner banner={midWinterBanner} />}

        {/* 5. New Arrivals */}
        <CuratedProductsRow
          id="newArrivalsSection"
          title="وصل حديثاً"
          subtitle="أحدث الإصدارات المضافة للمتجر"
          source="latest"
          limit={4}
          ctaText="كل الجديد"
          ctaUrl="#catalogSection"
        />

        {/* 6. Offers & Discounts */}
        <FlashDeals />

        {/* 7. Featured / Selected Products */}
        <CatalogGrid
          title="تشكيلة مختارة"
          subtitle="مختارات مقياس المميزة"
          sourceType="selected"
          selectedCategoryId={selectedCategoryId}
          onSelectCategory={setSelectedCategoryId}
          showFilters={false}
          limit={8}
        />

        {/* 8. Seasonal Campaign Banner */}
        {secondarySeasonalBanner && <CampaignBanner banner={secondarySeasonalBanner} />}

        {/* 9. Complementary Storefront Sections */}
        <SmartBundleBuilder />

        <PhotoReviews />

        <FaqSection />
      </div>
    </div>
  );
};
