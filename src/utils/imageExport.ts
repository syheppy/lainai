import {
  MemoryCardRatio,
  MemoryFilterStyle,
  MemoryItem,
  PolaroidFrameStyle,
} from '../types/creamy';
import { resolveMemoryFilterMeta } from './creamyLogic';
import {
  isNativeApp,
  openSystemBrowser,
  saveImageNative,
} from './nativeBridge';

export type ExportImageExt = 'png' | 'jpg' | 'webp';
export type ExportMediaExt = ExportImageExt | 'mp4' | 'webm';

export interface SaveImageOutcome {
  saved: boolean;
  cancelled?: boolean;
  method: 'native' | 'share' | 'download' | 'external';
  message: string;
}

const VALID_CANVAS_BLENDS: ReadonlySet<string> = new Set([
  'source-over',
  'multiply',
  'screen',
  'overlay',
  'darken',
  'lighten',
  'color-dodge',
  'color-burn',
  'hard-light',
  'soft-light',
  'difference',
  'exclusion',
]);

export function sanitizeExportSegment(input: string, fallback = 'memory'): string {
  const cleaned = String(input || '')
    .trim()
    .replace(/[\\/:*?"<>|\x00-\x1f]+/g, '')
    .replace(/\s+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 28);
  return cleaned || fallback;
}

export function extractDateStamp(dateText?: string): string {
  if (!dateText) return '';
  const m = String(dateText).match(/(\d{4})[.\-/年](\d{1,2})[.\-/月](\d{1,2})/);
  if (!m) return '';
  return `${m[1]}${m[2].padStart(2, '0')}${m[3].padStart(2, '0')}`;
}

export function buildSafeExportFileName(
  title: string,
  dateText?: string,
  suffix = '',
  ext: ExportMediaExt = 'png'
): string {
  const parts = ['方糖小馆'];
  const stamp = extractDateStamp(dateText);
  if (stamp) parts.push(stamp);
  parts.push(sanitizeExportSegment(title, '心动瞬间'));
  const cleanSuffix = sanitizeExportSegment(suffix, '');
  if (cleanSuffix) parts.push(cleanSuffix);
  return `${parts.join('_')}.${ext}`;
}

export function inferExtensionFromMime(
  mimeType: string,
  fallbackUrl?: string
): ExportImageExt {
  const lower = (mimeType || '').toLowerCase();
  if (lower.includes('png')) return 'png';
  if (lower.includes('webp')) return 'webp';
  if (lower.includes('jpeg') || lower.includes('jpg')) return 'jpg';
  const urlLower = (fallbackUrl || '').toLowerCase();
  if (urlLower.includes('.png')) return 'png';
  if (urlLower.includes('.webp')) return 'webp';
  return 'jpg';
}

export function computeCoverCropRect(
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number,
  posX = 50,
  posY = 50
): { sx: number; sy: number; sw: number; sh: number } {
  const safeSrcW = Math.max(1, srcW);
  const safeSrcH = Math.max(1, srcH);
  const safeDstW = Math.max(1, dstW);
  const safeDstH = Math.max(1, dstH);

  const clampedX = Math.max(0, Math.min(100, Number.isFinite(posX) ? posX : 50));
  const clampedY = Math.max(0, Math.min(100, Number.isFinite(posY) ? posY : 50));

  const srcAspect = safeSrcW / safeSrcH;
  const dstAspect = safeDstW / safeDstH;

  if (srcAspect > dstAspect) {
    const sw = safeSrcH * dstAspect;
    const slackX = Math.max(0, safeSrcW - sw);
    return {
      sx: slackX * (clampedX / 100),
      sy: 0,
      sw,
      sh: safeSrcH,
    };
  }

  const sh = safeSrcW / dstAspect;
  const slackY = Math.max(0, safeSrcH - sh);
  return {
    sx: 0,
    sy: slackY * (clampedY / 100),
    sw: safeSrcW,
    sh,
  };
}

export function splitGradientArgs(inner: string): string[] {
  const result: string[] = [];
  let depth = 0;
  let current = '';
  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i];
    if (ch === '(') depth += 1;
    else if (ch === ')' && depth > 0) depth -= 1;
    if (ch === ',' && depth === 0) {
      if (current.trim()) result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) result.push(current.trim());
  return result;
}

export interface GradientStopSpec {
  color: string;
  offset: number;
}

function normalizeCssColorStops(rawStops: string[]): GradientStopSpec[] {
  if (rawStops.length === 0) return [];
  const parsed = rawStops.map((token, idx) => {
    const m = token.trim().match(/^(.*?)(\s+(-?\d+(?:\.\d+)?)%\s*)?$/);
    const color = (m?.[1] || token).trim() || 'transparent';
    const pctRaw = m?.[3];
    let offset: number | null = null;
    if (pctRaw !== undefined) {
      offset = Math.max(0, Math.min(1, Number(pctRaw) / 100));
    } else if (idx === 0) {
      offset = 0;
    } else if (idx === rawStops.length - 1) {
      offset = 1;
    }
    return { color, offset };
  });

  // Fill any intermediate unspecified stops linearly
  const total = parsed.length;
  return parsed.map((item, idx) => ({
    color: item.color === 'transparent' ? 'rgba(0,0,0,0)' : item.color,
    offset:
      item.offset !== null
        ? item.offset
        : total > 1
          ? idx / (total - 1)
          : 0,
  }));
}

export interface LinearGradientSpec {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  stops: GradientStopSpec[];
}

export function parseLinearGradientSpec(
  bg: string,
  width: number,
  height: number
): LinearGradientSpec | null {
  const m = bg.trim().match(/^linear-gradient\(([\s\S]+)\)$/i);
  if (!m) return null;
  const args = splitGradientArgs(m[1]);
  if (args.length < 2) return null;

  let angleDeg = 180; // default `to bottom`
  let stopStartIndex = 0;
  const first = args[0].toLowerCase();
  if (first.endsWith('deg')) {
    const parsed = parseFloat(first);
    if (Number.isFinite(parsed)) {
      angleDeg = parsed;
      stopStartIndex = 1;
    }
  } else if (first.startsWith('to ')) {
    stopStartIndex = 1;
    if (first === 'to top') angleDeg = 0;
    else if (first === 'to right') angleDeg = 90;
    else if (first === 'to bottom') angleDeg = 180;
    else if (first === 'to left') angleDeg = 270;
  }

  const rad = ((angleDeg - 90) * Math.PI) / 180;
  const cx = width / 2;
  const cy = height / 2;
  const halfLen =
    (Math.abs(width * Math.cos(rad)) + Math.abs(height * Math.sin(rad))) / 2;
  const dx = Math.cos(rad) * halfLen;
  const dy = Math.sin(rad) * halfLen;

  return {
    x0: cx - dx,
    y0: cy - dy,
    x1: cx + dx,
    y1: cy + dy,
    stops: normalizeCssColorStops(args.slice(stopStartIndex)),
  };
}

export interface RadialGradientSpec {
  cx: number;
  cy: number;
  r1: number;
  stops: GradientStopSpec[];
}

export function parseRadialGradientSpec(
  bg: string,
  width: number,
  height: number
): RadialGradientSpec | null {
  const m = bg.trim().match(/^radial-gradient\(([\s\S]+)\)$/i);
  if (!m) return null;
  const args = splitGradientArgs(m[1]);
  if (args.length < 2) return null;

  let cxPct = 50;
  let cyPct = 50;
  let stopStartIndex = 0;

  const first = args[0].toLowerCase();
  if (first.includes('circle') || first.includes('ellipse') || first.includes('at ')) {
    stopStartIndex = 1;
    const atMatch = first.match(/at\s+(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%/);
    if (atMatch) {
      cxPct = Number(atMatch[1]);
      cyPct = Number(atMatch[2]);
    }
  }

  const cx = (cxPct / 100) * width;
  const cy = (cyPct / 100) * height;
  const dx = Math.max(cx, width - cx);
  const dy = Math.max(cy, height - cy);
  const r1 = Math.hypot(dx, dy);

  return {
    cx,
    cy,
    r1,
    stops: normalizeCssColorStops(args.slice(stopStartIndex)),
  };
}

export function wrapTextByChars(
  text: string,
  measureWidth: (str: string) => number,
  maxWidth: number,
  maxLines = 3
): string[] {
  const clean = String(text || '').replace(/\r?\n+/g, ' ').trim();
  if (!clean) return [];

  const lines: string[] = [];
  let current = '';

  for (const ch of clean) {
    const candidate = current + ch;
    if (measureWidth(candidate) > maxWidth && current.length > 0) {
      lines.push(current);
      if (lines.length >= maxLines) {
        // Append ellipsis cleanly on the final allowed line
        let last = lines[maxLines - 1];
        while (last.length > 1 && measureWidth(`${last}…`) > maxWidth) {
          last = last.slice(0, -1);
        }
        lines[maxLines - 1] = `${last}…`;
        return lines;
      }
      current = ch === ' ' ? '' : ch;
    } else {
      current = candidate;
    }
  }

  if (current) {
    lines.push(current);
  }
  return lines.slice(0, maxLines);
}

function isIosTouchBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return (
    /iP(hone|ad|od)/i.test(ua) ||
    (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)
  );
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('读取图片数据失败'));
    reader.readAsDataURL(blob);
  });
}

function dataUrlToBlob(dataUrl: string): Blob {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx < 0) {
    throw new Error('无效图片数据');
  }
  const header = dataUrl.slice(0, commaIdx);
  const mimeMatch = header.match(/^data:([^;]+)/i);
  const mime = mimeMatch ? mimeMatch[1] : 'image/png';
  const base64 = dataUrl.slice(commaIdx + 1);
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

async function fetchMediaAsBlobAndDataUrl(url: string): Promise<{
  blob: Blob;
  dataUrl: string;
  mimeType: string;
}> {
  if (url.startsWith('data:')) {
    const blob = dataUrlToBlob(url);
    return {
      blob,
      dataUrl: url,
      mimeType: blob.type || 'image/jpeg',
    };
  }

  const res = await fetch(url, {
    method: 'GET',
    credentials: 'include',
    mode: 'cors',
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`加载照片失败 (${res.status})`);
  }
  const blob = await res.blob();
  const dataUrl = await blobToDataUrl(blob);
  return {
    blob,
    dataUrl,
    mimeType: blob.type || res.headers.get('content-type') || 'image/jpeg',
  };
}

function loadImageFromBlob(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.decoding = 'sync';
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('解码照片失败'));
    };
    img.src = url;
  });
}

function serializeSvgToBlob(
  svgEl: SVGSVGElement,
  targetW: number,
  targetH: number
): Blob {
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', String(targetW));
  clone.setAttribute('height', String(targetH));
  if (!clone.getAttribute('viewBox')) {
    const rect = svgEl.getBoundingClientRect();
    const vbW = Math.round(rect.width) || 400;
    const vbH = Math.round(rect.height) || 300;
    clone.setAttribute('viewBox', `0 0 ${vbW} ${vbH}`);
  }
  const xml = new XMLSerializer().serializeToString(clone);
  return new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
}

function paintCssBackground(
  ctx: CanvasRenderingContext2D,
  bg: string,
  w: number,
  h: number
): void {
  const trimmed = bg.trim();
  if (trimmed.startsWith('linear-gradient')) {
    const spec = parseLinearGradientSpec(trimmed, w, h);
    if (spec && spec.stops.length > 0) {
      const grad = ctx.createLinearGradient(spec.x0, spec.y0, spec.x1, spec.y1);
      for (const stop of spec.stops) {
        grad.addColorStop(stop.offset, stop.color);
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      return;
    }
  } else if (trimmed.startsWith('radial-gradient')) {
    const spec = parseRadialGradientSpec(trimmed, w, h);
    if (spec && spec.stops.length > 0) {
      const grad = ctx.createRadialGradient(
        spec.cx,
        spec.cy,
        0,
        spec.cx,
        spec.cy,
        Math.max(1, spec.r1)
      );
      for (const stop of spec.stops) {
        grad.addColorStop(stop.offset, stop.color);
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      return;
    }
  }
  ctx.fillStyle = trimmed;
  ctx.fillRect(0, 0, w, h);
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function appendAttachmentDownloadParam(url: string): string {
  if (!url || url.startsWith('data:') || url.startsWith('blob:')) return '';
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}download=1`;
}

function triggerBrowserAnchorDownload(blob: Blob, fileName: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = fileName;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => {
    URL.revokeObjectURL(objectUrl);
  }, 15_000);
}

export async function persistImageOutput(opts: {
  blob: Blob;
  dataUrl: string;
  fileName: string;
  fallbackRemoteUrl?: string;
}): Promise<SaveImageOutcome> {
  const { blob, dataUrl, fileName, fallbackRemoteUrl } = opts;

  if (isNativeApp()) {
    const nativeRes = await saveImageNative(dataUrl, fileName);
    if (nativeRes.ok) {
      return {
        saved: true,
        method: 'native',
        message: '已保存到手机相册（方糖小馆）♡',
      };
    }
    if (nativeRes.supported) {
      throw new Error(nativeRes.error || '写入手机相册失败');
    }
    // Older APK build without KeepAlive.saveImageToGallery:
    const attachUrl = fallbackRemoteUrl
      ? appendAttachmentDownloadParam(fallbackRemoteUrl)
      : '';
    if (attachUrl) {
      await openSystemBrowser(attachUrl);
      return {
        saved: true,
        method: 'external',
        message: '已调用系统浏览器下载图片 ✨',
      };
    }
  }

  // On iOS Safari / iPadOS PWA, Web Share sheet provides native "Save Image" straight to Photos
  if (
    isIosTouchBrowser() &&
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof File !== 'undefined'
  ) {
    try {
      const file = new File([blob], fileName, {
        type: blob.type || 'image/png',
      });
      if (!navigator.canShare || navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: '方糖小馆 · 珍藏照片',
        });
        return {
          saved: true,
          method: 'share',
          message: '请在弹出菜单选择「存储图像」即可存入相册 ♡',
        };
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return {
          saved: false,
          cancelled: true,
          method: 'share',
          message: '已取消保存',
        };
      }
      // Fall through to anchor download if share API was blocked
    }
  }

  triggerBrowserAnchorDownload(blob, fileName);
  return {
    saved: true,
    method: 'download',
    message: '已开始下载图片到设备 ♡',
  };
}

export async function exportRawPhotoUrl(opts: {
  resolvedUrl: string;
  title: string;
  dateText?: string;
}): Promise<SaveImageOutcome> {
  const { resolvedUrl, title, dateText } = opts;
  const { blob, dataUrl, mimeType } = await fetchMediaAsBlobAndDataUrl(resolvedUrl);
  const ext = inferExtensionFromMime(mimeType, resolvedUrl);
  const fileName = buildSafeExportFileName(title, dateText, '原图', ext);
  return persistImageOutput({
    blob,
    dataUrl,
    fileName,
    fallbackRemoteUrl: resolvedUrl,
  });
}

export async function exportLiveVideoUrl(opts: {
  resolvedUrl: string;
  title: string;
  dateText?: string;
}): Promise<SaveImageOutcome> {
  const { resolvedUrl, title, dateText } = opts;
  if (!resolvedUrl) {
    throw new Error('没有可保存的实况视频');
  }

  if (isNativeApp()) {
    const attachUrl = appendAttachmentDownloadParam(resolvedUrl);
    if (attachUrl) {
      await openSystemBrowser(attachUrl);
      return {
        saved: true,
        method: 'external',
        message: '已调用系统浏览器下载实况视频 ✨',
      };
    }
  }

  const res = await fetch(resolvedUrl, { credentials: 'include' });
  if (!res.ok) {
    throw new Error('拉取实况视频失败，请检查网络后重试');
  }
  const blob = await res.blob();
  const mime = (blob.type || res.headers.get('content-type') || 'video/mp4').toLowerCase();
  const ext = mime.includes('webm') ? 'webm' : 'mp4';
  const fileName = buildSafeExportFileName(title, dateText, '实况', ext);

  if (
    isIosTouchBrowser() &&
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof File !== 'undefined'
  ) {
    try {
      const file = new File([blob], fileName, {
        type: mime.startsWith('video/') ? mime : 'video/mp4',
      });
      if (!navigator.canShare || navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: '方糖小馆 · 实况记忆',
        });
        return {
          saved: true,
          method: 'share',
          message: '请在弹出菜单选择「存储视频」即可存入相册 ♡',
        };
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return {
          saved: false,
          cancelled: true,
          method: 'share',
          message: '已取消保存',
        };
      }
    }
  }

  triggerBrowserAnchorDownload(blob, fileName);
  return {
    saved: true,
    method: 'download',
    message: '已开始下载实况视频到设备 ♡',
  };
}

export interface PolaroidKeepsakeRenderOptions {
  memory: Pick<MemoryItem, 'id' | 'title' | 'caption' | 'location' | 'date'>;
  resolvedPhotoUrl?: string;
  photoPosition?: { x: number; y: number };
  frameStyle?: PolaroidFrameStyle;
  filterStyle?: MemoryFilterStyle;
  cardRatio?: MemoryCardRatio;
  viewportEl?: HTMLElement | null;
}

export async function exportPolaroidKeepsakeImage(
  opts: PolaroidKeepsakeRenderOptions
): Promise<SaveImageOutcome> {
  const {
    memory,
    resolvedPhotoUrl,
    photoPosition = { x: 50, y: 50 },
    frameStyle = 'washi_tape',
    filterStyle = 'original',
    cardRatio = 'short',
    viewportEl,
  } = opts;

  const filterMeta = resolveMemoryFilterMeta(filterStyle);
  const cardWidth = 1080;
  const padX = 56;
  const padTop = 56;
  const vpW = cardWidth - padX * 2; // 968
  const vpH =
    cardRatio === 'tall'
      ? Math.round((vpW * 4) / 3)
      : Math.round((vpW * 3) / 4);

  // 1. Render isolated media + filter viewport onto offscreen canvas
  const vpCanvas = document.createElement('canvas');
  vpCanvas.width = vpW;
  vpCanvas.height = vpH;
  const vpCtx = vpCanvas.getContext('2d');
  if (!vpCtx) {
    throw new Error('当前环境不支持高清导出画布');
  }

  vpCtx.fillStyle = '#FFF5F7';
  vpCtx.fillRect(0, 0, vpW, vpH);

  let drewBaseVisual = false;

  if (resolvedPhotoUrl) {
    try {
      const { blob } = await fetchMediaAsBlobAndDataUrl(resolvedPhotoUrl);
      const photoImg = await loadImageFromBlob(blob);
      const { sx, sy, sw, sh } = computeCoverCropRect(
        photoImg.naturalWidth || photoImg.width,
        photoImg.naturalHeight || photoImg.height,
        vpW,
        vpH,
        photoPosition.x,
        photoPosition.y
      );
      vpCtx.save();
      if (filterMeta.cssFilter !== 'none' && 'filter' in vpCtx) {
        vpCtx.filter = filterMeta.cssFilter;
      }
      vpCtx.drawImage(photoImg, sx, sy, sw, sh, 0, 0, vpW, vpH);
      vpCtx.restore();
      drewBaseVisual = true;
    } catch (err) {
      if (!viewportEl) {
        throw err;
      }
    }
  }

  if (!drewBaseVisual && viewportEl) {
    const sceneSvg = Array.from(viewportEl.querySelectorAll('svg')).find(
      (svg) =>
        !(svg.getAttribute('data-testid') || '').startsWith(
          'polaroid-frame-overlay-'
        )
    );
    if (sceneSvg) {
      const svgBlob = serializeSvgToBlob(sceneSvg, vpW, vpH);
      const svgImg = await loadImageFromBlob(svgBlob);
      vpCtx.save();
      if (filterMeta.cssFilter !== 'none' && 'filter' in vpCtx) {
        vpCtx.filter = filterMeta.cssFilter;
      }
      vpCtx.drawImage(svgImg, 0, 0, vpW, vpH);
      vpCtx.restore();
      drewBaseVisual = true;
    }
  }

  if (!drewBaseVisual) {
    throw new Error('未找到可导出的照片画面');
  }

  // Apply CSSgram dual-blend grading layers faithfully in isolated viewport canvas
  if (filterMeta.underlayBg) {
    vpCtx.save();
    const blend = filterMeta.underlayBlend || 'source-over';
    if (VALID_CANVAS_BLENDS.has(blend)) {
      vpCtx.globalCompositeOperation = blend as GlobalCompositeOperation;
    }
    vpCtx.globalAlpha = filterMeta.underlayOpacity ?? 1;
    paintCssBackground(vpCtx, filterMeta.underlayBg, vpW, vpH);
    vpCtx.restore();
  }

  if (filterMeta.overlayBg) {
    vpCtx.save();
    const blend = filterMeta.overlayBlend || 'source-over';
    if (VALID_CANVAS_BLENDS.has(blend)) {
      vpCtx.globalCompositeOperation = blend as GlobalCompositeOperation;
    }
    vpCtx.globalAlpha = filterMeta.overlayOpacity ?? 1;
    paintCssBackground(vpCtx, filterMeta.overlayBg, vpW, vpH);
    vpCtx.restore();
  }

  if (filterStyle !== 'original') {
    const vignette = vpCtx.createRadialGradient(
      vpW / 2,
      vpH / 2,
      vpW * 0.36,
      vpW / 2,
      vpH / 2,
      Math.hypot(vpW / 2, vpH / 2)
    );
    vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vignette.addColorStop(1, 'rgba(32, 20, 24, 0.14)');
    vpCtx.fillStyle = vignette;
    vpCtx.fillRect(0, 0, vpW, vpH);
  }

  // 2. Serialize Polaroid Frame SVG overlay if present
  let frameOverlayImg: HTMLImageElement | null = null;
  if (frameStyle !== 'classic_cream' && viewportEl) {
    const frameSvg = viewportEl.querySelector(
      `svg[data-testid="polaroid-frame-overlay-${frameStyle}"]`
    ) as SVGSVGElement | null;
    if (frameSvg) {
      try {
        const frameBlob = serializeSvgToBlob(frameSvg, vpW, vpH);
        frameOverlayImg = await loadImageFromBlob(frameBlob);
      } catch {
        frameOverlayImg = null;
      }
    }
  }

  // 3. Measure typography block to determine Polaroid bottom chin height cleanly
  const fontFamily =
    '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d');
  if (!mCtx) {
    throw new Error('初始化导出文字排版失败');
  }
  mCtx.font = `400 26px ${fontFamily}`;
  const captionLines = wrapTextByChars(
    memory.caption || '',
    (txt) => mCtx.measureText(txt).width,
    vpW - 12,
    3
  );

  const captionBlockHeight =
    captionLines.length > 0 ? captionLines.length * 40 + 18 : 8;
  const chinHeight = 148 + captionBlockHeight;
  const cardHeight = padTop + vpH + chinHeight;

  // 4. Composite complete Polaroid keepsake card
  const cardCanvas = document.createElement('canvas');
  cardCanvas.width = cardWidth;
  cardCanvas.height = cardHeight;
  const ctx = cardCanvas.getContext('2d');
  if (!ctx) {
    throw new Error('创建拍立得卡片画布失败');
  }

  // Warm paper backdrop
  ctx.fillStyle = '#FFFDF9';
  drawRoundedRectPath(ctx, 0, 0, cardWidth, cardHeight, 36);
  ctx.fill();

  // Soft warm paper gradient wash
  const paperWash = ctx.createLinearGradient(0, 0, 0, cardHeight);
  paperWash.addColorStop(0, 'rgba(255, 248, 243, 0.36)');
  paperWash.addColorStop(1, 'rgba(255, 253, 249, 0)');
  ctx.fillStyle = paperWash;
  drawRoundedRectPath(ctx, 0, 0, cardWidth, cardHeight, 36);
  ctx.fill();

  // Outer card border
  ctx.strokeStyle = '#EFE0D6';
  ctx.lineWidth = 3;
  drawRoundedRectPath(ctx, 1.5, 1.5, cardWidth - 3, cardHeight - 3, 35);
  ctx.stroke();

  // Clipped Polaroid viewport + frame overlay
  ctx.save();
  drawRoundedRectPath(ctx, padX, padTop, vpW, vpH, 22);
  ctx.clip();
  ctx.drawImage(vpCanvas, padX, padTop);
  if (frameOverlayImg) {
    ctx.drawImage(frameOverlayImg, padX, padTop, vpW, vpH);
  }
  ctx.restore();

  // Viewport subtle hairline frame
  ctx.strokeStyle = '#F2E2D8';
  ctx.lineWidth = 2;
  drawRoundedRectPath(ctx, padX, padTop, vpW, vpH, 22);
  ctx.stroke();

  // Handwritten Chin Typography
  let textY = padTop + vpH + 56;
  ctx.fillStyle = '#4A3E3D';
  ctx.font = `700 36px ${fontFamily}`;
  ctx.textBaseline = 'alphabetic';
  const titleLines = wrapTextByChars(
    memory.title || '心动瞬间',
    (txt) => ctx.measureText(txt).width,
    vpW - 12,
    1
  );
  ctx.fillText(titleLines[0] || '心动瞬间', padX + 4, textY);

  textY += 44;
  if (captionLines.length > 0) {
    ctx.fillStyle = '#6B5456';
    ctx.font = `400 26px ${fontFamily}`;
    for (const line of captionLines) {
      ctx.fillText(line, padX + 4, textY);
      textY += 40;
    }
    textY += 8;
  }

  // Subtle divider line above location/date footer
  const footerLineY = cardHeight - 76;
  ctx.strokeStyle = '#F5E8E0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX + 4, footerLineY);
  ctx.lineTo(cardWidth - padX - 4, footerLineY);
  ctx.stroke();

  const metaY = cardHeight - 36;
  ctx.font = `500 22px ${fontFamily}`;
  ctx.fillStyle = '#9A8987';
  const locationText = memory.location
    ? `📍 ${memory.location}`
    : '♡ 方糖小馆';
  ctx.fillText(locationText, padX + 4, metaY);

  const rightMeta = `${memory.date || ''} · 方糖小馆`.replace(/^\s*·\s*/, '');
  ctx.textAlign = 'right';
  ctx.fillStyle = '#B099A0';
  ctx.fillText(rightMeta, cardWidth - padX - 4, metaY);
  ctx.textAlign = 'left';

  const pngBlob = await new Promise<Blob>((resolve, reject) => {
    cardCanvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error('生成拍立得图片失败'));
      },
      'image/png',
      1
    );
  });

  const dataUrl = cardCanvas.toDataURL('image/png', 1);
  const fileName = buildSafeExportFileName(
    memory.title || '心动瞬间',
    memory.date,
    '拍立得',
    'png'
  );

  return persistImageOutput({
    blob: pngBlob,
    dataUrl,
    fileName,
    fallbackRemoteUrl: resolvedPhotoUrl,
  });
}
