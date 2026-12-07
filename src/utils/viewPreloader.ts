import { resolveThumbnailUrl } from './cloudSync';

const decodedUrlCache = new Set<string>();
const MAX_DECODED_CACHE = 180;

/**
 * Pre-decodes lightweight thumbnail (NEVER multi-MB full-res original) on pointerdown
 * so the subsequent 120Hz card open flight suffers zero image-decoder contention.
 */
export function preloadImageDecode(rawUrl?: string | null): void {
  if (!rawUrl || typeof window === 'undefined') return;
  const resolved = resolveThumbnailUrl(rawUrl);
  if (!resolved || decodedUrlCache.has(resolved)) return;

  if (decodedUrlCache.size >= MAX_DECODED_CACHE) {
    const oldest = decodedUrlCache.values().next().value;
    if (oldest) decodedUrlCache.delete(oldest);
  }
  decodedUrlCache.add(resolved);

  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = resolved;
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {
        // Ignore decode aborts
      });
    }
  } catch {
    // Ignore image preload failures
  }
}

let hasScheduledWarmup = false;

/**
 * Warms up ALL lazy secondary & modal JS chunks during idle frames soon after boot,
 * guaranteeing 0ms Suspense waterfall and 120fps instant push on every secondary page.
 */
export function scheduleSecondaryChunksWarmup(): void {
  if (hasScheduledWarmup || typeof window === 'undefined') return;
  hasScheduledWarmup = true;

  const loaders: Array<() => Promise<unknown>> = [
    () => import('../components/secondary/MemoryCreateSecondaryView'),
    () => import('../components/CalendarSecondaryView'),
    () => import('../components/secondary/KitchenOrdersSecondaryView'),
    () => import('../components/secondary/SavingsJarSecondaryView'),
    () => import('../components/secondary/BlindBoxSecondaryView'),
    () => import('../components/secondary/CoupleQASecondaryView'),
    () => import('../components/secondary/LoveLettersSecondaryView'),
    () => import('../components/secondary/PetDiarySecondaryView'),
    () => import('../components/secondary/MemoryStarMapSecondaryView'),
    () => import('../components/CouponStudioSecondaryView'),
    () => import('../components/PlanView'),
    () => import('../components/secondary/PlanCreateSecondaryView'),
    () => import('../components/secondary/PlanDetailSecondaryView'),
    () => import('../components/AvatarPickerModal'),
  ];

  const runNext = (idx: number) => {
    if (idx >= loaders.length) return;
    const step = () => {
      loaders[idx]().catch(() => {});
      window.setTimeout(() => runNext(idx + 1), 90);
    };
    const ric = (
      window as unknown as {
        requestIdleCallback?: (
          cb: () => void,
          opts?: { timeout: number }
        ) => number;
      }
    ).requestIdleCallback;
    if (typeof ric === 'function') {
      ric(step, { timeout: 1500 });
    } else {
      window.setTimeout(step, 80);
    }
  };

  window.setTimeout(() => runNext(0), 750);
}
