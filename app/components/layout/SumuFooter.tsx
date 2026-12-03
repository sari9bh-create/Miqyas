import React from 'react';
import {
  ArrowLeft,
  ArrowUp,
  BadgeCheck,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { useSumuStore } from '../../services/sallaBridge';
import { PaymentMethodBadges } from './PaymentMethodBadges';

export const SumuFooter: React.FC = () => {
  const {
    storeName,
    storeLogo,
    storeTagline,
    supportEmail,
    crNumber,
    vatNumber,
    menuItems,
    settings,
    formatMoney,
    ui,
  } = useSumuStore();

  const handleNav = (e: React.MouseEvent, url: string) => {
    if (url.startsWith('/')) {
      e.preventDefault();
      ui.navigate(url);
    } else if (url.startsWith('#')) {
      e.preventDefault();
      document.querySelector(url)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const styleVariant = settings.footer_style || 'dark_editorial';
  const isDarkFooter = styleVariant === 'dark_editorial';

  const containerStyle: React.CSSProperties =
    settings.footer_bg_color && settings.footer_bg_color !== '#091124'
      ? {
          backgroundColor: settings.footer_bg_color,
          color: settings.footer_text_color || '#f8fafc',
          borderColor: 'rgba(255,255,255,0.1)',
        }
      : styleVariant === 'brand_tint'
        ? {
            background: 'linear-gradient(155deg, var(--brand-700) 0%, #091124 100%)',
            color: settings.footer_text_color || '#f8fafc',
            borderColor: 'rgba(255,255,255,0.12)',
          }
        : styleVariant === 'surface'
          ? {
              backgroundColor: 'var(--bg-surface)',
              color: settings.footer_text_color || 'var(--text-primary)',
              borderColor: 'var(--border-subtle)',
            }
          : {
              background: 'linear-gradient(160deg, #070c18 0%, #0d1628 52%, #080f1d 100%)',
              color: settings.footer_text_color || '#f1f5f9',
              borderColor: 'rgba(255,255,255,0.08)',
            };

  const mutedColor =
    isDarkFooter || styleVariant === 'brand_tint' ? 'rgba(226, 232, 240, 0.72)' : 'var(--text-muted)';
  const subtleBorder =
    isDarkFooter || styleVariant === 'brand_tint' ? 'rgba(255, 255, 255, 0.10)' : 'var(--border-subtle)';
  const cardSurface =
    isDarkFooter || styleVariant === 'brand_tint' ? 'rgba(255, 255, 255, 0.04)' : 'var(--bg-muted)';

  const whatsappUrl = settings.footer_whatsapp
    ? settings.footer_whatsapp.startsWith('http')
      ? settings.footer_whatsapp
      : `https://wa.me/${settings.footer_whatsapp.replace(/[^\d]/g, '')}`
    : undefined;

  return (
    <footer
      aria-label="تذييل المتجر"
      className="relative mt-8 sm:mt-14 border-t overflow-hidden transition-colors"
      style={containerStyle}
    >
      {/* Subtle Top Luminous Accent Line */}
      <div
        aria-hidden="true"
        className="h-[2.5px] sm:h-[3px] w-full"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, var(--brand-500) 35%, var(--accent-secondary) 65%, transparent 100%)',
        }}
      />

      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 pt-5 pb-4 sm:pt-10 sm:pb-8 space-y-4 sm:space-y-8">
        {/* 1. Compact Identity + Quick Contact Strip */}
        <div
          className="rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 border flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-5"
          style={{ backgroundColor: cardSurface, borderColor: subtleBorder }}
        >
          <div className="space-y-1.5 sm:space-y-2.5 max-w-xl">
            <div className="flex items-center gap-2.5 sm:gap-3">
              {storeLogo ? (
                <img
                  src={storeLogo}
                  alt={storeName}
                  referrerPolicy="no-referrer"
                  className="h-7 sm:h-9 w-auto object-contain"
                />
              ) : (
                <div
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl flex items-center justify-center text-white font-display font-black text-sm sm:text-base shadow-md shrink-0"
                  style={{ backgroundColor: 'var(--brand-500)' }}
                >
                  م
                </div>
              )}
              <div className="min-w-0 flex items-center gap-2 flex-wrap">
                <div className="font-display font-black text-base sm:text-xl tracking-wide truncate">
                  {storeName}
                </div>
                <div
                  className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold"
                  style={{ color: 'var(--brand-500)' }}
                >
                  <BadgeCheck className="w-3.5 h-3.5" />
                  <span>موثّق على سلة</span>
                </div>
              </div>
            </div>

            <p
              className="text-[11px] sm:text-sm leading-relaxed line-clamp-2 sm:line-clamp-none"
              style={{ color: mutedColor }}
            >
              {settings.footer_tagline ||
                storeTagline ||
                'وجهتك المختارة لتفاصيل المنزل العصرية، القهوة المختصة، والإضاءة الفاخرة بتجربة تسوق سلسة ومضمونة.'}
            </p>
          </div>

          {/* Contact & Social Actions (compact single-row wrapping on Mobile) */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5 shrink-0">
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[34px] sm:min-h-[42px] px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl font-bold text-[11px] sm:text-xs text-white bg-emerald-600 hover:bg-emerald-500 transition-colors inline-flex items-center gap-1.5 sm:gap-2 shadow-sm whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>واتساب</span>
              </a>
            )}

            {settings.footer_phone && (
              <a
                href={`tel:${settings.footer_phone}`}
                className="min-h-[34px] sm:min-h-[42px] px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl border text-[11px] sm:text-xs font-bold inline-flex items-center gap-1 sm:gap-1.5 hover:opacity-85 transition-opacity whitespace-nowrap"
                style={{ borderColor: subtleBorder }}
              >
                <Phone className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span dir="ltr">{settings.footer_phone}</span>
              </a>
            )}

            {supportEmail && (
              <a
                href={`mailto:${supportEmail}`}
                aria-label={`البريد الإلكتروني ${supportEmail}`}
                className="min-h-[34px] sm:min-h-[42px] px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl border text-[11px] sm:text-xs font-bold inline-flex items-center gap-1 sm:gap-1.5 hover:opacity-85 transition-opacity whitespace-nowrap"
                style={{ borderColor: subtleBorder }}
              >
                <Mail className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span className="hidden sm:inline">{supportEmail}</span>
                <span className="sm:hidden">راسلنا</span>
              </a>
            )}

            {/* Social Badges */}
            <div className="flex items-center gap-1 sm:gap-1.5">
              {settings.footer_instagram && (
                <a
                  href={settings.footer_instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center hover:opacity-80 transition-opacity"
                  style={{ borderColor: subtleBorder }}
                >
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="2" width="20" height="20" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                  </svg>
                </a>
              )}
              {settings.footer_x && (
                <a
                  href={settings.footer_x}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="X"
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center hover:opacity-80 transition-opacity"
                  style={{ borderColor: subtleBorder }}
                >
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="currentColor">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>
              )}
              {settings.footer_tiktok && (
                <a
                  href={settings.footer_tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center hover:opacity-80 transition-opacity"
                  style={{ borderColor: subtleBorder }}
                >
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="currentColor">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2 6.34 6.34 0 0 0 9.49 21.54a6.34 6.34 0 0 0 6.34-6.34V8.8a8.18 8.18 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.23z" />
                  </svg>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* 2. 2-Column Compact Mobile Grid / 4-Column Desktop Grid */}
        <div
          className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-4 sm:gap-8 pb-4 sm:pb-7 border-b"
          style={{ borderColor: subtleBorder }}
        >
          {/* Quick Links */}
          <div className="space-y-2 sm:space-y-3">
            <h3 className="font-display font-extrabold text-xs sm:text-sm">روابط المتجر</h3>
            <ul className="space-y-1.5 sm:space-y-2 text-[11px] sm:text-[13px]" style={{ color: mutedColor }}>
              {menuItems.slice(0, 4).map((item) => (
                <li key={`foot-${item.id}`}>
                  <a
                    href={item.url}
                    onClick={(e) => handleNav(e, item.url)}
                    className="inline-flex items-center gap-1 sm:gap-1.5 hover:opacity-100 hover:underline transition-opacity"
                  >
                    <ArrowLeft className="w-2.5 h-2.5 sm:w-3 sm:h-3 opacity-60 shrink-0" />
                    <span className="truncate">{item.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Shopping Shortcuts */}
          <div className="space-y-2 sm:space-y-3">
            <h3 className="font-display font-extrabold text-xs sm:text-sm">خدمة المتسوق</h3>
            <ul className="space-y-1.5 sm:space-y-2 text-[11px] sm:text-[13px]" style={{ color: mutedColor }}>
              <li>
                <a
                  href="/categories"
                  onClick={(e) => handleNav(e, '/categories')}
                  className="hover:underline"
                >
                  أقسام المتجر
                </a>
              </li>
              <li>
                <a
                  href="#bestSellersSection"
                  onClick={(e) => handleNav(e, '#bestSellersSection')}
                  className="hover:underline"
                >
                  الأكثر مبيعاً
                </a>
              </li>
              <li>
                <a
                  href="#flashDealsSection"
                  onClick={(e) => handleNav(e, '#flashDealsSection')}
                  className="hover:underline"
                >
                  عروض الفلاش
                </a>
              </li>
              <li>
                <a
                  href="#faqSection"
                  onClick={(e) => handleNav(e, '#faqSection')}
                  className="hover:underline"
                >
                  الأسئلة الشائعة
                </a>
              </li>
            </ul>
          </div>

          {/* Store Promises */}
          <div className="space-y-2 sm:space-y-3">
            <h3 className="font-display font-extrabold text-xs sm:text-sm">مزايا التسوق</h3>
            <div className="space-y-1.5 sm:space-y-2.5 text-[11px] sm:text-xs">
              <div className="flex items-start gap-1.5 sm:gap-2.5" style={{ color: mutedColor }}>
                <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>أصالة مضمونة 100%</span>
              </div>
              <div className="flex items-start gap-1.5 sm:gap-2.5" style={{ color: mutedColor }}>
                <Truck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-400 shrink-0 mt-0.5" />
                <span>
                  شحن مجاني فوق{' '}
                  <strong className="font-display">
                    {formatMoney(settings.free_shipping_threshold || 299)}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          {/* Official CR & VAT Registration */}
          {settings.footer_show_cr_vat !== false && (
            <div className="space-y-2 sm:space-y-3">
              <h3 className="font-display font-extrabold text-xs sm:text-sm">التوثيق والضريبة</h3>
              <div
                className="rounded-xl sm:rounded-2xl p-2.5 sm:p-3.5 border space-y-1.5 sm:space-y-2 text-[10.5px] sm:text-xs"
                style={{ backgroundColor: cardSurface, borderColor: subtleBorder, color: mutedColor }}
              >
                {crNumber && (
                  <div className="flex items-center justify-between gap-1.5">
                    <span>السجل</span>
                    <span className="font-display font-bold tabular-nums">{crNumber}</span>
                  </div>
                )}
                {vatNumber && (
                  <div className="flex items-center justify-between gap-1.5">
                    <span>الضريبي</span>
                    <span className="font-display font-bold tabular-nums truncate">{vatNumber}</span>
                  </div>
                )}
                <div
                  className="pt-1.5 border-t flex items-center gap-1 text-[10px] sm:text-[11px] font-bold text-emerald-400"
                  style={{ borderColor: subtleBorder }}
                >
                  <BadgeCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                  <span className="truncate">المركز السعودي للأعمال</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 3. Supported Real Payment Methods Strip */}
        {settings.footer_show_payments !== false && (
          <div
            className="pb-4 sm:pb-7 border-b flex flex-col md:flex-row md:items-center justify-between gap-2.5 sm:gap-4"
            style={{ borderColor: subtleBorder }}
          >
            <div className="space-y-0.5 shrink-0">
              <h3 className="font-display font-extrabold text-xs sm:text-sm">
                وسائل الدفع الآمنة المعتمدة
              </h3>
              <p className="hidden sm:block text-[11px]" style={{ color: mutedColor }}>
                تشفير كامل وعمليات دفع موثوقة أو تقسيط بدون فوائد
              </p>
            </div>

            <PaymentMethodBadges settings={settings} />
          </div>
        )}

        {/* 4. Compact Bottom Copyright & Scroll-to-Top */}
        <div
          className="flex flex-row items-center justify-between gap-2 text-[10.5px] sm:text-xs"
          style={{ color: mutedColor }}
        >
          <span className="truncate">
            {settings.footer_copyright_text ||
              `© ${new Date().getFullYear()} ${storeName} • جميع الحقوق محفوظة`}
          </span>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="العودة لأعلى الصفحة"
            className="min-h-[30px] sm:min-h-[36px] px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-lg sm:rounded-xl border text-[10.5px] sm:text-[11px] font-bold inline-flex items-center gap-1 hover:opacity-85 transition-opacity cursor-pointer shrink-0 whitespace-nowrap"
            style={{ borderColor: subtleBorder }}
          >
            <span>الأعلى</span>
            <ArrowUp className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
