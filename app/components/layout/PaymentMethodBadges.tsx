import React from 'react';
import type { SumuThemeSettings } from '../../types/sumu';

interface PaymentMethodBadgesProps {
  settings: SumuThemeSettings;
}

export const PaymentMethodBadges: React.FC<PaymentMethodBadgesProps> = ({ settings }) => {
  const showMada = settings.footer_pay_mada !== false;
  const showApple = settings.footer_pay_apple !== false;
  const showVisa = settings.footer_pay_visa !== false;
  const showMastercard = settings.footer_pay_mastercard !== false;
  const showTabby = settings.footer_pay_tabby !== false;
  const showTamara = settings.footer_pay_tamara !== false;
  const showStcPay = settings.footer_pay_stcpay !== false;
  const showCod = settings.footer_pay_cod !== false;

  const badgeShell =
    'h-8 sm:h-11 px-2 sm:px-3 rounded-lg sm:rounded-xl bg-white border border-slate-200/85 shadow-xs flex items-center justify-center shrink-0 transition-transform hover:-translate-y-0.5';

  return (
    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5" aria-label="وسائل الدفع المعتمدة">
      {/* mada — مدى */}
      {showMada && (
        <div className={badgeShell} title="مدى - mada">
          <svg viewBox="0 0 112 34" className="h-5 w-auto" role="img" aria-label="مدى mada">
            <rect x="2" y="7" width="11" height="19" rx="2.5" fill="#00A7E1" />
            <rect x="16" y="7" width="11" height="19" rx="2.5" fill="#78BE20" />
            <text
              x="34"
              y="22.5"
              fill="#0F172A"
              fontFamily="Tajawal, Arial, sans-serif"
              fontSize="14"
              fontWeight="800"
              letterSpacing="-0.2"
            >
              mada
            </text>
            <text
              x="84"
              y="22"
              fill="#00A7E1"
              fontFamily="Tajawal, Arial, sans-serif"
              fontSize="12.5"
              fontWeight="800"
            >
              مدى
            </text>
          </svg>
        </div>
      )}

      {/* Apple Pay */}
      {showApple && (
        <div
          className="h-8 sm:h-11 px-2.5 sm:px-3.5 rounded-lg sm:rounded-xl bg-black border border-white/15 shadow-xs flex items-center justify-center shrink-0 transition-transform hover:-translate-y-0.5"
          title="Apple Pay"
        >
          <svg viewBox="0 0 88 30" className="h-[19px] w-auto" role="img" aria-label="Apple Pay">
            <path
              d="M17.6 10.6c-.9 1.1-2.3 1.9-3.6 1.8-.2-1.4.5-2.9 1.3-3.8.9-1 2.4-1.8 3.6-1.9.2 1.5-.4 2.9-1.3 3.9zm1.3 2c-2-.1-3.7 1.1-4.6 1.1-1 0-2.4-1.1-4-1-2 .1-3.9 1.2-5 3-2.1 3.7-.6 9.1 1.5 12.1 1 1.5 2.2 3.1 3.8 3 1.5-.1 2.1-1 4-1 1.8 0 2.4 1 4 1 1.7 0 2.7-1.5 3.7-3 1.2-1.7 1.6-3.4 1.7-3.5-.1-.1-3.2-1.2-3.2-4.8 0-3 2.5-4.4 2.6-4.5-1.4-2.1-3.7-2.4-4.5-2.4z"
              fill="#FFFFFF"
            />
            <text
              x="31"
              y="22.5"
              fill="#FFFFFF"
              fontFamily="-apple-system, BlinkMacSystemFont, Arial, sans-serif"
              fontSize="17"
              fontWeight="600"
              letterSpacing="-0.4"
            >
              Pay
            </text>
          </svg>
        </div>
      )}

      {/* Visa */}
      {showVisa && (
        <div className={badgeShell} title="Visa">
          <svg viewBox="0 0 76 26" className="h-[18px] w-auto" role="img" aria-label="Visa">
            <path
              d="M29.4 4.2l-4.5 17.6h-4.7L24.7 4.2h4.7zm19.9 11.4l2.5-6.9 1.4 6.9h-3.9zm5.2 6.2h4.3L55.1 4.2h-4c-1 0-1.9.6-2.2 1.4l-7.9 16.2h4.9l1-2.7h6l.6 2.7zm-12.1-5.8c0-4.7-6.4-4.9-6.4-7 0-.6.6-1.3 1.9-1.5.7-.1 2.5-.2 4.6.8l.8-3.8c-1.1-.4-2.6-.8-4.4-.8-4.7 0-8 2.5-8 6 0 2.6 2.3 4.1 4.1 5 1.8.9 2.4 1.5 2.4 2.3 0 1.2-1.5 1.8-2.8 1.8-2.3 0-3.7-.6-4.8-1.1l-.8 3.9c1.1.5 3.1 1 5.1 1 5 .1 8.3-2.4 8.3-6.6zM17.3 4.2L9.7 21.8H4.7L1 7.7C.8 6.8.6 6.5-.1 6.1-1.3 5.5-3.2 4.9-4.9 4.5l.1-.3h8c1 0 2 .7 2.2 1.9l2 10.5 4.9-12.4h5z"
              transform="translate(8,0)"
              fill="#1434CB"
            />
          </svg>
        </div>
      )}

      {/* Mastercard */}
      {showMastercard && (
        <div className={badgeShell} title="Mastercard">
          <svg viewBox="0 0 60 36" className="h-6 w-auto" role="img" aria-label="Mastercard">
            <circle cx="22" cy="18" r="12" fill="#EB001B" />
            <circle cx="38" cy="18" r="12" fill="#F79E1B" fillOpacity="0.92" />
            <path
              d="M30 8.5a12 12 0 0 0 0 19 12 12 0 0 0 0-19z"
              fill="#FF5F00"
            />
          </svg>
        </div>
      )}

      {/* Tabby — تابي */}
      {showTabby && (
        <div
          className="h-8 sm:h-11 px-2.5 sm:px-3.5 rounded-lg sm:rounded-xl bg-[#3BFF9D] border border-[#22d97e] shadow-xs flex items-center justify-center shrink-0 transition-transform hover:-translate-y-0.5"
          title="تابي - Tabby"
        >
          <svg viewBox="0 0 84 28" className="h-[18px] w-auto" role="img" aria-label="tabby تابي">
            <text
              x="4"
              y="20.5"
              fill="#111827"
              fontFamily="Arial, sans-serif"
              fontSize="18"
              fontWeight="900"
              letterSpacing="-0.6"
            >
              tabby
            </text>
            <circle cx="71" cy="14" r="4" fill="#111827" />
          </svg>
        </div>
      )}

      {/* Tamara — تمارا */}
      {showTamara && (
        <div
          className="h-8 sm:h-11 px-2.5 sm:px-3.5 rounded-lg sm:rounded-xl border border-rose-200/80 shadow-xs flex items-center justify-center shrink-0 transition-transform hover:-translate-y-0.5"
          style={{
            background: 'linear-gradient(135deg, #fff4ec 0%, #fde7f3 55%, #ede9fe 100%)',
          }}
          title="تمارا - Tamara"
        >
          <svg viewBox="0 0 92 28" className="h-[18px] w-auto" role="img" aria-label="tamara تمارا">
            <circle cx="10" cy="14" r="5" fill="#FF7A59" />
            <circle cx="17" cy="14" r="3.5" fill="#A855F7" fillOpacity="0.85" />
            <text
              x="25"
              y="19.5"
              fill="#1E1B4B"
              fontFamily="Arial, sans-serif"
              fontSize="15.5"
              fontWeight="800"
              letterSpacing="-0.4"
            >
              tamara
            </text>
          </svg>
        </div>
      )}

      {/* STC Pay */}
      {showStcPay && (
        <div
          className="h-8 sm:h-11 px-2.5 sm:px-3.5 rounded-lg sm:rounded-xl bg-[#4F008C] border border-[#6c1fb0] shadow-xs flex items-center justify-center shrink-0 transition-transform hover:-translate-y-0.5"
          title="STC Pay"
        >
          <svg viewBox="0 0 94 28" className="h-[18px] w-auto" role="img" aria-label="stc pay">
            <text
              x="4"
              y="20"
              fill="#FFFFFF"
              fontFamily="Arial, sans-serif"
              fontSize="17"
              fontWeight="900"
              letterSpacing="-0.4"
            >
              stc
            </text>
            <rect x="37" y="5" width="49" height="18" rx="5" fill="#FF375E" />
            <text
              x="44"
              y="18.5"
              fill="#FFFFFF"
              fontFamily="Arial, sans-serif"
              fontSize="13.5"
              fontWeight="800"
            >
              pay
            </text>
          </svg>
        </div>
      )}

      {/* Cash on Delivery — الدفع عند الاستلام */}
      {showCod && (
        <div className={badgeShell} title="الدفع عند الاستلام">
          <div className="flex items-center gap-1.5 text-slate-900">
            <svg viewBox="0 0 24 24" className="w-4 h-4 text-emerald-600 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.1">
              <rect x="2" y="6" width="20" height="12" rx="2" />
              <circle cx="12" cy="12" r="2.5" />
              <path d="M6 12h.01M18 12h.01" />
            </svg>
            <span className="font-display font-extrabold text-[11px] whitespace-nowrap">
              عند الاستلام
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
