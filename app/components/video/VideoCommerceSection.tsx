import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, ArrowLeft, Volume2, VolumeX, Maximize2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useSumuStore } from '../../services/sallaBridge';
import type { SumuVideoItem } from '../../types/sumu';

interface VideoCommerceSectionProps {
  title?: string;
  subtitle?: string;
  maxItems?: number;
  onOpenVideoFeed?: (videoId: string) => void;
}

interface HomeVideoCardProps {
  video: SumuVideoItem;
  isActive: boolean;
  isMuted: boolean;
  saveDataOrReducedMotion: boolean;
  onFocusCard: () => void;
  onToggleMute: () => void;
  onOpenFullScreen: () => void;
}

const HomeVideoCard: React.FC<HomeVideoCardProps> = ({
  video,
  isActive,
  isMuted,
  saveDataOrReducedMotion,
  onFocusCard,
  onToggleMute,
  onOpenFullScreen,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const hasVideo = Boolean(video.video_url) && !saveDataOrReducedMotion && !videoFailed;

  useEffect(() => {
    setVideoFailed(false);
    setVideoReady(false);
    const vid = videoRef.current;
    if (!vid || !video.video_url) return;
    if (vid.readyState >= 2) {
      setVideoReady(true);
    } else {
      vid.load();
    }
  }, [video.video_url]);

  // Strictly play ONLY when this single card is the active visible video
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !hasVideo) return;
    vid.muted = isMuted;

    if (isActive) {
      const p = vid.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } else {
      vid.pause();
    }
  }, [isActive, isMuted, hasVideo, video.video_url]);

  const isHorizontal = video.aspect === 'horizontal';

  return (
    <article
      onMouseEnter={onFocusCard}
      onClick={onOpenFullScreen}
      className={`snap-start relative shrink-0 rounded-[24px] sm:rounded-[26px] overflow-hidden cursor-pointer group shadow-md border transition-all duration-300 ${
        isHorizontal
          ? 'w-[320px] sm:w-[350px] aspect-[16/10]'
          : 'w-[250px] sm:w-[254px] md:w-[264px] h-[410px] sm:h-[420px]'
      } ${isActive ? 'ring-2 ring-emerald-500/80' : 'opacity-95'}`}
      style={{ borderColor: 'var(--border-subtle)', backgroundColor: '#090d16' }}
    >
      {/* Pure Cinema Video / Poster Stage (No product cards or prices overlaid) */}
      <img
        src={video.poster}
        alt={video.title}
        loading="lazy"
        referrerPolicy="no-referrer"
        className={`w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03] ${
          (!hasVideo || !videoReady) && isActive ? 'reel-ambient' : ''
        }`}
      />

      {hasVideo && (
        <video
          ref={videoRef}
          src={video.video_url}
          poster={video.poster}
          playsInline
          loop
          muted={isMuted}
          preload="auto"
          onLoadedData={() => setVideoReady(true)}
          onCanPlay={() => setVideoReady(true)}
          onPlaying={() => setVideoReady(true)}
          onError={() => setVideoFailed(true)}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 pointer-events-none ${
            videoReady && isActive ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Clean Scrim */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/35 pointer-events-none" />

      {/* Top Controls (Duration / Play State + Sound / Open) */}
      <div className="absolute top-3 right-3 left-3 flex items-center justify-between gap-2 z-20">
        <div className="flex items-center gap-1.5 text-white t-micro font-bold min-w-0">
          <span className="inline-flex items-center gap-1 text-amber-300">
            <Play className="w-3 h-3 fill-amber-300" />
            <span className="truncate">{video.durationLabel || 'فيديو'}</span>
          </span>
          {video.viewsLabel && (
            <>
              <span aria-hidden="true" className="opacity-50">·</span>
              <span className="text-white/80 tabular-nums">{video.viewsLabel}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {hasVideo && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onFocusCard();
                onToggleMute();
              }}
              aria-label={isMuted ? 'تشغيل الصوت' : 'كتم الصوت'}
              className="w-8 h-8 rounded-full bg-black/50 hover:bg-black/75 text-white backdrop-blur-md border border-white/20 flex items-center justify-center cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenFullScreen();
            }}
            aria-label="فتح الفيديو وعرض المنتجات"
            className="w-8 h-8 rounded-full bg-black/50 hover:bg-black/75 text-white backdrop-blur-md border border-white/20 flex items-center justify-center cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Subtle Center Play Affordance on Hover / Inactive */}
      <div
        className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-opacity duration-300 ${
          isActive && videoReady ? 'opacity-0 group-hover:opacity-100' : 'opacity-85'
        }`}
      >
        <span className="w-12 h-12 rounded-full bg-black/45 backdrop-blur-md border border-white/25 text-white flex items-center justify-center shadow-lg">
          <Play className="w-4 h-4 fill-white" />
        </span>
      </div>

      {/* Bottom Clean Video Caption Only (Products & Prices appear when opening the video) */}
      <div className="absolute bottom-3.5 right-3.5 left-3.5 z-20 text-white space-y-1 pointer-events-none">
        <h3 className="font-display font-bold text-sm leading-snug line-clamp-2">
          {video.title}
        </h3>
        <span className="block text-[11px] sm:text-xs font-medium text-white/80">
          افتح الفيديو للتفاصيل والشراء
        </span>
      </div>
    </article>
  );
};

export const VideoCommerceSection: React.FC<VideoCommerceSectionProps> = ({
  title = 'تسوّق بالفيديو',
  subtitle = 'اضغط على أي فيديو لمشاهدة المنتجات والأسعار في الأسفل',
  maxItems = 20,
  onOpenVideoFeed,
}) => {
  const { videos, settings, ui } = useSumuStore();
  const sectionRef = useRef<HTMLElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);

  const [sectionInView, setSectionInView] = useState(false);
  const [focusedVideoId, setFocusedVideoId] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(settings.videos_autoplay_muted !== false);
  const [saveDataOrReducedMotion, setSaveDataOrReducedMotion] = useState(false);

  // Display ALL enabled homepage videos without capping to 1
  const visibleVideos = useMemo(() => {
    return videos
      .filter((v) => v.is_active && (v.placement === 'both' || v.placement === 'home'))
      .sort((a, b) => Number(b.featured) - Number(a.featured) || a.sort_order - b.sort_order)
      .slice(0, Math.max(20, maxItems));
  }, [videos, maxItems]);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const conn = (navigator as unknown as { connection?: { saveData?: boolean; effectiveType?: string } })
      .connection;
    const evalCap = () => {
      const reduced = Boolean(mq?.matches);
      const saveData =
        Boolean(conn?.saveData) || conn?.effectiveType === '2g' || conn?.effectiveType === 'slow-2g';
      setSaveDataOrReducedMotion(reduced || saveData);
    };
    evalCap();
    mq?.addEventListener?.('change', evalCap);
    return () => mq?.removeEventListener?.('change', evalCap);
  }, []);

  useEffect(() => {
    if (visibleVideos.length > 0 && !focusedVideoId) {
      setFocusedVideoId(visibleVideos[0].id);
    }
  }, [visibleVideos, focusedVideoId]);

  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => setSectionInView(entry.isIntersecting),
      { threshold: 0.2 },
    );
    observer.observe(sec);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        let bestId: string | null = null;
        let bestRatio = 0;
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio > bestRatio) {
            bestRatio = entry.intersectionRatio;
            bestId = (entry.target as HTMLElement).dataset.videoid || null;
          }
        }
        if (bestId && bestRatio >= 0.55) {
          setFocusedVideoId(bestId);
        }
      },
      { root: rail, threshold: [0.55, 0.75, 0.9] },
    );

    Array.from(rail.children).forEach((child) => observer.observe(child));
    return () => observer.disconnect();
  }, [visibleVideos.length]);

  if (visibleVideos.length === 0) return null;

  return (
    <section ref={sectionRef} id="videoCommerceSection" className="space-y-3.5 sm:space-y-4">
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="story-ring rounded-full shrink-0">
            <div
              className="w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center"
              style={{ backgroundColor: 'var(--bg-surface)' }}
            >
              <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" style={{ color: 'var(--brand-500)' }} />
            </div>
          </div>
          <div className="min-w-0">
            <h2 className="font-display font-extrabold t-sec-title truncate">
              {title} ({visibleVideos.length})
            </h2>
            <p className="t-sec-sub truncate" style={{ color: 'var(--text-muted)' }}>
              {subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => railRef.current?.scrollBy({ left: 300, behavior: 'smooth' })}
              aria-label="الفيديو السابق"
              className="w-8 h-8 rounded-full border flex items-center justify-center hover:opacity-80 cursor-pointer"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => railRef.current?.scrollBy({ left: -300, behavior: 'smooth' })}
              aria-label="الفيديو التالي"
              className="w-8 h-8 rounded-full border flex items-center justify-center hover:opacity-80 cursor-pointer"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          <a
            href="/videos"
            onClick={(e) => {
              e.preventDefault();
              ui.navigate('/videos');
            }}
            className="min-h-[34px] sm:min-h-[38px] inline-flex items-center gap-1 px-2.5 sm:px-3.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold border hover:opacity-85 transition-opacity whitespace-nowrap shrink-0"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--brand-500)',
            }}
          >
            <span>كل الفيديوهات</span>
            <ArrowLeft className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          </a>
        </div>
      </div>

      {/* Snap Horizontal Rail displaying ALL active videos cleanly without overlaid product cards */}
      <div
        ref={railRef}
        className="flex items-stretch gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-1.5"
      >
        {visibleVideos.map((video) => {
          const isSingleActive = sectionInView && focusedVideoId === video.id;

          return (
            <div key={video.id} data-videoid={video.id} className="shrink-0">
              <HomeVideoCard
                video={video}
                isActive={isSingleActive}
                isMuted={isMuted}
                saveDataOrReducedMotion={saveDataOrReducedMotion}
                onFocusCard={() => setFocusedVideoId(video.id)}
                onToggleMute={() => setIsMuted((m) => !m)}
                onOpenFullScreen={() => {
                  if (onOpenVideoFeed) {
                    onOpenVideoFeed(video.id);
                  } else {
                    ui.navigate(`/videos?v=${encodeURIComponent(video.id)}`);
                  }
                }}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
};
