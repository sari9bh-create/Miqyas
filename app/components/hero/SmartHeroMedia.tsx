import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Volume2,
  VolumeX,
  ArrowLeft,
  ShieldCheck,
  Truck,
  Star,
  Heart,
  X,
} from 'lucide-react';
import { useSumuStore } from '../../services/sallaBridge';
import type { SumuHeroSlideConfig } from '../../types/sumu';
import {
  analyzeElementTopLuminance,
  analyzeImageUrlTopLuminance,
} from '../../utils/heroLuminance';

function useReducedMotionAndSaveData() {
  const [constrained, setConstrained] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const conn = (navigator as unknown as { connection?: { saveData?: boolean; effectiveType?: string } })
      .connection;

    const evaluate = () => {
      const reduced = Boolean(mq?.matches);
      const saveData =
        Boolean(conn?.saveData) || conn?.effectiveType === '2g' || conn?.effectiveType === 'slow-2g';
      setConstrained(reduced || saveData);
    };

    evaluate();
    mq?.addEventListener?.('change', evaluate);
    return () => mq?.removeEventListener?.('change', evaluate);
  }, []);

  return constrained;
}

function useIsMobileViewport() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return isMobile;
}

interface HeroSlideMediaProps {
  slide: SumuHeroSlideConfig;
  isActive: boolean;
  isMuted: boolean;
  isMobile: boolean;
  saveDataOrReducedMotion: boolean;
  onToggleSound: () => void;
  onVideoElementChange?: (el: HTMLVideoElement | null, playingVideo: boolean) => void;
  onAspectDetected?: (ratio: number) => void;
}

const HeroSlideMedia: React.FC<HeroSlideMediaProps> = ({
  slide,
  isActive,
  isMuted,
  isMobile,
  saveDataOrReducedMotion,
  onToggleSound,
  onVideoElementChange,
  onAspectDetected,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [delayPassed, setDelayPassed] = useState(false);

  const posterSrc = isMobile && slide.mobile_image ? slide.mobile_image : slide.image;
  const videoSrc = isMobile && slide.video_mobile_url ? slide.video_mobile_url : slide.video_desktop_url;
  const shouldAttemptVideo =
    !saveDataOrReducedMotion &&
    !videoFailed &&
    Boolean(videoSrc) &&
    (slide.media_mode === 'video' || slide.media_mode === 'image_and_video');

  useEffect(() => {
    if (!isActive || !shouldAttemptVideo) {
      setDelayPassed(false);
      return;
    }

    if (
      slide.media_mode === 'video' ||
      slide.image_and_video_behavior === 'poster_for_video' ||
      (slide.transition_delay_sec || 0) <= 0
    ) {
      setDelayPassed(true);
      return;
    }

    setDelayPassed(false);
    const timer = window.setTimeout(() => {
      setDelayPassed(true);
    }, slide.transition_delay_sec * 1000);

    return () => window.clearTimeout(timer);
  }, [
    isActive,
    shouldAttemptVideo,
    slide.media_mode,
    slide.image_and_video_behavior,
    slide.transition_delay_sec,
  ]);

  useEffect(() => {
    setVideoFailed(false);
    setVideoReady(false);
    const vid = videoRef.current;
    if (!vid || !videoSrc) return;
    if (vid.readyState >= 2) {
      setVideoReady(true);
      if (vid.videoWidth && vid.videoHeight) {
        onAspectDetected?.(vid.videoWidth / vid.videoHeight);
      }
    } else {
      vid.load();
    }
  }, [videoSrc, onAspectDetected]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !shouldAttemptVideo) return;

    vid.muted = isMuted;
    if (isActive && delayPassed) {
      const playPromise = vid.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Autoplay blocked by browser power policy; poster stays cleanly visible
        });
      }
    } else {
      vid.pause();
    }
  }, [isActive, delayPassed, isMuted, shouldAttemptVideo, videoSrc]);

  const showVideoLayer = shouldAttemptVideo && delayPassed && videoReady;

  useEffect(() => {
    if (!isActive) return;
    onVideoElementChange?.(videoRef.current, showVideoLayer);
  }, [isActive, showVideoLayer, onVideoElementChange]);

  const objectPosStyle: React.CSSProperties = {
    objectPosition:
      slide.video_position === 'top'
        ? 'center top'
        : slide.video_position === 'bottom'
          ? 'center bottom'
          : 'center center',
  };

  const transitionMs = slide.transition_duration_ms || 650;

  return (
    <div className="absolute inset-0 bg-slate-950 flex items-center justify-center">
      {posterSrc ? (
        <img
          src={posterSrc}
          alt={slide.title}
          referrerPolicy="no-referrer"
          crossOrigin={posterSrc.startsWith('http') ? 'anonymous' : undefined}
          onLoad={(e) => {
            const img = e.currentTarget;
            if (img.naturalWidth && img.naturalHeight) {
              onAspectDetected?.(img.naturalWidth / img.naturalHeight);
            }
          }}
          className="w-full h-full object-contain transition-opacity"
          style={{
            ...objectPosStyle,
            transitionDuration: `${transitionMs}ms`,
            opacity: showVideoLayer ? 0 : 1,
          }}
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950" />
      )}

      {shouldAttemptVideo && (
        <video
          ref={videoRef}
          src={videoSrc}
          poster={posterSrc || undefined}
          crossOrigin={videoSrc?.startsWith('http') ? 'anonymous' : undefined}
          playsInline
          autoPlay
          muted={isMuted}
          loop={slide.video_loop}
          preload="auto"
          onLoadedMetadata={(e) => {
            const v = e.currentTarget;
            if (v.videoWidth && v.videoHeight) {
              onAspectDetected?.(v.videoWidth / v.videoHeight);
            }
          }}
          onLoadedData={() => setVideoReady(true)}
          onCanPlay={() => setVideoReady(true)}
          onPlaying={() => setVideoReady(true)}
          onError={() => setVideoFailed(true)}
          className="absolute inset-0 w-full h-full object-contain transition-opacity pointer-events-none"
          style={{
            ...objectPosStyle,
            transitionDuration: `${transitionMs}ms`,
            opacity: showVideoLayer ? 1 : 0,
          }}
        />
      )}

      {shouldAttemptVideo && slide.video_show_sound_toggle && (
        <button
          type="button"
          onClick={onToggleSound}
          aria-label={isMuted ? 'تشغيل صوت الفيديو' : 'كتم صوت الفيديو'}
          className="absolute bottom-2.5 left-2.5 sm:bottom-5 sm:left-6 z-30 w-7 h-7 sm:w-10 sm:h-10 rounded-full bg-black/50 hover:bg-black/75 text-white backdrop-blur-md border border-white/25 flex items-center justify-center transition-all cursor-pointer"
        >
          {isMuted ? (
            <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          ) : (
            <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          )}
        </button>
      )}
    </div>
  );
};

type HeroTrustKey = 'authenticity' | 'shipping' | 'rating';

export const SmartHeroMedia: React.FC = () => {
  const {
    heroConfig,
    heroHeaderTone,
    setHeroHeaderTone,
    settings,
    products,
    reviews,
    formatMoney,
    ui,
  } = useSumuStore();
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [isUserInteracting, setIsUserInteracting] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [slideAspects, setSlideAspects] = useState<Record<number, number>>({});
  const [activeTrustKey, setActiveTrustKey] = useState<HeroTrustKey | null>(null);
  const [likedStore, setLikedStore] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('sumu_store_liked') === '1';
    } catch {
      return false;
    }
  });
  const [heartBurstId, setHeartBurstId] = useState<number>(0);
  const [showHeartBurst, setShowHeartBurst] = useState(false);
  const trustBarRef = useRef<HTMLDivElement | null>(null);
  const activeVideoRef = useRef<{ el: HTMLVideoElement | null; playing: boolean }>({
    el: null,
    playing: false,
  });

  const isMobile = useIsMobileViewport();
  const saveDataOrReducedMotion = useReducedMotionAndSaveData();

  const slides = useMemo(() => heroConfig.slides || [], [heroConfig.slides]);
  const slideCount = slides.length;
  const safeIndex = slideCount > 0 ? activeSlideIdx % slideCount : 0;
  const activeSlide = slides[safeIndex];
  const activeAspect = slideAspects[safeIndex] || 16 / 9;

  const avgRating = useMemo(() => {
    if (reviews.length === 0) return '4.9';
    return (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1);
  }, [reviews]);

  useEffect(() => {
    if (!activeTrustKey) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveTrustKey(null);
    };
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      if (trustBarRef.current && !trustBarRef.current.contains(e.target as Node)) {
        setActiveTrustKey(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
    };
  }, [activeTrustKey]);

  useEffect(() => {
    if (!showHeartBurst) return;
    const timer = window.setTimeout(() => setShowHeartBurst(false), 960);
    return () => window.clearTimeout(timer);
  }, [showHeartBurst, heartBurstId]);

  const handleToggleStoreLike = () => {
    setLikedStore((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('sumu_store_liked', next ? '1' : '0');
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
    setActiveTrustKey(null);
    setHeartBurstId((id) => id + 1);
    setShowHeartBurst(true);
  };

  useEffect(() => {
    if (
      !heroConfig.hero_enabled ||
      !heroConfig.hero_autoplay ||
      slideCount <= 1 ||
      (heroConfig.hero_pause_on_interact && isUserInteracting)
    ) {
      return;
    }

    const intervalMs = Math.max(3000, heroConfig.hero_autoplay_speed || 7000);
    const timer = window.setInterval(() => {
      setActiveSlideIdx((prev) => (prev + 1) % slideCount);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [
    heroConfig.hero_enabled,
    heroConfig.hero_autoplay,
    heroConfig.hero_autoplay_speed,
    heroConfig.hero_pause_on_interact,
    isUserInteracting,
    slideCount,
  ]);

  useEffect(() => {
    if (!activeSlide || !setHeroHeaderTone) return;
    let cancelled = false;

    const posterSrc = isMobile && activeSlide.mobile_image ? activeSlide.mobile_image : activeSlide.image;
    const overlayPct = activeSlide.overlay_opacity ?? 48;

    void analyzeImageUrlTopLuminance(posterSrc, overlayPct).then((tone) => {
      if (!cancelled) {
        setHeroHeaderTone(tone);
      }
    });

    const interval = window.setInterval(() => {
      const { el, playing } = activeVideoRef.current;
      if (!el || !playing || el.readyState < 2) return;
      const vidTone = analyzeElementTopLuminance(el, overlayPct);
      setHeroHeaderTone(vidTone);
    }, 600);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [activeSlide, isMobile, setHeroHeaderTone]);

  if (!heroConfig.hero_enabled || slideCount === 0) {
    return null;
  }

  const maxViewportCap =
    heroConfig.hero_height === 'compact'
      ? '72vh'
      : heroConfig.hero_height === 'cinematic'
        ? '92vh'
        : '86vh';

  const handleLink = (e: React.MouseEvent, url?: string) => {
    if (!url) return;
    if (url.startsWith('/')) {
      e.preventDefault();
      ui.navigate(url);
    } else if (url.startsWith('#')) {
      e.preventDefault();
      document.querySelector(url)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const showTrustIcons = settings.hero_trust_badges_enabled !== false;

  const trustDetails: Record<
    HeroTrustKey,
    { title: string; subtitle: string; icon: React.ReactNode; actionLabel?: string; actionHref?: string }
  > = {
    authenticity: {
      title: settings.hero_trust_authenticity_label || 'ضمان الأصالة 100%',
      subtitle: `جميع منتجاتنا أصلية ومضمونة بالكامل (${products.length} منتج متوفر حالياً في المتجر).`,
      icon: <ShieldCheck className="w-5 h-5 text-emerald-500 shrink-0" />,
      actionLabel: 'تصفح المنتجات',
      actionHref: '#catalogSection',
    },
    shipping: {
      title: settings.hero_trust_shipping_label || 'شحن سريع ومجاني',
      subtitle: `توصيل موثوق وسريع لجميع المناطق، وشحن مجاني للطلبات فوق ${formatMoney(
        settings.free_shipping_threshold || 299,
      )}.`,
      icon: <Truck className="w-5 h-5 text-sky-500 shrink-0" />,
      actionLabel: 'اكتشف العروض',
      actionHref: '#flashDealsSection',
    },
    rating: {
      title: `${settings.hero_trust_rating_label || 'تقييم العملاء'} ${avgRating} / 5`,
      subtitle: `تقييمات موثقة من عملاء المتجر (${reviews.length > 0 ? `${reviews.length} تقييمات حديثة` : 'تقييم مرتفع'}).`,
      icon: <Star className="w-5 h-5 fill-amber-400 text-amber-400 shrink-0" />,
      actionLabel: 'قراءة آراء العملاء',
      actionHref: '#reviewsSection',
    },
  };

  const activeTrustInfo = activeTrustKey ? trustDetails[activeTrustKey] : null;

  return (
    <>
      {/* Proportional Zero-Crop Hero Container: height scales automatically with exact media Aspect Ratio across Desktop, Tablet & Mobile */}
      <section
        id="sumuHeroSection"
        aria-label="البنر الرئيسي الذكي"
        onMouseEnter={() => setIsUserInteracting(true)}
        onMouseLeave={() => setIsUserInteracting(false)}
        onTouchStart={() => setIsUserInteracting(true)}
        style={{
          aspectRatio: String(activeAspect),
          maxHeight: maxViewportCap,
        }}
        className="relative w-full bg-slate-950 group"
      >

        {slides.map((slide, idx) => {
          const isActive = idx === safeIndex;

          const alignmentWrapperClass =
            slide.text_alignment === 'center'
              ? 'items-center text-center mx-auto'
              : slide.text_alignment === 'end'
                ? 'items-end text-left mr-auto'
                : 'items-start text-right ml-auto';

          return (
            <div
              key={slide.id || idx}
              aria-hidden={!isActive}
              className={`absolute inset-0 overflow-hidden transition-opacity duration-700 ${
                isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              <HeroSlideMedia
                slide={slide}
                isActive={isActive}
                isMuted={isMuted}
                isMobile={isMobile}
                saveDataOrReducedMotion={saveDataOrReducedMotion}
                onToggleSound={() => setIsMuted((m) => !m)}
                onAspectDetected={(ratio) => {
                  if (Number.isFinite(ratio) && ratio > 0.25 && ratio < 4) {
                    setSlideAspects((prev) =>
                      prev[idx] === ratio ? prev : { ...prev, [idx]: ratio },
                    );
                  }
                }}
                onVideoElementChange={(el, playing) => {
                  if (isActive) {
                    activeVideoRef.current = { el, playing };
                  }
                }}
              />

              {/* Pure Unfiltered Hero Media Overlay Copy (zero scrim/tint/shine over the promotional video) */}
              <div className="relative z-20 h-full max-w-7xl mx-auto px-3 sm:px-8 flex flex-col justify-end pb-2.5 sm:pb-12">
                <div
                  className={`max-w-[82%] sm:max-w-2xl text-white flex flex-col space-y-1 sm:space-y-3 ${alignmentWrapperClass}`}
                >
                  {slide.badge && (
                    <p className="text-[9px] sm:text-sm font-bold text-amber-300 tracking-wide truncate max-w-full leading-tight [text-shadow:0_2px_10px_rgba(0,0,0,0.85)]">
                      {slide.badge}
                    </p>
                  )}

                  <h1
                    className="font-display font-black text-white leading-[1.18] line-clamp-1 sm:line-clamp-2 [text-shadow:0_2px_14px_rgba(0,0,0,0.9),0_1px_3px_rgba(0,0,0,0.95)]"
                    style={{ fontSize: 'clamp(0.92rem, 2.3vw + 0.35rem, 2.65rem)' }}
                  >
                    {slide.title}
                  </h1>

                  {slide.subtitle && (
                    <p className="text-[9.5px] sm:text-base text-white max-w-xl line-clamp-1 sm:line-clamp-3 leading-[1.35] sm:leading-relaxed [text-shadow:0_2px_12px_rgba(0,0,0,0.9),0_1px_3px_rgba(0,0,0,0.95)]">
                      {slide.subtitle}
                    </p>
                  )}

                  <div className="pt-0.5 sm:pt-1.5 flex flex-wrap items-center gap-1.5 sm:gap-3">
                    {slide.primary_cta_text && (
                      <a
                        href={slide.primary_cta_url || '/products'}
                        onClick={(e) => handleLink(e, slide.primary_cta_url || '/products')}
                        className="min-h-[26px] sm:min-h-[44px] px-2.5 py-1 sm:px-6 sm:py-3 rounded-lg sm:rounded-xl font-bold text-[9.5px] sm:text-sm text-slate-950 bg-white hover:bg-amber-100 active:scale-[0.98] transition-all inline-flex items-center gap-1 sm:gap-2 shadow-lg whitespace-nowrap shrink-0"
                      >
                        <span>{slide.primary_cta_text}</span>
                        <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4" />
                      </a>
                    )}

                    {slide.secondary_cta_text && (
                      <a
                        href={slide.secondary_cta_url || '/videos'}
                        onClick={(e) => handleLink(e, slide.secondary_cta_url || '/videos')}
                        className="min-h-[26px] sm:min-h-[44px] px-2.5 py-1 sm:px-6 sm:py-3 rounded-lg sm:rounded-xl font-bold text-[9.5px] sm:text-sm text-white backdrop-blur-md bg-white/15 border border-white/30 hover:bg-white/25 transition-all inline-flex items-center whitespace-nowrap shrink-0"
                      >
                        {slide.secondary_cta_text}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Slide Controls */}
        {slideCount > 1 && (
          <>
            <button
              type="button"
              onClick={() => setActiveSlideIdx((prev) => (prev - 1 + slideCount) % slideCount)}
              aria-label="الشريحة السابقة"
              className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-black/45 hover:bg-black/70 text-white backdrop-blur-md items-center justify-center transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setActiveSlideIdx((prev) => (prev + 1) % slideCount)}
              aria-label="الشريحة التالية"
              className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-black/45 hover:bg-black/70 text-white backdrop-blur-md items-center justify-center transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="absolute bottom-2.5 left-11 sm:bottom-5 sm:left-20 z-30 flex items-center gap-1.5 sm:gap-2">
              {slides.map((s, idx) => (
                <button
                  key={`dot-${s.id || idx}`}
                  type="button"
                  aria-label={`الانتقال إلى الشريحة ${idx + 1}`}
                  onClick={() => setActiveSlideIdx(idx)}
                  className={`h-1 sm:h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === safeIndex ? 'w-5 sm:w-7 bg-white' : 'w-1.5 sm:w-2 bg-white/45 hover:bg-white/75'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </section>

      {/* Frameless Trust & Like Icons directly below the Hero video at the Left Corner */}
      {showTrustIcons && (
        <div ref={trustBarRef} className="relative max-w-7xl mx-auto px-3.5 sm:px-6 pt-2.5">
          <div className="flex items-center justify-end gap-4 sm:gap-5">
            <button
              type="button"
              onClick={() =>
                setActiveTrustKey((k) => (k === 'authenticity' ? null : 'authenticity'))
              }
              aria-expanded={activeTrustKey === 'authenticity'}
              aria-label="ضمان الأصالة"
              title="ضمان الأصالة"
              className="p-1 inline-flex items-center justify-center transition-transform hover:scale-110 active:scale-95 cursor-pointer"
            >
              <ShieldCheck className="w-[18px] h-[18px] sm:w-5 sm:h-5 text-emerald-500" />
            </button>

            <button
              type="button"
              onClick={() => setActiveTrustKey((k) => (k === 'shipping' ? null : 'shipping'))}
              aria-expanded={activeTrustKey === 'shipping'}
              aria-label="شحن سريع"
              title="شحن سريع"
              className="p-1 inline-flex items-center justify-center transition-transform hover:scale-110 active:scale-95 cursor-pointer"
            >
              <Truck className="w-[18px] h-[18px] sm:w-5 sm:h-5 text-sky-500" />
            </button>

            <button
              type="button"
              onClick={() => setActiveTrustKey((k) => (k === 'rating' ? null : 'rating'))}
              aria-expanded={activeTrustKey === 'rating'}
              aria-label={`تقييم المتجر ${avgRating}`}
              title={`تقييم ${avgRating}/5`}
              className="p-1 inline-flex items-center gap-1 text-xs sm:text-sm font-display font-extrabold transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              style={{ color: 'var(--text-primary)' }}
            >
              <Star className="w-[18px] h-[18px] sm:w-5 sm:h-5 fill-amber-400 text-amber-400" />
              <span className="tabular-nums">{avgRating}</span>
            </button>

            {settings.hero_trust_like_enabled !== false && (
              <button
                type="button"
                onClick={handleToggleStoreLike}
                aria-pressed={likedStore}
                aria-label="الإعجاب بالمتجر"
                title="إعجاب بالمتجر"
                className="p-1 inline-flex items-center justify-center transition-transform hover:scale-110 active:scale-90 cursor-pointer"
                style={{ color: likedStore ? '#f43f5e' : 'var(--text-secondary)' }}
              >
                <Heart
                  className={`w-[18px] h-[18px] sm:w-5 sm:h-5 ${
                    likedStore ? 'fill-rose-500 text-rose-500' : ''
                  }`}
                />
              </button>
            )}
          </div>

          {activeTrustInfo && (
            <div
              role="dialog"
              aria-label={activeTrustInfo.title}
              className="absolute top-full left-3.5 sm:left-6 mt-2 z-40 w-[min(90vw,330px)] rounded-2xl p-3.5 sm:p-4 shadow-2xl border backdrop-blur-xl sumu-overlay-enter"
              style={{
                backgroundColor: 'var(--glass-bg)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: 'var(--bg-muted)' }}
                  >
                    {activeTrustInfo.icon}
                  </div>
                  <h3 className="font-display font-extrabold text-xs sm:text-sm truncate">
                    {activeTrustInfo.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTrustKey(null)}
                  aria-label="إغلاق التفاصيل"
                  className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <p
                className="mt-2 text-[11px] sm:text-xs leading-relaxed"
                style={{ color: 'var(--text-secondary)' }}
              >
                {activeTrustInfo.subtitle}
              </p>

              {activeTrustInfo.actionHref && (
                <a
                  href={activeTrustInfo.actionHref}
                  onClick={(e) => {
                    setActiveTrustKey(null);
                    handleLink(e, activeTrustInfo.actionHref);
                  }}
                  className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold hover:underline"
                  style={{ color: 'var(--brand-500)' }}
                >
                  <span>{activeTrustInfo.actionLabel}</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          )}
        </div>
      )}

      {/* Center-screen Animated White Heart Overlay when customer taps Store Like */}
      {showHeartBurst && (
        <div
          key={`heart-burst-${heartBurstId}`}
          aria-hidden="true"
          className="fixed inset-0 z-[140] pointer-events-none flex items-center justify-center"
        >
          <div className="sumu-heart-burst relative flex items-center justify-center">
            <div className="absolute w-32 h-32 rounded-full bg-white/25 blur-2xl" />
            <Heart className="w-24 h-24 sm:w-28 sm:h-28 text-white fill-white drop-shadow-[0_14px_38px_rgba(0,0,0,0.45)]" />
          </div>
        </div>
      )}
    </>
  );
};
