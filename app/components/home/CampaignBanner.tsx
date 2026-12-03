import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Volume2, VolumeX } from 'lucide-react';
import { useSumuStore } from '../../services/sallaBridge';
import type { SumuCampaignBannerConfig } from '../../types/sumu';

interface CampaignBannerProps {
  banner: SumuCampaignBannerConfig;
}

function isWithinCampaignDates(startDate?: string, endDate?: string): boolean {
  const now = Date.now();
  if (startDate) {
    const startMs = Date.parse(startDate);
    if (!Number.isNaN(startMs) && now < startMs) return false;
  }
  if (endDate) {
    const endMs = Date.parse(endDate);
    if (!Number.isNaN(endMs) && now > endMs) return false;
  }
  return true;
}

export const CampaignBanner: React.FC<CampaignBannerProps> = ({ banner }) => {
  const { ui } = useSumuStore();
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [inView, setInView] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [constrained, setConstrained] = useState(false);
  const [mediaAspect, setMediaAspect] = useState<number>(16 / 9);

  useEffect(() => {
    const mqMob = window.matchMedia('(max-width: 767px)');
    const mqRed = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const conn = (navigator as unknown as { connection?: { saveData?: boolean; effectiveType?: string } })
      .connection;

    const update = () => {
      setIsMobile(mqMob.matches);
      const saveData =
        Boolean(conn?.saveData) || conn?.effectiveType === '2g' || conn?.effectiveType === 'slow-2g';
      setConstrained(Boolean(mqRed?.matches) || saveData);
    };
    update();
    mqMob.addEventListener('change', update);
    mqRed?.addEventListener?.('change', update);
    return () => {
      mqMob.removeEventListener('change', update);
      mqRed?.removeEventListener?.('change', update);
    };
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const videoSrc =
    isMobile && banner.mobile_video_url ? banner.mobile_video_url : banner.desktop_video_url;
  const imgSrc =
    isMobile && banner.mobile_image
      ? banner.mobile_image
      : banner.desktop_image || banner.poster_image || '';

  const shouldPlayVideo =
    banner.media_type === 'video' && Boolean(videoSrc) && !constrained && !videoFailed;

  useEffect(() => {
    setVideoFailed(false);
    setVideoReady(false);
    const vid = videoRef.current;
    if (!vid || !videoSrc) return;
    if (vid.readyState >= 2) {
      setVideoReady(true);
      if (vid.videoWidth && vid.videoHeight) {
        setMediaAspect(vid.videoWidth / vid.videoHeight);
      }
    } else {
      vid.load();
    }
  }, [videoSrc]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !shouldPlayVideo) return;
    vid.muted = isMuted;
    if (inView) {
      const p = vid.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } else {
      vid.pause();
    }
  }, [inView, isMuted, shouldPlayVideo, videoSrc]);

  if (!banner.is_visible || !isWithinCampaignDates(banner.start_date, banner.end_date)) {
    return null;
  }

  const maxViewportCap =
    banner.height_size === 'compact'
      ? '70vh'
      : banner.height_size === 'tall'
        ? '86vh'
        : '78vh';

  const alignClass =
    banner.text_alignment === 'center'
      ? 'items-center text-center mx-auto'
      : banner.text_alignment === 'end'
        ? 'items-end text-left mr-auto'
        : 'items-start text-right ml-auto';

  const handleCta = (e: React.MouseEvent) => {
    const url = banner.cta_url;
    if (!url) return;
    if (url.startsWith('/')) {
      e.preventDefault();
      ui.navigate(url);
    } else if (url.startsWith('#')) {
      e.preventDefault();
      document.querySelector(url)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-label={banner.title}
      style={{
        aspectRatio: String(mediaAspect),
        maxHeight: maxViewportCap,
        borderColor: 'var(--border-subtle)',
        backgroundColor: '#0c1220',
      }}
      className="relative w-full rounded-[18px] sm:rounded-[30px] overflow-hidden shadow-xl border group"
    >
      {/* Uncropped Full-Frame Poster / Image Layer */}
      {imgSrc ? (
        <img
          src={imgSrc}
          alt={banner.title}
          loading="lazy"
          referrerPolicy="no-referrer"
          onLoad={(e) => {
            const img = e.currentTarget;
            if (img.naturalWidth && img.naturalHeight) {
              const ratio = img.naturalWidth / img.naturalHeight;
              if (Number.isFinite(ratio) && ratio > 0.25 && ratio < 4) {
                setMediaAspect(ratio);
              }
            }
          }}
          className="absolute inset-0 w-full h-full object-contain transition-opacity duration-500"
          style={{ opacity: shouldPlayVideo && videoReady ? 0 : 1 }}
        />
      ) : (
        <div className="absolute inset-0" style={{ background: 'var(--bg-flash)' }} />
      )}

      {/* Uncropped Full-Frame Promotional Video Layer */}
      {shouldPlayVideo && (
        <video
          ref={videoRef}
          src={videoSrc}
          poster={imgSrc || undefined}
          crossOrigin={videoSrc?.startsWith('http') ? 'anonymous' : undefined}
          playsInline
          autoPlay
          loop
          muted={isMuted}
          preload="auto"
          onLoadedMetadata={(e) => {
            const v = e.currentTarget;
            if (v.videoWidth && v.videoHeight) {
              const ratio = v.videoWidth / v.videoHeight;
              if (Number.isFinite(ratio) && ratio > 0.25 && ratio < 4) {
                setMediaAspect(ratio);
              }
            }
          }}
          onLoadedData={() => setVideoReady(true)}
          onCanPlay={() => setVideoReady(true)}
          onPlaying={() => setVideoReady(true)}
          onError={() => setVideoFailed(true)}
          className={`absolute inset-0 w-full h-full object-contain transition-opacity duration-500 pointer-events-none ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Sound Toggle when Campaign Video Active */}
      {shouldPlayVideo && (
        <button
          type="button"
          onClick={() => setIsMuted((m) => !m)}
          aria-label={isMuted ? 'تشغيل صوت الحملة' : 'كتم صوت الحملة'}
          className="absolute bottom-2.5 left-2.5 sm:bottom-4 sm:left-4 z-20 w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/25 flex items-center justify-center cursor-pointer"
        >
          {isMuted ? (
            <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          ) : (
            <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          )}
        </button>
      )}

      {/* Proportional Foreground Copy & CTA (pure video with zero tint/shine overlay) */}
      <div className="relative z-10 h-full px-3.5 py-3 sm:px-10 sm:py-10 flex flex-col justify-center">
        <div
          className={`max-w-[84%] sm:max-w-xl text-white flex flex-col space-y-1 sm:space-y-3 ${alignClass}`}
        >
          {banner.season_badge && (
            <span className="text-[9px] sm:text-xs font-bold text-amber-300 tracking-wide leading-tight [text-shadow:0_2px_10px_rgba(0,0,0,0.88)]">
              {banner.season_badge}
            </span>
          )}

          <h2
            className="font-display font-black text-white leading-[1.2] line-clamp-2 [text-shadow:0_2px_14px_rgba(0,0,0,0.92),0_1px_3px_rgba(0,0,0,0.95)]"
            style={{ fontSize: 'clamp(0.92rem, 1.9vw + 0.35rem, 1.95rem)' }}
          >
            {banner.title}
          </h2>

          {banner.subtitle && (
            <p className="text-[9.5px] sm:text-base text-white leading-[1.35] sm:leading-relaxed max-w-lg line-clamp-2 sm:line-clamp-none [text-shadow:0_2px_12px_rgba(0,0,0,0.92),0_1px_3px_rgba(0,0,0,0.95)]">
              {banner.subtitle}
            </p>
          )}

          {banner.cta_text && (
            <div className="pt-0.5 sm:pt-1.5">
              <a
                href={banner.cta_url || '/products'}
                onClick={handleCta}
                className="min-h-[26px] sm:min-h-[42px] px-3 py-1 sm:px-5 sm:py-2.5 rounded-lg sm:rounded-xl font-bold text-[9.5px] sm:text-sm text-slate-950 bg-white hover:bg-amber-100 active:scale-[0.98] transition-all inline-flex items-center gap-1 sm:gap-2 shadow-lg whitespace-nowrap"
              >
                <span>{banner.cta_text}</span>
                <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4" />
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
