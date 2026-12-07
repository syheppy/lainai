/**
 * Live Photo (实况照片) Parser & Media Processor
 *
 * 1. Automatically detects and splits Android Motion Photos (Pixel / Xiaomi / OPPO /
 *    vivo / Huawei / Honor / Samsung single-JPG embedded MP4 files) with zero user effort.
 * 2. Extracts crisp cover thumbnails + duration metadata from short video files (MP4/MOV/WebM)
 *    for universal iOS / Android fallback.
 */

export const MAX_LIVE_VIDEO_BYTES = 12 * 1024 * 1024; // 12MB (safe margin under Nginx 15MB)
export const RECOMMENDED_LIVE_MAX_SEC = 8; // Recommended & capped live playback duration
export const MAX_LIVE_PLAYBACK_SEC = 8;

const VIDEO_FTYP_BRANDS = new Set([
  'mp41',
  'mp42',
  'isom',
  'iso2',
  'iso5',
  'iso6',
  'qt  ',
  'M4V ',
  'm4v ',
  'avc1',
  'mp71',
  '3gp4',
  '3gp5',
  '3gp6',
  '3g2a',
  'dash',
  'f4v ',
]);

const STILL_ONLY_FTYP_BRANDS = new Set([
  'mif1',
  'msf1',
  'heic',
  'heix',
  'hevc',
  'hevx',
  'avif',
  'avis',
]);

const VALID_TOP_LEVEL_MP4_BOXES = new Set([
  'ftyp',
  'moov',
  'mdat',
  'free',
  'skip',
  'wide',
  'uuid',
  'meta',
  'pdin',
  'moof',
  'mfra',
  'styp',
  'sidx',
  'prft',
  'emsg',
]);

function readAscii(bytes: Uint8Array, offset: number, length: number): string {
  let out = '';
  const end = Math.min(bytes.length, offset + length);
  for (let i = offset; i < end; i++) {
    out += String.fromCharCode(bytes[i]);
  }
  return out;
}

function readUInt32BE(bytes: Uint8Array, offset: number): number {
  return (
    ((bytes[offset] << 24) >>> 0) +
    (bytes[offset + 1] << 16) +
    (bytes[offset + 2] << 8) +
    bytes[offset + 3]
  );
}

function indexOfAscii(
  bytes: Uint8Array,
  needle: string,
  fromIndex = 0,
  maxEnd = bytes.length
): number {
  const nLen = needle.length;
  if (nLen === 0 || maxEnd - fromIndex < nLen) return -1;
  const first = needle.charCodeAt(0);
  const limit = Math.min(maxEnd, bytes.length) - nLen;
  for (let i = Math.max(0, fromIndex); i <= limit; i++) {
    if (bytes[i] !== first) continue;
    let matched = true;
    for (let j = 1; j < nLen; j++) {
      if (bytes[i + j] !== needle.charCodeAt(j)) {
        matched = false;
        break;
      }
    }
    if (matched) return i;
  }
  return -1;
}

interface Mp4BoundsResult {
  start: number;
  end: number;
  mimeType: string;
}

/**
 * Validates that `bytes` starting at `start` is a structurally sound ISO BMFF MP4/QuickTime
 * video stream (valid ftyp video brand + chained top-level boxes including `moov`),
 * and computes its exact end offset (cleanly trimming any Samsung SEFT trailer if present).
 */
function inspectMp4At(
  bytes: Uint8Array,
  start: number
): Mp4BoundsResult | null {
  if (start < 16 || start + 24 > bytes.length) return null;

  const ftypSize = readUInt32BE(bytes, start);
  if (ftypSize < 16 || ftypSize > 128 || start + ftypSize + 8 > bytes.length) {
    return null;
  }
  if (readAscii(bytes, start + 4, 4) !== 'ftyp') {
    return null;
  }

  const majorBrand = readAscii(bytes, start + 8, 4);
  const brands: string[] = [majorBrand];
  for (let p = start + 16; p + 4 <= start + ftypSize; p += 4) {
    brands.push(readAscii(bytes, p, 4));
  }

  const hasVideoBrand = brands.some((b) => VIDEO_FTYP_BRANDS.has(b));
  if (!hasVideoBrand) return null;
  if (STILL_ONLY_FTYP_BRANDS.has(majorBrand) && !hasVideoBrand) return null;

  let pos = start + ftypSize;
  let sawMoov = false;
  let boxCount = 0;

  while (pos + 8 <= bytes.length && boxCount < 64) {
    const rawSize = readUInt32BE(bytes, pos);
    const boxType = readAscii(bytes, pos + 4, 4);

    if (!VALID_TOP_LEVEL_MP4_BOXES.has(boxType)) {
      // Stop cleanly before vendor trailers (e.g. Samsung SEFT/SEFH) if moov was already found
      break;
    }

    let actualSize = rawSize;
    if (rawSize === 0) {
      actualSize = bytes.length - pos;
    } else if (rawSize === 1) {
      if (pos + 16 > bytes.length) return null;
      const hi = readUInt32BE(bytes, pos + 8);
      const lo = readUInt32BE(bytes, pos + 12);
      actualSize = hi * 0x100000000 + lo;
    }

    if (actualSize < 8 || pos + actualSize > bytes.length) {
      return null;
    }

    if (boxType === 'moov') {
      sawMoov = true;
    }

    pos += actualSize;
    boxCount += 1;
  }

  if (!sawMoov) return null;
  if (pos - start < 32) return null;

  return {
    start,
    end: pos,
    mimeType: 'video/mp4',
  };
}

/**
 * Extracts candidate MP4 start offsets from Google / Xiaomi / OPPO / vivo XMP metadata
 * (both MicroVideo v1 `MicroVideoOffset` and MotionPhoto v2 `Container:Directory`).
 */
function parseXmpVideoStartCandidates(bytes: Uint8Array): number[] {
  const candidates: number[] = [];
  const headerScanLimit = Math.min(bytes.length, 160 * 1024);
  const xmpStart = indexOfAscii(bytes, '<x:xmpmeta', 0, headerScanLimit);
  const rdfStart =
    xmpStart >= 0
      ? xmpStart
      : indexOfAscii(bytes, '<rdf:RDF', 0, headerScanLimit);
  if (rdfStart < 0) return candidates;

  const xmpEndTag = indexOfAscii(bytes, '</x:xmpmeta>', rdfStart, headerScanLimit);
  const rdfEndTag =
    xmpEndTag >= 0
      ? xmpEndTag + 12
      : indexOfAscii(bytes, '</rdf:RDF>', rdfStart, headerScanLimit) + 10;
  const sliceEnd =
    rdfEndTag > rdfStart
      ? Math.min(bytes.length, rdfEndTag)
      : Math.min(bytes.length, rdfStart + 32 * 1024);

  const xmpText = readAscii(bytes, rdfStart, sliceEnd - rdfStart);

  // Format 1: GCamera:MicroVideoOffset="123456" or <GCamera:MicroVideoOffset>123456</...>
  const microOffsetMatch =
    /MicroVideoOffset\s*=\s*["'](\d+)["']/i.exec(xmpText) ||
    /MicroVideoOffset[^>]*>(\d+)</i.exec(xmpText);
  if (microOffsetMatch) {
    const offset = Number(microOffsetMatch[1]);
    if (Number.isFinite(offset) && offset > 32 && offset < bytes.length) {
      candidates.push(bytes.length - offset);
    }
  }

  // Format 2: MotionPhoto v2 Container:Directory Item with video/mp4 or Semantic="MotionPhoto"
  const itemMatches = xmpText.match(/<(?:Container:Item|rdf:li)[\s\S]*?(?:\/>|<\/(?:Container:Item|rdf:li)>)/gi);
  if (itemMatches) {
    for (const block of itemMatches) {
      const isVideoItem =
        /Item:Mime\s*=\s*["']video\/(?:mp4|quicktime)["']/i.test(block) ||
        /Item:Semantic\s*=\s*["']MotionPhoto["']/i.test(block);
      if (!isVideoItem) continue;
      const lenMatch = /Item:Length\s*=\s*["'](\d+)["']/i.exec(block);
      if (lenMatch) {
        const len = Number(lenMatch[1]);
        if (Number.isFinite(len) && len > 32 && len < bytes.length) {
          candidates.push(bytes.length - len);
        }
      }
    }
  }

  return candidates;
}

export interface MotionPhotoExtractionResult {
  imageBytes: Uint8Array;
  videoBytes: Uint8Array;
  videoMimeType: string;
  mp4Offset: number;
}

/**
 * Pure binary extractor for Android Motion Photos (single-file JPEG + appended MP4).
 * Returns null immediately for standard static JPEGs or non-JPEG files.
 */
export function extractMotionPhotoFromBuffer(
  bytes: Uint8Array
): MotionPhotoExtractionResult | null {
  // Must be a JPEG starting with SOI (FF D8)
  if (!bytes || bytes.length < 128 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
    return null;
  }

  let matched: Mp4BoundsResult | null = null;

  // Strategy A: XMP metadata offsets (Pixel / Xiaomi / OPPO / vivo / OnePlus)
  const xmpCandidates = parseXmpVideoStartCandidates(bytes);
  for (const cand of xmpCandidates) {
    const res = inspectMp4At(bytes, cand);
    if (res) {
      matched = res;
      break;
    }
  }

  // Strategy B: Samsung `MotionPhoto_Data` ASCII delimiter
  if (!matched) {
    const samsungMarker = 'MotionPhoto_Data';
    const markerIdx = indexOfAscii(bytes, samsungMarker, 64);
    if (markerIdx >= 64) {
      const res = inspectMp4At(bytes, markerIdx + samsungMarker.length);
      if (res) {
        matched = res;
      }
    }
  }

  // Strategy C: Structural scan for trailing `ftyp` MP4 container (Huawei / Honor / custom MIUI)
  if (!matched) {
    let searchFrom = 64;
    while (searchFrom < bytes.length - 24) {
      const ftypIdx = indexOfAscii(bytes, 'ftyp', searchFrom);
      if (ftypIdx < 4) break;
      const candStart = ftypIdx - 4;
      const res = inspectMp4At(bytes, candStart);
      if (res) {
        matched = res;
        break;
      }
      searchFrom = ftypIdx + 4;
    }
  }

  if (!matched) return null;

  const videoByteLen = matched.end - matched.start;
  if (videoByteLen > MAX_LIVE_VIDEO_BYTES) {
    return null;
  }

  // Trim image slice cleanly to JPEG EOI (FF D9) if directly preceding MP4/marker
  let imageEnd = matched.start;
  const lookbackStart = Math.max(2, matched.start - 64);
  for (let i = matched.start - 2; i >= lookbackStart; i--) {
    if (bytes[i] === 0xff && bytes[i + 1] === 0xd9) {
      imageEnd = i + 2;
      break;
    }
  }

  if (imageEnd < 16) return null;

  return {
    imageBytes: bytes.subarray(0, imageEnd),
    videoBytes: bytes.subarray(matched.start, matched.end),
    videoMimeType: matched.mimeType,
    mp4Offset: matched.start,
  };
}

/**
 * Checks whether a picked File is a video (by MIME type or filename extension).
 */
export function isVideoFile(file: File | null | undefined): boolean {
  if (!file) return false;
  const mime = (file.type || '').toLowerCase();
  if (mime.startsWith('video/')) return true;
  const name = (file.name || '').toLowerCase();
  return /\.(mp4|mov|m4v|webm)$/i.test(name);
}

/**
 * Attempts to detect and split an Android Motion Photo File into a clean static JPEG File
 * plus an MP4 Blob. Returns null if the file is an ordinary static image.
 */
export async function detectAndExtractMotionPhoto(
  file: File
): Promise<{
  stillImageFile: File;
  videoBlob: Blob;
  durationMs?: number;
} | null> {
  if (!file || isVideoFile(file)) return null;
  // Ordinary tiny icons or huge non-JPEG files can skip fast
  if (file.size < 4096 || file.size > 32 * 1024 * 1024) return null;

  const mime = (file.type || '').toLowerCase();
  const name = (file.name || '').toLowerCase();
  const maybeJpeg =
    !mime ||
    mime === 'image/jpeg' ||
    mime === 'image/jpg' ||
    mime === 'application/octet-stream' ||
    /\.(jpe?g)$/i.test(name);
  if (!maybeJpeg) return null;

  try {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const extracted = extractMotionPhotoFromBuffer(bytes);
    if (!extracted) return null;

    const imageCopy = new Uint8Array(extracted.imageBytes.byteLength);
    imageCopy.set(extracted.imageBytes);
    const videoCopy = new Uint8Array(extracted.videoBytes.byteLength);
    videoCopy.set(extracted.videoBytes);

    const stillBlob = new Blob([imageCopy], { type: 'image/jpeg' });
    const stillName = file.name
      ? file.name.replace(/\.[^.]+$/, '.jpg')
      : 'motion-cover.jpg';
    const stillImageFile = new File([stillBlob], stillName, {
      type: 'image/jpeg',
    });
    const videoBlob = new Blob([videoCopy], { type: extracted.videoMimeType });
    const durationMs = await probeVideoDurationMs(videoBlob);

    return {
      stillImageFile,
      videoBlob,
      durationMs,
    };
  } catch {
    return null;
  }
}

/**
 * Probes video duration in milliseconds using an offscreen video element.
 * Returns undefined safely if DOM is unavailable or metadata fails to load.
 */
export function probeVideoDurationMs(blob: Blob): Promise<number | undefined> {
  if (
    typeof document === 'undefined' ||
    typeof URL === 'undefined' ||
    typeof URL.createObjectURL !== 'function'
  ) {
    return Promise.resolve(undefined);
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(blob);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;

    let settled = false;
    const finish = (ms?: number) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      video.onloadedmetadata = null;
      video.onerror = null;
      video.removeAttribute('src');
      try {
        video.load();
      } catch {
        // ignore
      }
      URL.revokeObjectURL(objectUrl);
      resolve(ms);
    };

    const timer = window.setTimeout(() => finish(undefined), 2800);

    video.onloadedmetadata = () => {
      const dur = video.duration;
      if (Number.isFinite(dur) && dur > 0) {
        finish(Math.min(60_000, Math.max(100, Math.round(dur * 1000))));
      } else {
        finish(undefined);
      }
    };
    video.onerror = () => finish(undefined);
    video.src = objectUrl;
  });
}

export interface VideoCoverExtractionResult {
  coverDataUrl: string;
  videoBlob: Blob;
  durationMs?: number;
  exceededRecommendedDuration: boolean;
}

/**
 * Extracts a crisp cover DataURL + duration from a user-selected short video (MP4/MOV/WebM)
 * so any iOS/Android phone can create a Live Photo Polaroid directly from a short clip.
 */
export function extractCoverFromVideoFile(
  file: File,
  options: { maxWidth?: number; maxHeight?: number; quality?: number } = {}
): Promise<VideoCoverExtractionResult> {
  const { maxWidth = 1080, maxHeight = 1440, quality = 0.84 } = options;

  if (!file) {
    return Promise.reject(new Error('请选择有效的视频文件'));
  }
  if (file.size > MAX_LIVE_VIDEO_BYTES) {
    return Promise.reject(
      new Error('实况视频体积不能超过 12MB 哦，请换一段更轻巧的短视频 ♡')
    );
  }

  return new Promise((resolve, reject) => {
    if (
      typeof document === 'undefined' ||
      typeof URL === 'undefined' ||
      typeof URL.createObjectURL !== 'function'
    ) {
      reject(new Error('当前环境不支持解析实况视频'));
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.crossOrigin = 'anonymous';

    let settled = false;
    const cleanup = () => {
      window.clearTimeout(timeoutId);
      video.onloadedmetadata = null;
      video.onloadeddata = null;
      video.onseeked = null;
      video.onerror = null;
      video.pause();
      video.removeAttribute('src');
      try {
        video.load();
      } catch {
        // ignore
      }
      URL.revokeObjectURL(objectUrl);
    };

    const fail = (message: string) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error(message));
    };

    const captureFrame = () => {
      if (settled) return;
      try {
        const vw = video.videoWidth || 720;
        const vh = video.videoHeight || 960;
        const scale = Math.min(maxWidth / vw, maxHeight / vh, 1);
        const outW = Math.max(1, Math.round(vw * scale));
        const outH = Math.max(1, Math.round(vh * scale));

        const canvas = document.createElement('canvas');
        canvas.width = outW;
        canvas.height = outH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          fail('无法截取实况视频封面，请重试');
          return;
        }
        ctx.fillStyle = '#FFFDF8';
        ctx.fillRect(0, 0, outW, outH);
        ctx.drawImage(video, 0, 0, vw, vh, 0, 0, outW, outH);

        const webpUrl = canvas.toDataURL('image/webp', quality);
        const coverDataUrl = webpUrl.startsWith('data:image/webp')
          ? webpUrl
          : canvas.toDataURL('image/jpeg', quality);

        const rawDurSec =
          Number.isFinite(video.duration) && video.duration > 0
            ? video.duration
            : undefined;
        const durationMs = rawDurSec
          ? Math.min(60_000, Math.max(100, Math.round(rawDurSec * 1000)))
          : undefined;
        const exceededRecommendedDuration = Boolean(
          rawDurSec && rawDurSec > RECOMMENDED_LIVE_MAX_SEC + 0.4
        );

        settled = true;
        cleanup();
        resolve({
          coverDataUrl,
          videoBlob: file,
          durationMs,
          exceededRecommendedDuration,
        });
      } catch {
        fail('解析视频画面失败，请换一段 MP4/MOV 视频试试');
      }
    };

    const timeoutId = window.setTimeout(() => {
      if (video.readyState >= 2 && video.videoWidth > 0) {
        captureFrame();
      } else {
        fail('读取视频超时，建议换一段 MP4 短视频再试');
      }
    }, 9000);

    let sought = false;
    video.onloadedmetadata = () => {
      const targetTime =
        Number.isFinite(video.duration) && video.duration > 0.35
          ? Math.min(0.25, video.duration * 0.1)
          : 0;
      if (targetTime > 0 && !sought) {
        sought = true;
        try {
          video.currentTime = targetTime;
        } catch {
          // Fall back to loadeddata frame
        }
      }
    };

    video.onseeked = () => {
      if (video.videoWidth > 0) {
        captureFrame();
      }
    };

    video.onloadeddata = () => {
      if (!sought && video.videoWidth > 0) {
        captureFrame();
      }
    };

    video.onerror = () => {
      fail('无法解析该视频格式，建议选择 MP4 / MOV / WebM 实况视频');
    };

    video.src = objectUrl;
  });
}

/**
 * Validates a video file to attach as a Live Photo clip to an existing still photo.
 */
export async function validateAndProbeLiveVideoFile(
  file: File
): Promise<{
  videoBlob: Blob;
  durationMs?: number;
  exceededRecommendedDuration: boolean;
}> {
  if (!file) {
    throw new Error('请选择有效的实况视频文件');
  }
  if (!isVideoFile(file)) {
    throw new Error('请选择 MP4 / MOV / WebM 格式的实况视频哦');
  }
  if (file.size > MAX_LIVE_VIDEO_BYTES) {
    throw new Error('实况视频体积超过 12MB 上限，请换一段更轻巧的视频 ♡');
  }
  const durationMs = await probeVideoDurationMs(file);
  const exceededRecommendedDuration = Boolean(
    durationMs && durationMs > (RECOMMENDED_LIVE_MAX_SEC + 0.4) * 1000
  );
  return {
    videoBlob: file,
    durationMs,
    exceededRecommendedDuration,
  };
}
