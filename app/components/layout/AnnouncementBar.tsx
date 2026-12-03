import React, { useState } from 'react';
import { useSumuStore } from '../../services/sallaBridge';

export const AnnouncementBar: React.FC = () => {
  const { settings, ui } = useSumuStore();
  const [isPaused, setIsPaused] = useState(false);

  const items = settings.announcement_items?.length
    ? settings.announcement_items
    : [{ text: settings.announcement_static_text, link: settings.announcement_static_link }];

  if (!settings.announcement_enabled) {
    return null;
  }

  const heightClass = settings.announcement_height === 'slim' ? 'h-9' : 'h-[30px]';
  const bgColor = settings.announcement_bg_color || '#091124';
  const textColor = settings.announcement_text_color || '#ffffff';
  const tickerDuration = `${Math.max(8, settings.announcement_ticker_speed || 24)}s`;
  const fontWeightClass = settings.announcement_font_weight === 'normal' ? 'font-normal' : 'font-bold';

  const handleLinkClick = (e: React.MouseEvent, link?: string) => {
    if (!link) return;
    if (link.startsWith('/')) {
      e.preventDefault();
      ui.navigate(link);
    }
  };

  if (settings.announcement_mode === 'static') {
    const content = (
      <span className={`truncate px-3 ${fontWeightClass} tracking-normal text-[11px] sm:text-xs`}>
        {settings.announcement_static_text}
      </span>
    );

    return (
      <div
        role="region"
        aria-label="شريط الإعلانات العلوي"
        className={`relative z-50 w-full ${heightClass} flex items-center justify-center border-b border-white/10 px-3 overflow-hidden`}
        style={{ backgroundColor: bgColor, color: textColor }}
      >
        {settings.announcement_static_link ? (
          <a
            href={settings.announcement_static_link}
            onClick={(e) => handleLinkClick(e, settings.announcement_static_link)}
            className="max-w-7xl mx-auto flex items-center justify-center hover:opacity-85 transition-opacity truncate"
          >
            {content}
          </a>
        ) : (
          <div className="max-w-7xl mx-auto flex items-center justify-center truncate">{content}</div>
        )}
      </div>
    );
  }

  // Uniform steady RTL Ticker Mode (fixed consistent font weight across all items so width/style never fluctuates)
  const repeatedItems = [...items, ...items, ...items, ...items, ...items, ...items];

  return (
    <div
      role="region"
      aria-label="شريط الأخبار والإعلانات المتحرك"
      onMouseEnter={() => settings.announcement_pause_on_hover && setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => settings.announcement_pause_on_hover && setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
      onTouchCancel={() => setIsPaused(false)}
      className={`sumu-ticker-wrapper relative z-50 w-full ${heightClass} flex items-center border-b border-white/10 overflow-hidden select-none`}
      style={{ backgroundColor: bgColor, color: textColor }}
    >
      <div
        className={`sumu-ticker-track items-center ${settings.announcement_pause_on_hover ? 'pause-on-hover' : ''}`}
        style={
          {
            '--ticker-duration': tickerDuration,
            animationPlayState: isPaused ? 'paused' : undefined,
          } as React.CSSProperties
        }
      >
        {repeatedItems.map((item, idx) => {
          const inner = (
            <span
              className={`inline-flex items-center gap-2 px-6 text-[11px] sm:text-xs whitespace-nowrap opacity-100 ${fontWeightClass}`}
            >
              {item.badge && (
                <span className={`px-1.5 py-0.5 rounded bg-white/15 text-[10px] ${fontWeightClass}`}>
                  {item.badge}
                </span>
              )}
              <span>{item.text}</span>
              <span aria-hidden="true" className="opacity-35 pr-4">
                •
              </span>
            </span>
          );

          return item.link ? (
            <a
              key={`${idx}-${item.text}`}
              href={item.link}
              onClick={(e) => handleLinkClick(e, item.link)}
              className="hover:underline focus:outline-none focus-visible:underline"
            >
              {inner}
            </a>
          ) : (
            <div key={`${idx}-${item.text}`}>{inner}</div>
          );
        })}
      </div>
    </div>
  );
};
