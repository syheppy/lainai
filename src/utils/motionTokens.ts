import { NavTabId, SecondaryPageRoute } from '../types/creamy';

export const CREAMY_SPRING_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
export const CREAMY_PILL_EASE = 'cubic-bezier(0.32, 0.72, 0, 1)';

export const MORPH_ENTER_DURATION_SEC = 0.24;
export const MORPH_EXIT_DURATION_SEC = 0.2;
export const SHEET_PUSH_DURATION_SEC = 0.22;
export const SHEET_POP_DURATION_SEC = 0.18;

export const ANDROID_SYSTEM_EDGE_PX = 36;

export const BASE_STAGE_DEPTH_SCALE = 0.955;
export const BASE_STAGE_ORIGIN_X = 0.5;
export const BASE_STAGE_ORIGIN_Y = 0.42;

export const PRIMARY_NAV_ORDER: NavTabId[] = [
  'home',
  'chat',
  'order',
  'pet',
  'more',
];

export interface PlainRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface ShellMorphTransform {
  x: number;
  y: number;
  scale: number;
}

export interface VisibleMorphTarget {
  cardElement: HTMLElement;
  mediaRect: PlainRect;
  cardRect: PlainRect;
}

export function toPlainRect(r: DOMRect | PlainRect): PlainRect {
  return {
    left: r.left,
    top: r.top,
    width: r.width,
    height: r.height,
  };
}

/**
 * Computes exact pure-GPU transform (transformOrigin: '0 0') for a hero card or container
 * so its hero media (`detailMediaRect`) aligns center-to-center and width-to-width
 * with the grid card's media (`originMediaRect`) at 0.00px error and uniform aspect ratio.
 * Supports both resting (`curScale = 1, curX = 0, curY = 0`) and mid-gesture dragged states.
 */
export function computeShellMorphTransform(
  originMediaRect: PlainRect,
  detailMediaRect: PlainRect,
  containerRect: PlainRect,
  currentTransform?: { x: number; y: number; scale: number }
): ShellMorphTransform {
  const curX = currentTransform?.x ?? 0;
  const curY = currentTransform?.y ?? 0;
  const curScale =
    currentTransform &&
    Number.isFinite(currentTransform.scale) &&
    currentTransform.scale > 0.05
      ? currentTransform.scale
      : 1;

  // Recover unscaled resting container origin and local detail media box
  const restingLeft = containerRect.left - curX;
  const restingTop = containerRect.top - curY;

  const localDetailLeft = (detailMediaRect.left - containerRect.left) / curScale;
  const localDetailTop = (detailMediaRect.top - containerRect.top) / curScale;
  const localDetailW = Math.max(1, detailMediaRect.width / curScale);
  const localDetailH = Math.max(1, detailMediaRect.height / curScale);

  const localDetailCx = localDetailLeft + localDetailW / 2;
  const localDetailCy = localDetailTop + localDetailH / 2;

  const originCx = originMediaRect.left + originMediaRect.width / 2;
  const originCy = originMediaRect.top + originMediaRect.height / 2;

  const rawScale = originMediaRect.width / localDetailW;
  const scale = Math.min(
    0.95,
    Math.max(0.24, Number.isFinite(rawScale) ? rawScale : 0.48)
  );

  const x = originCx - restingLeft - localDetailCx * scale;
  const y = originCy - restingTop - localDetailCy * scale;

  return { x, y, scale };
}

/**
 * Mathematically recovers the true scale=1 viewport rect of a descendant inside a scaled baseStage.
 */
export function unscaleRectAroundOrigin(
  rect: PlainRect,
  baseRect: PlainRect,
  scale: number,
  originXFraction = BASE_STAGE_ORIGIN_X,
  originYFraction = BASE_STAGE_ORIGIN_Y
): PlainRect {
  if (!Number.isFinite(scale) || scale <= 0.05 || Math.abs(scale - 1) < 0.0005) {
    return toPlainRect(rect);
  }
  const ox = baseRect.left + baseRect.width * originXFraction;
  const oy = baseRect.top + baseRect.height * originYFraction;
  return {
    left: ox + (rect.left - ox) / scale,
    top: oy + (rect.top - oy) / scale,
    width: rect.width / scale,
    height: rect.height / scale,
  };
}

export function resolveTabDirection(
  prevTab: NavTabId,
  nextTab: NavTabId
): 'forward' | 'backward' | 'none' {
  if (prevTab === nextTab) return 'none';
  const prevIdx = PRIMARY_NAV_ORDER.indexOf(prevTab);
  const nextIdx = PRIMARY_NAV_ORDER.indexOf(nextTab);
  if (prevIdx === -1 || nextIdx === -1) return 'none';
  return nextIdx > prevIdx ? 'forward' : 'backward';
}

export function isMorphCapableRoute(
  route: SecondaryPageRoute | null | undefined
): route is
  | { type: 'memory-detail'; memoryId: string }
  | { type: 'menu-detail'; menuId: string } {
  return Boolean(
    route && (route.type === 'memory-detail' || route.type === 'menu-detail')
  );
}

export function getMorphTargetIdForRoute(
  route: SecondaryPageRoute | null | undefined
): string | null {
  if (!route) return null;
  if (route.type === 'memory-detail') {
    return `memory:${route.memoryId}`;
  }
  if (route.type === 'menu-detail') {
    return `menu:${route.menuId}`;
  }
  return null;
}

export function getSecondaryShellKey(
  route: SecondaryPageRoute | null | undefined
): string {
  if (!route) return '';
  if (route.type === 'memory-detail') return 'memory-detail';
  if (route.type === 'menu-detail') return `menu-detail-${route.menuId}`;
  if (route.type === 'plan-detail') return `plan-detail-${route.planId}`;
  if (route.type === 'coupon-studio') {
    return `coupon-studio-${route.editMenuId || 'new'}`;
  }
  return route.type;
}

function escapeSelectorValue(val: string): string {
  if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') {
    return CSS.escape(val);
  }
  return val.replace(/(["\\])/g, '\\$1');
}

/**
 * Finds the visible grid card element and exact unrotated media rect for a morphId.
 * Returns null if the card is in a hidden tab, scrolled off screen, or deleted.
 */
export function findVisibleMorphTarget(
  morphId: string | null | undefined
): VisibleMorphTarget | null {
  if (!morphId || typeof document === 'undefined') return null;
  const escaped = escapeSelectorValue(morphId);
  const candidates = document.querySelectorAll<HTMLElement>(
    `[data-morph-target="${escaped}"]`
  );
  if (!candidates.length) return null;

  const vh = window.innerHeight || 844;
  const vw = window.innerWidth || 390;

  for (let i = 0; i < candidates.length; i += 1) {
    const cardEl = candidates[i];
    const tabPane = cardEl.closest<HTMLElement>('.creamy-tab-panel');
    if (tabPane && !tabPane.classList.contains('is-active')) {
      continue;
    }

    const rawCardRect = cardEl.getBoundingClientRect();
    if (rawCardRect.width < 24 || rawCardRect.height < 24) continue;

    const visibleTop = Math.max(0, rawCardRect.top);
    const visibleBottom = Math.min(vh, rawCardRect.bottom);
    const visibleLeft = Math.max(0, rawCardRect.left);
    const visibleRight = Math.min(vw, rawCardRect.right);
    if (visibleBottom - visibleTop < 32 || visibleRight - visibleLeft < 32) {
      continue;
    }

    const unrotatedCardW = cardEl.offsetWidth || rawCardRect.width;
    const unrotatedCardH = cardEl.offsetHeight || rawCardRect.height;
    const cardCx = rawCardRect.left + rawCardRect.width / 2;
    const cardCy = rawCardRect.top + rawCardRect.height / 2;
    const cardRect: PlainRect = {
      left: cardCx - unrotatedCardW / 2,
      top: cardCy - unrotatedCardH / 2,
      width: unrotatedCardW,
      height: unrotatedCardH,
    };

    const mediaEl = cardEl.querySelector<HTMLElement>(
      `[data-morph-media="${escaped}"]`
    );
    let mediaRect: PlainRect;
    if (mediaEl) {
      const mRect = mediaEl.getBoundingClientRect();
      const unrotatedW = mediaEl.offsetWidth || mRect.width;
      const unrotatedH = mediaEl.offsetHeight || mRect.height;
      const cx = mRect.left + mRect.width / 2;
      const cy = mRect.top + mRect.height / 2;
      mediaRect = {
        left: cx - unrotatedW / 2,
        top: cy - unrotatedH / 2,
        width: unrotatedW,
        height: unrotatedH,
      };
    } else {
      mediaRect = {
        left: cardRect.left + 10,
        top: cardRect.top + 10,
        width: Math.max(40, cardRect.width - 20),
        height: Math.max(40, cardRect.height * 0.62),
      };
    }

    return {
      cardElement: cardEl,
      mediaRect,
      cardRect,
    };
  }

  return null;
}

export function findVisibleMorphMediaRect(
  morphId: string | null | undefined
): PlainRect | null {
  return findVisibleMorphTarget(morphId)?.mediaRect ?? null;
}

/**
 * Synchronously locks origin card visibility (visibility: hidden, zero layout reflow,
 * zero async opacity tween race) so there is ZERO double-exposure ghosting during card flight.
 */
export function syncHiddenMorphOriginCard(activeMorphId: string | null): void {
  if (typeof document === 'undefined') return;
  const prevHidden = document.querySelectorAll<HTMLElement>(
    '[data-morph-hidden="true"]'
  );
  prevHidden.forEach((el) => {
    if (el.getAttribute('data-morph-target') !== activeMorphId) {
      el.style.visibility = '';
      el.removeAttribute('data-morph-hidden');
    }
  });

  if (!activeMorphId) return;
  const target = findVisibleMorphTarget(activeMorphId);
  if (target && target.cardElement.getAttribute('data-morph-hidden') !== 'true') {
    target.cardElement.setAttribute('data-morph-hidden', 'true');
    target.cardElement.style.visibility = 'hidden';
  }
}

/**
 * Synchronously reveals all hidden grid cards BEFORE the flying hero card finishes fading out,
 * guaranteeing ZERO empty-hole flash.
 */
export function showHiddenMorphOriginCards(): void {
  if (typeof document === 'undefined') return;
  const hidden = document.querySelectorAll<HTMLElement>(
    '[data-morph-hidden="true"]'
  );
  hidden.forEach((el) => {
    el.style.visibility = '';
    el.removeAttribute('data-morph-hidden');
  });
}

export function isNearScreenEdge(
  clientX: number,
  edgePx = ANDROID_SYSTEM_EDGE_PX
): boolean {
  if (typeof window === 'undefined') return false;
  const vw = window.innerWidth || 390;
  return clientX <= edgePx || clientX >= vw - edgePx;
}

export function prefersReducedMotionNow(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  );
}
