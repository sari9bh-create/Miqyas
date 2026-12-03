import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Play,
  Pause,
  ShoppingBag,
  Volume2,
  VolumeX,
  AlertTriangle,
} from 'lucide-react';
import { useSumuStore } from '../../services/sallaBridge';
import type { SumuProduct, SumuVideoItem } from '../../types/sumu';
import { VideoProductSheet } from './VideoProductSheet';

interface VideoFeedCardProps {
  video: SumuVideoItem;
  linkedProducts: SumuProduct[];
  isActive: boolean;
  isMuted: boolean;
  volume: number;
  onToggleMute: () => void;
  onVolumeChange: (v: number) => void;
  onOpenProductSheet: (productId: number) => void;
}

const VideoFeedCard: React.FC<VideoFeedCardProps> = ({
  video,
  linkedProducts,
  isActive,
  isMuted,
  volume,
  onToggleMute,
  onVolumeChange,
  onOpenProductSheet,
}) => {
  const { formatMoney, cart } = useSumuStore();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [userPaused, setUserPaused] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const hasVideoSource = Boolean(video.video_url) && !videoFailed;

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !hasVideoSource) return;
    vid.muted = isMuted;
    vid.volume = volume;
    if (isActive && !userPaused) {
      const p = vid.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } else {
      vid.pause();
    }
  }, [isActive, userPaused, isMuted, volume, hasVideoSource]);

  useEffect(() => {
    if (!isActive) {
      setUserPaused(false);
    }
  }, [isActive]);

  const isHorizontal = video.aspect === 'horizontal';

  return (
    <div className="sumu-video-slide relative w-full h-[100dvh] flex items-center justify-center bg-slate-950 overflow-hidden select-none">
      {/* Immersive Ambient Backdrop for horizontal or desktop letterboxing */}
      <img
        src={video.poster}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-30 scale-110 pointer-events-none"
      />

      {/* Responsive Player Container: full-bleed mobile, refined 9:16 or 16:9 stage on desktop */}
      <div
        className={`relative w-full h-full ${
          isHorizontal ? 'md:max-w-4xl md:h-auto md:aspect-video' : 'md:max-w-[440px] md:h-[92dvh]'
        } md:rounded-3xl overflow-hidden bg-black shadow-2xl border border-white/10`}
      >
        {/* Poster Layer */}
        <img
          src={video.poster}
          alt={video.title}
          referrerPolicy="no-referrer"
          className={`w-full h-full ${isHorizontal ? 'object-contain' : 'object-cover'} ${
            !hasVideoSource && isActive && !userPaused ? 'reel-ambient' : ''
          }`}
        />

        {/* Real Video Layer */}
        {hasVideoSource && (
          <video
            ref={videoRef}
            src={video.video_url}
            poster={video.poster}
            playsInline
            loop
            muted={isMuted}
            preload={isActive ? 'auto' : 'none'}
            onCanPlay={() => setVideoLoaded(true)}
            onError={() => setVideoFailed(true)}
            onClick={() => setUserPaused((p) => !p)}
            className={`absolute inset-0 w-full h-full ${
              isHorizontal ? 'object-contain' : 'object-cover'
            } transition-opacity duration-300 cursor-pointer ${
              videoLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {/* Tap overlay when video source absent or paused */}
        <button
          type="button"
          onClick={() => setUserPaused((p) => !p)}
          aria-label={userPaused ? 'تشغيل الفيديو' : 'إيقاف الفيديو مؤقتاً'}
          className="absolute inset-0 z-10 cursor-pointer focus:outline-none"
        >
          {userPaused && (
            <span className="inline-flex w-14 h-14 rounded-full bg-black/55 backdrop-blur-md text-white items-center justify-center border border-white/25">
              <Play className="w-6 h-6 fill-white" />
            </span>
          )}
        </button>

        {/* Scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-black/45 pointer-events-none z-10" />

        {/* Audio & Play State Controls */}
        <div className="absolute top-16 left-4 z-20 flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'تشغيل الصوت' : 'كتم الصوت'}
            className="w-10 h-10 rounded-full bg-black/50 hover:bg-black/75 backdrop-blur-md border border-white/20 text-white flex items-center justify-center cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {!isMuted && (
            <input
              type="range"
              min={0}
              max={1}
              step={0.1}
              value={volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              aria-label="مستوى الصوت"
              className="w-16 accent-emerald-400 cursor-pointer"
            />
          )}

          <button
            type="button"
            onClick={() => setUserPaused((p) => !p)}
            aria-label={userPaused ? 'تشغيل' : 'إيقاف مؤقت'}
            className="w-10 h-10 rounded-full bg-black/50 hover:bg-black/75 backdrop-blur-md border border-white/20 text-white flex items-center justify-center cursor-pointer"
          >
            {userPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>
        </div>

        {/* Bottom Info + Linked Shoppable Product Cards (Shown cleanly when video opens) */}
        <div className="absolute bottom-3.5 sm:bottom-5 right-3 left-3 sm:right-4 sm:left-4 z-20 space-y-2.5 text-white">
          <div className="space-y-0.5 px-0.5">
            <div className="flex items-center gap-2 text-[11px] font-bold text-amber-300">
              <span>المنتجات في هذا الفيديو ({linkedProducts.length})</span>
              {video.durationLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-white/80 tabular-nums">{video.durationLabel}</span>
                </>
              )}
            </div>
            <h2 className="font-display font-extrabold text-sm sm:text-lg leading-snug line-clamp-1">
              {video.title}
            </h2>
            {video.description && (
              <p className="text-[11px] sm:text-xs text-white/80 line-clamp-1 sm:line-clamp-2">
                {video.description}
              </p>
            )}
          </div>

          {/* Bottom Linked Salla Products Strip with Image, Details & Prices */}
          {linkedProducts.length > 0 && (
            <div className="flex items-stretch gap-2.5 overflow-x-auto no-scrollbar pb-0.5">
              {linkedProducts.map((prod) => {
                const price = prod.salePrice ?? prod.price;
                const hasDisc = Boolean(prod.regularPrice) && (prod.regularPrice as number) > price;

                return (
                  <div
                    key={prod.id}
                    onClick={() => onOpenProductSheet(prod.id)}
                    className="min-w-[248px] sm:min-w-[275px] max-w-[310px] flex-1 p-2.5 rounded-2xl backdrop-blur-xl bg-black/55 hover:bg-black/70 border border-white/20 flex items-center gap-2.5 cursor-pointer transition-colors shadow-lg"
                  >
                    <img
                      src={prod.image}
                      alt={prod.name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover shrink-0 border border-white/20"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] text-white/70 block truncate">
                        {prod.categoryName}
                      </span>
                      <h3 className="font-bold text-xs text-white truncate">{prod.name}</h3>
                      <div className="flex items-baseline gap-1.5 mt-0.5">
                        <span className="font-display font-black text-xs sm:text-sm text-amber-300 tabular-nums">
                          {formatMoney(price)}
                        </span>
                        {hasDisc && (
                          <span className="text-[10px] line-through text-white/55 tabular-nums">
                            {formatMoney(prod.regularPrice as number)}
                          </span>
                        )}
                      </div>
                      {!prod.isAvailable && (
                        <span className="text-[10px] font-bold text-rose-300 flex items-center gap-1 mt-0.5">
                          <AlertTriangle className="w-3 h-3" />
                          نفد المخزون
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={async (e) => {
                        e.stopPropagation();
                        if (!prod.isAvailable || prod.options.length > 0) {
                          onOpenProductSheet(prod.id);
                        } else {
                          await cart.addItem(prod.id, 1);
                        }
                      }}
                      className="min-h-[34px] px-3 py-1.5 rounded-xl text-[11px] font-bold text-white shrink-0 shadow-md cursor-pointer whitespace-nowrap"
                      style={{ backgroundColor: 'var(--brand-500)' }}
                    >
                      {prod.isAvailable ? 'اشترِ الآن' : 'التفاصيل'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface VideoFeedPlayerProps {
  initialVideoId?: string | null;
}

export const VideoFeedPlayer: React.FC<VideoFeedPlayerProps> = ({ initialVideoId }) => {
  const { videos, products, cart, settings, ui } = useSumuStore();
  const containerRef = useRef<HTMLDivElement | null>(null);

  const feedVideos = useMemo(() => {
    return videos
      .filter((v) => v.is_active && (v.placement === 'both' || v.placement === 'videos_page'))
      .sort((a, b) => a.sort_order - b.sort_order);
  }, [videos]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(settings.videos_autoplay_muted !== false);
  const [volume, setVolume] = useState(0.8);
  const [sheetState, setSheetState] = useState<{
    video: SumuVideoItem;
    productId: number | null;
  } | null>(null);

  // Jump to initial requested video if navigated from homepage reel card
  useEffect(() => {
    if (!initialVideoId || !containerRef.current) return;
    const idx = feedVideos.findIndex((v) => v.id === initialVideoId);
    if (idx >= 0) {
      setActiveIndex(idx);
      const slideEl = containerRef.current.children[idx] as HTMLElement | undefined;
      slideEl?.scrollIntoView({ behavior: 'instant' as ScrollBehavior });
    }
  }, [initialVideoId, feedVideos]);

  // IntersectionObserver to play ONLY visible video & pause off-screen ones
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            const idx = Number((entry.target as HTMLElement).dataset.index);
            if (!Number.isNaN(idx)) {
              setActiveIndex(idx);
            }
          }
        }
      },
      { root, threshold: 0.6 },
    );

    Array.from(root.children).forEach((child) => observer.observe(child));
    return () => observer.disconnect();
  }, [feedVideos.length]);

  const scrollToSlide = (targetIdx: number) => {
    if (!containerRef.current) return;
    const clamped = Math.max(0, Math.min(feedVideos.length - 1, targetIdx));
    const el = containerRef.current.children[clamped] as HTMLElement | undefined;
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative w-full h-[100dvh] bg-slate-950 text-white overflow-hidden">
      {/* Top Floating Bar */}
      <div className="fixed top-0 left-0 right-0 z-30 px-4 py-3 flex items-center justify-between bg-gradient-to-b from-black/75 to-transparent">
        <button
          type="button"
          onClick={() => ui.navigate('/')}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/45 hover:bg-black/70 backdrop-blur-md border border-white/20 text-xs font-bold cursor-pointer"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة للمتجر</span>
        </button>

        <h1 className="font-display font-extrabold text-sm sm:text-base">
          {settings.videos_page_title || 'تسوّق بالفيديو'}
        </h1>

        <button
          type="button"
          onClick={() => ui.setCartOpen(true)}
          aria-label="سلة المشتريات"
          className="relative px-3 py-1.5 rounded-full bg-black/45 hover:bg-black/70 backdrop-blur-md border border-white/20 flex items-center gap-1.5 text-xs font-bold cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4" />
          <span className="tabular-nums">{cart.count}</span>
        </button>
      </div>

      {/* Desktop Prev / Next Vertical Controls */}
      {feedVideos.length > 1 && (
        <div className="hidden md:flex fixed right-6 top-1/2 -translate-y-1/2 z-30 flex-col gap-2">
          <button
            type="button"
            disabled={activeIndex === 0}
            onClick={() => scrollToSlide(activeIndex - 1)}
            aria-label="الفيديو السابق"
            className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 flex items-center justify-center disabled:opacity-30 cursor-pointer"
          >
            <ChevronUp className="w-5 h-5" />
          </button>
          <button
            type="button"
            disabled={activeIndex >= feedVideos.length - 1}
            onClick={() => scrollToSlide(activeIndex + 1)}
            aria-label="الفيديو التالي"
            className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 flex items-center justify-center disabled:opacity-30 cursor-pointer"
          >
            <ChevronDown className="w-5 h-5" />
          </button>
        </div>
      )}

      {feedVideos.length === 0 ? (
        <div className="h-full flex items-center justify-center text-sm text-white/75">
          لا توجد فيديوهات قابلة للتسوق حالياً
        </div>
      ) : (
        <div
          ref={containerRef}
          className="sumu-video-feed h-full overflow-y-scroll no-scrollbar"
        >
          {feedVideos.map((video, idx) => {
            const linkedProducts = video.productIds
              .map((pid) => products.find((p) => p.id === pid))
              .filter((p): p is SumuProduct => Boolean(p));

            return (
              <div key={video.id} data-index={idx}>
                <VideoFeedCard
                  video={video}
                  linkedProducts={linkedProducts}
                  isActive={idx === activeIndex}
                  isMuted={isMuted}
                  volume={volume}
                  onToggleMute={() => setIsMuted((m) => !m)}
                  onVolumeChange={(v) => {
                    setVolume(v);
                    if (v > 0 && isMuted) setIsMuted(false);
                  }}
                  onOpenProductSheet={(productId) => setSheetState({ video, productId })}
                />
              </div>
            );
          })}
        </div>
      )}

      {/* In-Video Quick Product Sheet */}
      {sheetState && (
        <VideoProductSheet
          products={sheetState.video.productIds
            .map((pid) => products.find((p) => p.id === pid))
            .filter((p): p is SumuProduct => Boolean(p))}
          initialProductId={sheetState.productId}
          onClose={() => setSheetState(null)}
        />
      )}
    </div>
  );
};
