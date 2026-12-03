/**
 * Generates an uncropped motion video Blob URL preserving the exact natural aspect ratio
 * of the source image for offline/sandbox preview playback without zooming or cropping.
 */
export async function createAmbientVideoBlobUrl(imageSrc: string): Promise<string | null> {
  if (typeof window === 'undefined' || typeof MediaRecorder === 'undefined') {
    return null;
  }

  const mimeType = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
    'video/mp4;codecs=h264',
    'video/mp4',
  ].find((t) => {
    try {
      return MediaRecorder.isTypeSupported(t);
    } catch {
      return false;
    }
  });
  if (!mimeType) return null;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const naturalW = img.naturalWidth || 16;
        const naturalH = img.naturalHeight || 9;
        const ratio = naturalW / naturalH;

        const targetW = 960;
        const targetH = Math.max(240, Math.round(targetW / ratio));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH % 2 === 0 ? targetH : targetH + 1;
        const ctx = canvas.getContext('2d');
        if (!ctx || typeof canvas.captureStream !== 'function') {
          resolve(null);
          return;
        }

        const stream = canvas.captureStream(24);
        const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 950_000 });
        const chunks: Blob[] = [];

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) chunks.push(ev.data);
        };
        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: mimeType });
          resolve(URL.createObjectURL(blob));
        };

        let frame = 0;
        const totalFrames = 36;
        recorder.start();

        const drawFrame = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          // 1:1 pure full-frame draw with zero zoom, zero cropping, and zero shine/overlay effects
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          frame += 1;
          if (frame <= totalFrames) {
            window.setTimeout(drawFrame, 28);
          } else {
            recorder.stop();
          }
        };

        drawFrame();
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = imageSrc;
  });
}
