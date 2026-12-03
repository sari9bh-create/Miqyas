import React, { useMemo } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useSumuStore } from '../../services/sallaBridge';
import { SumuProductCard } from '../common/SumuProductCard';

export type CuratedSource = 'best_selling' | 'latest' | 'offers' | 'featured';

interface CuratedProductsRowProps {
  id?: string;
  title: string;
  subtitle?: string;
  source: CuratedSource;
  limit?: number;
  ctaText?: string;
  ctaUrl?: string;
}

export const CuratedProductsRow: React.FC<CuratedProductsRowProps> = ({
  id,
  title,
  subtitle,
  source,
  limit = 4,
  ctaText = 'عرض الكل',
  ctaUrl = '/products',
}) => {
  const { products, settings, ui } = useSumuStore();

  const items = useMemo(() => {
    let list = [...products];
    if (source === 'best_selling') {
      list = list
        .filter((p) => p.isBestSeller || p.reviewsCount >= 120)
        .sort((a, b) => b.reviewsCount - a.reviewsCount);
    } else if (source === 'latest') {
      list = list.filter((p) => p.isNew).sort((a, b) => b.id - a.id);
      if (list.length === 0) {
        list = [...products].sort((a, b) => b.id - a.id);
      }
    } else if (source === 'offers') {
      list = list.filter((p) => Boolean(p.discountPercent && p.discountPercent > 0));
    } else if (source === 'featured') {
      list = list.filter((p) => p.isFeatured || p.rating >= 4.8);
    }
    return list.slice(0, limit);
  }, [products, source, limit]);

  if (items.length === 0) return null;

  const mobileColsClass = settings.products_mobile_cols === '1' ? 'grid-cols-1' : 'grid-cols-2';
  const desktopColsClass =
    settings.products_desktop_cols === '3' ? 'lg:grid-cols-3' : 'lg:grid-cols-4';

  const handleViewAll = (e: React.MouseEvent) => {
    if (!ctaUrl) return;
    if (ctaUrl.startsWith('/')) {
      e.preventDefault();
      ui.navigate(ctaUrl);
    } else if (ctaUrl.startsWith('#')) {
      e.preventDefault();
      document.querySelector(ctaUrl)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id={id} className="space-y-3.5 sm:space-y-4">
      <div className="flex items-center justify-between gap-2.5">
        <div className="min-w-0">
          <h2 className="font-display font-extrabold t-sec-title truncate">{title}</h2>
          {subtitle && (
            <p className="t-sec-sub mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
              {subtitle}
            </p>
          )}
        </div>

        {ctaText && (
          <a
            href={ctaUrl}
            onClick={handleViewAll}
            className="min-h-[34px] px-2.5 sm:px-3 py-1 rounded-xl text-[11px] sm:text-xs font-bold inline-flex items-center gap-1 hover:opacity-80 whitespace-nowrap shrink-0 border"
            style={{
              color: 'var(--brand-500)',
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <span>{ctaText}</span>
            <ArrowLeft className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          </a>
        )}
      </div>

      <div className={`grid ${mobileColsClass} sm:grid-cols-2 ${desktopColsClass} gap-2.5 sm:gap-4`}>
        {items.map((product) => (
          <SumuProductCard key={`${source}-${product.id}`} product={product} />
        ))}
      </div>
    </section>
  );
};
