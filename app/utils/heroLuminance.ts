import type { SumuHeaderTone } from '../types/sumu';

/**
 * Samples the top ~18% region (the backdrop directly behind the overlaid Header)
 * of a loaded HTMLImageElement or active HTMLVideoElement, blends it against
 * the configured dark hero scrim factor, and returns whether the header should
 * use 'light' foreground (on dark/medium backdrops) or 'dark' foreground (on genuinely bright backdrops).
 *
 * Cross-origin images/videos without CORS headers throw a SecurityError on
 * getImageData — caught safely and defaulted to 'light' paired with a protective top scrim.
 */
export function analyzeElementTopLuminance(
  source: HTMLImageElement | HTMLVideoElement,
  overlayOpacityPct = 40,
): SumuHeaderTone {
  if (typeof document === 'undefined') return 'light';

  try {
    const sampleW = 36;
    const sampleH = 10;
    const canvas = document.createElement('canvas');
    canvas.width = sampleW;
    canvas.height = sampleH;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return 'light';

    const srcW =
      source instanceof HTMLVideoElement ? source.videoWidth : source.naturalWidth || source.width;
    const srcH =
      source instanceof HTMLVideoElement ? source.videoHeight : source.naturalHeight || source.height;

    if (!srcW || !srcH) return 'light';

    // Crop only the top 18% of the media where the overlaid header floats
    const cropH = Math.max(1, Math.round(srcH * 0.18));
    ctx.drawImage(source, 0, 0, srcW, cropH, 0, 0, sampleW, sampleH);

    const { data } = ctx.getImageData(0, 0, sampleW, sampleH);
    let weightedLuminance = 0;
    let totalWeight = 0;

    for (let y = 0; y < sampleH; y++) {
      for (let x = 0; x < sampleW; x++) {
        const idx = (y * sampleW + x) * 4;
        const r = data[idx] / 255;
        const g = data[idx + 1] / 255;
        const b = data[idx + 2] / 255;
        const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;

        // Emphasize left/right edge columns where logo, menu, and cart icons sit
        const isEdgeZone = x < sampleW * 0.3 || x > sampleW * 0.7;
        const w = isEdgeZone ? 1.4 : 1.0;
        weightedLuminance += lum * w;
        totalWeight += w;
      }
    }

    const avgLum = totalWeight > 0 ? weightedLuminance / totalWeight : 0.25;

    // Account for the Hero top scrim darkness (roughly 25% of configured overlay opacity at the very top)
    const topScrimAlpha = Math.min(0.45, Math.max(0.05, (overlayOpacityPct / 100) * 0.35));
    const effectiveLum = avgLum * (1 - topScrimAlpha);

    // Threshold tuned for WCAG AA contrast (> 0.50 bright surface -> dark ink foreground)
    return effectiveLum >= 0.48 ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function analyzeImageUrlTopLuminance(
  imageUrl: string,
  overlayOpacityPct = 40,
): Promise<SumuHeaderTone> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !imageUrl) {
      resolve('light');
      return;
    }

    const img = new Image();
    // Only request CORS for external hosts; same-origin works natively
    if (!imageUrl.startsWith('/') && !imageUrl.startsWith('data:') && !imageUrl.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }

    let settled = false;
    const finish = (tone: SumuHeaderTone) => {
      if (settled) return;
      settled = true;
      resolve(tone);
    };

    img.onload = () => {
      finish(analyzeElementTopLuminance(img, overlayOpacityPct));
    };
    img.onerror = () => finish('light');
    img.src = imageUrl;

    window.setTimeout(() => finish('light'), 1800);
  });
}
