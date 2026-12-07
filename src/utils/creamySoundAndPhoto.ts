/**
 * Warm Organic Sound & Tactile Haptic Engine + Polaroid 4:3 Photo Processor
 * Zero external audio asset dependencies — synthesizes gentle acoustic textures
 * via Web Audio API and pairs them with subtle device haptics.
 */

import { nativeHaptic } from './nativeBridge';

let soundAndHapticsEnabled = true;
let sharedAudioCtx: AudioContext | null = null;

export function setSoundAndHapticsEnabled(enabled: boolean): void {
  soundAndHapticsEnabled = Boolean(enabled);
}

export function isSoundAndHapticsEnabled(): boolean {
  return soundAndHapticsEnabled;
}

function getAudioContext(): AudioContext | null {
  if (!soundAndHapticsEnabled || typeof window === 'undefined') return null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

let lastHapticAt = 0;

/**
 * Triggers a light tactile vibration asynchronously off the critical UI paint path,
 * throttled to prevent Capacitor JNI bridge congestion during rapid continuous clicks.
 */
export function triggerHaptic(pattern: number | number[] = 12): void {
  if (!soundAndHapticsEnabled || typeof window === 'undefined') return;
  const now = performance.now();
  if (!Array.isArray(pattern) && now - lastHapticAt < 55) return;
  lastHapticAt = now;

  window.setTimeout(() => {
    try {
      if (
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        return;
      }
      if (nativeHaptic(pattern)) return;
      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.vibrate === 'function'
      ) {
        navigator.vibrate(pattern);
      }
    } catch {
      // Ignore on unsupported devices
    }
  }, 0);
}

/**
 * 1. Polaroid Shutter & Film Eject Sound (拍立得显影快门声)
 * A crisp two-part mechanical leaf-shutter click followed by a warm film whirr.
 */
export function playShutterSound(): void {
  if (!soundAndHapticsEnabled) return;
  triggerHaptic([14, 35, 10]);

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    // First click (aperture close)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(920, now);
    osc1.frequency.exponentialRampToValueAtTime(180, now + 0.028);

    gain1.gain.setValueAtTime(0.09, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.032);

    // Second click (mirror/blade release)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(640, now + 0.045);
    osc2.frequency.exponentialRampToValueAtTime(140, now + 0.085);

    gain2.gain.setValueAtTime(0.075, now + 0.045);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.045);
    osc2.stop(now + 0.095);
  } catch {
    // Ignore audio context errors
  }
}

/**
 * 2. Calendar & Handbook Paper Page-Turn Sound (日历翻页纸张声)
 * Filtered soft noise burst that mimics turning thick cream handbook paper.
 */
export function playPageTurnSound(): void {
  if (!soundAndHapticsEnabled) return;
  triggerHaptic(8);

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const duration = 0.11;
    const sampleRate = ctx.sampleRate;
    const bufferSize = Math.floor(sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);

    // Generate soft pink-tinted noise with smooth attack/release envelope
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.06 * white) / 1.06;
      const progress = i / bufferSize;
      const env = Math.sin(progress * Math.PI);
      data[i] = lastOut * env * 1.6;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1250, now);
    filter.frequency.exponentialRampToValueAtTime(680, now + duration);
    filter.Q.setValueAtTime(1.4, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.002, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start(now);
    noise.stop(now + duration);
  } catch {
    // Ignore audio context errors
  }
}

/**
 * 3. Candy Jar Drop & Sweet Unlock Chime (糖果投递清脆叮咚声)
 * Warm music-box dual chime (C6 -> G6) with soft harmonic shimmer.
 */
export function playCandyChimeSound(): void {
  if (!soundAndHapticsEnabled) return;
  triggerHaptic([10, 28, 12]);

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const notes = [
      { freq: 1046.5, start: 0, dur: 0.22, peak: 0.065 }, // C6
      { freq: 1567.98, start: 0.065, dur: 0.32, peak: 0.075 }, // G6
    ];

    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.freq, now + n.start);

      gain.gain.setValueAtTime(0.001, now + n.start);
      gain.gain.linearRampToValueAtTime(n.peak, now + n.start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + n.start + n.dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.start);
      osc.stop(now + n.start + n.dur + 0.01);
    }
  } catch {
    // Ignore audio context errors
  }
}

/**
 * 4. Wooden Stamp Press & Sticker Seal Sound (印章按压微震动与盖章声)
 * Warm low-frequency wooden thud paired with a crisp paper seal tap.
 */
export function playStampPressSound(): void {
  if (!soundAndHapticsEnabled) return;
  triggerHaptic(20);

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(185, now);
    osc.frequency.exponentialRampToValueAtTime(54, now + 0.075);

    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  } catch {
    // Ignore audio context errors
  }
}

/**
 * Options for generic client-side image compression
 */
export interface CompressImageOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  cropAspect?: number | null; // e.g. 1 for square, 4/3 for polaroid, null for original aspect ratio
}

/**
 * Universal high-performance client-side image compressor:
 * Downscales megabyte phone photos to ~100-200KB, supports WebP/JPEG,
 * prevents WebView memory spikes and eliminates slow network uploads.
 */
export function compressImageFile(
  file: File,
  options: CompressImageOptions = {}
): Promise<string> {
  const {
    maxWidth = 1080,
    maxHeight = 1440,
    quality = 0.82,
    cropAspect = null,
  } = options;

  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('请选择有效的图片文件'));
      return;
    }

    const mime = (file.type || '').toLowerCase();
    const hasExplicitNonImageMime =
      mime.length > 0 &&
      !mime.startsWith('image/') &&
      mime !== 'application/octet-stream';

    if (hasExplicitNonImageMime) {
      reject(new Error('请选择有效的图片文件'));
      return;
    }

    const readRawAsDataUrl = (): Promise<string> =>
      new Promise((res, rej) => {
        const reader = new FileReader();
        reader.onerror = () => rej(new Error('读取图片失败，请重试'));
        reader.onload = () => {
          let raw = String(reader.result || '');
          if (raw.startsWith('data:;base64,') || raw.startsWith('data:application/octet-stream;base64,')) {
            raw = raw.replace(/^data:[^;]*;base64,/, 'data:image/jpeg;base64,');
          }
          res(raw);
        };
        reader.readAsDataURL(file);
      });

    if (typeof document === 'undefined') {
      readRawAsDataUrl().then(resolve).catch(reject);
      return;
    }

    const decodeAndCompress = (srcUrl: string, revokeAfter?: string) => {
      const img = new Image();
      const cleanup = () => {
        if (revokeAfter && typeof URL !== 'undefined' && URL.revokeObjectURL) {
          try {
            URL.revokeObjectURL(revokeAfter);
          } catch {
            // Ignore
          }
        }
      };

      img.onload = () => {
        try {
          const srcW = img.naturalWidth || img.width || 800;
          const srcH = img.naturalHeight || img.height || 600;
          let cropX = 0;
          let cropY = 0;
          let cropW = srcW;
          let cropH = srcH;

          if (cropAspect) {
            const currentAspect = srcW / srcH;
            if (currentAspect > cropAspect) {
              cropW = Math.round(srcH * cropAspect);
              cropX = Math.round((srcW - cropW) / 2);
            } else {
              cropH = Math.round(srcW / cropAspect);
              cropY = Math.round((srcH - cropH) / 2);
            }
          }

          let outW = cropW;
          let outH = cropH;

          const scale = Math.min(maxWidth / outW, maxHeight / outH, 1);
          outW = Math.max(Math.round(outW * scale), 1);
          outH = Math.max(Math.round(outH * scale), 1);

          const canvas = document.createElement('canvas');
          canvas.width = outW;
          canvas.height = outH;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            cleanup();
            readRawAsDataUrl().then(resolve).catch(reject);
            return;
          }

          ctx.fillStyle = '#FFFDF8';
          ctx.fillRect(0, 0, outW, outH);
          ctx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, outW, outH);
          cleanup();

          const webpDataUrl = canvas.toDataURL('image/webp', quality);
          const compressedDataUrl = webpDataUrl.startsWith('data:image/webp')
            ? webpDataUrl
            : canvas.toDataURL('image/jpeg', quality);
          resolve(compressedDataUrl);
        } catch {
          cleanup();
          readRawAsDataUrl().then(resolve).catch(reject);
        }
      };

      img.onerror = () => {
        cleanup();
        if (revokeAfter) {
          // Fallback to FileReader if blob URL failed on a quirky WebView
          readRawAsDataUrl()
            .then((dataUrl) => decodeAndCompress(dataUrl))
            .catch(reject);
        } else {
          reject(new Error('解析图片格式失败，建议换一张 JPG/PNG 照片试试'));
        }
      };

      img.src = srcUrl;
    };

    if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
      try {
        const blobUrl = URL.createObjectURL(file);
        decodeAndCompress(blobUrl, blobUrl);
        return;
      } catch {
        // Fall through to FileReader
      }
    }

    readRawAsDataUrl()
      .then((dataUrl) => decodeAndCompress(dataUrl))
      .catch(reject);
  });
}

/**
/**
 * Preserves the full uploaded photo proportions, compresses efficiently to a lightweight Data URL,
 * allowing full range of visual repositioning within the 4:3 Polaroid viewport.
 */
export function processPolaroidPhotoFile(
  file: File,
  maxWidth = 1080,
  quality = 0.82
): Promise<string> {
  return compressImageFile(file, {
    maxWidth,
    maxHeight: 1440,
    cropAspect: null,
    quality,
  });
}

/**
 * Processes a photo for couple avatar: center-crops to a 1:1 square,
 * resizes to square dimension (default 360x360), and compresses to a lightweight Data URL.
 */
export function processAvatarPhotoFile(
  file: File,
  size = 360,
  quality = 0.86
): Promise<string> {
  return compressImageFile(file, {
    maxWidth: size,
    maxHeight: size,
    cropAspect: 1,
    quality,
  });
}
