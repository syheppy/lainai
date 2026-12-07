import React, {
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { ArrowLeft } from 'lucide-react';
import { gsap } from 'gsap';
import { NavTabId, SecondaryPageRoute } from '../types/creamy';
import { CreamyBreathingLoader } from './CreamyBreathingLoader';
import { triggerHaptic } from '../utils/creamySoundAndPhoto';
import { isNativeApp } from '../utils/nativeBridge';
import {
  ANDROID_SYSTEM_EDGE_PX,
  MORPH_ENTER_DURATION_SEC,
  MORPH_EXIT_DURATION_SEC,
  SHEET_POP_DURATION_SEC,
  SHEET_PUSH_DURATION_SEC,
  computeShellMorphTransform,
  findVisibleMorphTarget,
  getMorphTargetIdForRoute,
  isMorphCapableRoute,
  prefersReducedMotionNow,
  showHiddenMorphOriginCards,
  syncHiddenMorphOriginCard,
  toPlainRect,
} from '../utils/motionTokens';

// Keep short mobile UI transitions crisp without multi-frame GSAP stalls
gsap.ticker.lagSmoothing(300, 16);

interface SecondarySheetLayerProps {
  route: SecondaryPageRoute | null;
  routeKey: string;
  activeTab: NavTabId;
  baseStageRef: React.RefObject<HTMLDivElement | null>;
  onClose: () => void;
  renderContent: (route: SecondaryPageRoute) => React.ReactNode;
  festivalTheme?: string | null;
}

const WEB_EDGE_SWIPE_ZONE_PX = 28;

export const SecondarySheetLayer: React.FC<SecondarySheetLayerProps> = React.memo(
  ({
    route,
    routeKey,
    activeTab,
    onClose,
    renderContent,
    festivalTheme,
  }) => {
    const [mountedEntry, setMountedEntry] = useState<{
      route: SecondaryPageRoute;
      key: string;
    } | null>(() => (route ? { route, key: routeKey } : null));

    // Official React render-phase prop sync: single DOM commit on open,
    // keeps last route alive while exit animation finishes when route becomes null.
    if (
      route &&
      (!mountedEntry ||
        mountedEntry.route !== route ||
        mountedEntry.key !== routeKey)
    ) {
      setMountedEntry({ route, key: routeKey });
    }

    const displayEntry = route ? { route, key: routeKey } : mountedEntry;

    const backdropRef = useRef<HTMLDivElement | null>(null);
    const sheetShellRef = useRef<HTMLDivElement | null>(null);
    const pageBgRef = useRef<HTMLDivElement | null>(null);
    const topHeaderRef = useRef<HTMLElement | null>(null);
    const scrollBoxRef = useRef<HTMLDivElement | null>(null);

    const activeTlRef = useRef<gsap.core.Timeline | null>(null);
    const prevOpenRef = useRef<{ route: SecondaryPageRoute; key: string } | null>(
      null
    );
    const isClosingRef = useRef(false);
    const gestureClosingRef = useRef(false);
    const latestRouteRef = useRef<SecondaryPageRoute | null>(route);
    latestRouteRef.current = route;

    const getHeroCardEl = (shell: HTMLElement | null): HTMLElement | null =>
      shell?.querySelector<HTMLElement>('[data-morph-hero-card="true"]') ?? null;

    const getDetailChromeEls = (shell: HTMLElement | null): HTMLElement[] => {
      const els: HTMLElement[] = [];
      if (topHeaderRef.current) els.push(topHeaderRef.current);
      if (shell) {
        shell
          .querySelectorAll<HTMLElement>('[data-morph-detail-chrome="true"]')
          .forEach((node) => els.push(node));
      }
      return els;
    };

    const killActiveAnimation = () => {
      if (activeTlRef.current) {
        activeTlRef.current.kill();
        activeTlRef.current = null;
      }
      const shell = sheetShellRef.current;
      const targets: Array<Element | null> = [
        shell,
        backdropRef.current,
        pageBgRef.current,
        topHeaderRef.current,
        getHeroCardEl(shell),
        ...getDetailChromeEls(shell),
      ];
      targets.forEach((el) => {
        if (el) gsap.killTweensOf(el);
      });
    };

    const runMorphExit = (
      closingRoute: SecondaryPageRoute,
      options: {
        fromGesture: boolean;
        velocityBoost?: number;
        onDone: () => void;
      }
    ) => {
      const shell = sheetShellRef.current;
      const backdrop = backdropRef.current;
      const pageBg = pageBgRef.current;

      if (!shell || !backdrop || prefersReducedMotionNow()) {
        showHiddenMorphOriginCards();
        options.onDone();
        return;
      }

      killActiveAnimation();

      const closingMorphId = getMorphTargetIdForRoute(closingRoute);
      const originTarget = findVisibleMorphTarget(closingMorphId);
      const heroCardEl = getHeroCardEl(shell);
      const detailMediaEl =
        shell.querySelector<HTMLElement>('[data-morph-hero-media="true"]') ||
        heroCardEl;
      const chromeEls = getDetailChromeEls(shell);

      const curCardRect = heroCardEl
        ? toPlainRect(heroCardEl.getBoundingClientRect())
        : null;
      const curMediaRect = detailMediaEl
        ? toPlainRect(detailMediaEl.getBoundingClientRect())
        : null;
      const vh = window.innerHeight || 844;
      const isMediaOnScreen = Boolean(
        curCardRect &&
          curMediaRect &&
          curMediaRect.width > 24 &&
          curMediaRect.height > 24 &&
          curMediaRect.top + curMediaRect.height > 32 &&
          curMediaRect.top < vh - 32
      );

      const boost = Math.min(0.05, Math.max(0, options.velocityBoost || 0));
      const baseOutDur = Math.max(
        0.15,
        (options.fromGesture ? 0.19 : MORPH_EXIT_DURATION_SEC) - boost
      );

      if (!originTarget || !heroCardEl || !curCardRect || !curMediaRect || !isMediaOnScreen) {
        // Fallback when target card was deleted or scrolled out of viewport
        showHiddenMorphOriginCards();
        const tl = gsap.timeline({
          onComplete: () => {
            activeTlRef.current = null;
            options.onDone();
          },
        });
        activeTlRef.current = tl;
        tl.to(
          shell,
          {
            y: 18,
            opacity: 0,
            duration: 0.16,
            ease: 'power3.out',
            force3D: true,
          },
          0
        ).to(
          backdrop,
          { opacity: 0, duration: 0.15, ease: 'power2.out' },
          0
        );
        return;
      }

      // Lock origin card hidden during flight to prevent double-exposure ghosting
      syncHiddenMorphOriginCard(closingMorphId);

      // Recover exact current heroCard transform (0,0,1 when resting, or exact pull-down/mid-open coords)
      const curX = Number(gsap.getProperty(heroCardEl, 'x')) || 0;
      const curY = Number(gsap.getProperty(heroCardEl, 'y')) || 0;
      const curScaleRaw = Number(gsap.getProperty(heroCardEl, 'scaleX'));
      const curScale =
        Number.isFinite(curScaleRaw) && curScaleRaw > 0.05 ? curScaleRaw : 1;

      const targetTf = computeShellMorphTransform(
        originTarget.mediaRect,
        curMediaRect,
        curCardRect,
        { x: curX, y: curY, scale: curScale }
      );

      // Scale duration proportionally if interrupted mid-open so quick tap-back feels crisp
      const travelRatio = Math.min(
        1,
        Math.max(
          0.55,
          Math.abs(curScale - targetTf.scale) /
            Math.max(0.08, 1 - targetTf.scale)
        )
      );
      const outDur = Math.max(0.13, baseOutDur * travelRatio);

      // Elevate ONLY the hero card above faded chrome; keep transformOrigin strictly '0 0'
      gsap.set(heroCardEl, {
        position: 'relative',
        zIndex: 40,
        transformOrigin: '0 0',
        opacity: 1,
        force3D: true,
      });

      const tl = gsap.timeline({
        onComplete: () => {
          activeTlRef.current = null;
          showHiddenMorphOriginCards();
          options.onDone();
        },
      });
      activeTlRef.current = tl;

      // 1. Instantly melt header, comments & page background at scale=1 (NEVER shrinks into mini-webpage!)
      if (chromeEls.length > 0) {
        tl.to(
          chromeEls,
          { opacity: 0, duration: 0.085, ease: 'power2.out' },
          0
        );
      }
      if (pageBg) {
        tl.to(pageBg, { opacity: 0, duration: 0.12, ease: 'power2.out' }, 0);
      }
      tl.to(
        backdrop,
        { opacity: 0, duration: outDur * 0.85, ease: 'power2.out' },
        0
      );

      // 2. Fly ONLY the solid Polaroid / Coupon card cleanly into its exact grid slot
      tl.to(
        heroCardEl,
        {
          x: targetTf.x,
          y: targetTf.y,
          scale: targetTf.scale,
          duration: outDur,
          ease: 'power3.out',
          force3D: true,
        },
        0
      );

      // 3. Synchronously reveal real grid card right at landing BEFORE dissolving flying card (0 hole, 0 ghost)
      const handoffAt = Math.max(0.1, outDur - 0.045);
      tl.call(() => showHiddenMorphOriginCards(), [], handoffAt);
      tl.to(
        heroCardEl,
        { opacity: 0, duration: 0.045, ease: 'power1.out' },
        handoffAt
      );
    };

    // Synchronous pre-paint transition choreography (ZERO Frame-0 flash, ZERO double render)
    useLayoutEffect(() => {
      const reduced = prefersReducedMotionNow();

      if (route) {
        const wasClosing = isClosingRef.current;
        const prevOpen = prevOpenRef.current;
        const isFirstOpen = !prevOpen || wasClosing;
        const isSameShellKey = !isFirstOpen && prevOpen?.key === routeKey;

        isClosingRef.current = false;
        gestureClosingRef.current = false;
        prevOpenRef.current = { route, key: routeKey };

        const shell = sheetShellRef.current;
        const backdrop = backdropRef.current;
        const pageBg = pageBgRef.current;
        const activeMorphId = getMorphTargetIdForRoute(route);
        if (shell) shell.style.pointerEvents = '';
        if (backdrop) backdrop.style.pointerEvents = '';

        // Sibling flip inside same detail shell (e.g. prev/next Polaroid)
        if (isSameShellKey) {
          syncHiddenMorphOriginCard(activeMorphId);
          if (scrollBoxRef.current && scrollBoxRef.current.scrollTop > 0) {
            scrollBoxRef.current.scrollTo({ top: 0, behavior: 'smooth' });
          }
          return;
        }

        killActiveAnimation();
        if (scrollBoxRef.current) {
          scrollBoxRef.current.scrollTop = 0;
        }
        if (!shell || !backdrop) return;

        const chromeEls = getDetailChromeEls(shell);
        const heroCardEl = getHeroCardEl(shell);

        if (reduced) {
          showHiddenMorphOriginCards();
          gsap.set(shell, {
            clearProps: 'transform,transformOrigin,borderRadius,willChange',
            opacity: 1,
          });
          if (pageBg) gsap.set(pageBg, { opacity: 1 });
          if (chromeEls.length) gsap.set(chromeEls, { opacity: 1 });
          if (heroCardEl) {
            gsap.set(heroCardEl, {
              clearProps: 'transform,transformOrigin,zIndex,position,willChange',
              opacity: 1,
            });
          }
          gsap.set(backdrop, { opacity: 1 });
          return;
        }

        if (isFirstOpen) {
          const originTarget = isMorphCapableRoute(route)
            ? findVisibleMorphTarget(activeMorphId)
            : null;

          if (originTarget && heroCardEl) {
            // === CARD-BODY-ONLY 120Hz PURE-GPU SHARED-ELEMENT MORPH ENTER ===
            // Reset shell & heroCard to exact resting layout BEFORE measuring
            gsap.set(shell, {
              clearProps: 'transform,transformOrigin,borderRadius,willChange',
              opacity: 1,
            });
            gsap.set(heroCardEl, {
              clearProps: 'transform,transformOrigin,zIndex,position,willChange',
              opacity: 1,
            });

            const cardRect = toPlainRect(heroCardEl.getBoundingClientRect());
            const detailMediaEl =
              shell.querySelector<HTMLElement>('[data-morph-hero-media="true"]') ||
              heroCardEl;
            const detailMediaRect = toPlainRect(
              detailMediaEl.getBoundingClientRect()
            );

            const startTf = computeShellMorphTransform(
              originTarget.mediaRect,
              detailMediaRect,
              cardRect
            );

            // Hide grid card synchronously on Frame 0 so ZERO double-exposure ghosting occurs
            syncHiddenMorphOriginCard(activeMorphId);

            // Frame 0 pre-paint setup:
            // - Page bg & header/comments start hidden at scale=1 (NEVER scaled!)
            // - Hero Polaroid/Coupon card starts 100% SOLID directly over its grid slot!
            gsap.set(backdrop, { opacity: 0 });
            if (pageBg) gsap.set(pageBg, { opacity: 0 });
            if (chromeEls.length) gsap.set(chromeEls, { opacity: 0 });
            gsap.set(heroCardEl, {
              position: 'relative',
              zIndex: 40,
              transformOrigin: '0 0',
              x: startTf.x,
              y: startTf.y,
              scale: startTf.scale,
              opacity: 1,
              force3D: true,
            });

            const dur = MORPH_ENTER_DURATION_SEC;
            const tl = gsap.timeline({
              onComplete: () => {
                activeTlRef.current = null;
                gsap.set(heroCardEl, {
                  clearProps:
                    'transform,transformOrigin,zIndex,position,willChange',
                  opacity: 1,
                });
                if (pageBg) gsap.set(pageBg, { opacity: 1 });
                if (chromeEls.length) gsap.set(chromeEls, { opacity: 1 });
              },
            });
            activeTlRef.current = tl;

            tl.to(
              heroCardEl,
              {
                x: 0,
                y: 0,
                scale: 1,
                duration: dur,
                ease: 'power3.out',
                force3D: true,
              },
              0
            ).to(
              backdrop,
              { opacity: 1, duration: dur * 0.8, ease: 'power2.out' },
              0
            );
            if (pageBg) {
              tl.to(
                pageBg,
                { opacity: 1, duration: 0.2, ease: 'power2.out' },
                0.04
              );
            }
            if (chromeEls.length) {
              tl.to(
                chromeEls,
                { opacity: 1, duration: 0.18, ease: 'power2.out' },
                0.08
              );
            }
          } else {
            // === STANDARD 120Hz PURE-GPU SLIDE PUSH ENTER ===
            showHiddenMorphOriginCards();
            if (pageBg) gsap.set(pageBg, { opacity: 1 });
            if (chromeEls.length) gsap.set(chromeEls, { opacity: 1 });
            gsap.set(shell, {
              clearProps: 'transformOrigin,borderRadius',
              xPercent: 100,
              x: 0,
              y: 0,
              scale: 1,
              opacity: 1,
              force3D: true,
            });
            gsap.set(backdrop, { opacity: 0 });

            const tl = gsap.timeline({
              onComplete: () => {
                activeTlRef.current = null;
                gsap.set(shell, {
                  clearProps: 'transform,transformOrigin,borderRadius,willChange',
                  opacity: 1,
                });
              },
            });
            activeTlRef.current = tl;

            tl.to(
              shell,
              {
                xPercent: 0,
                duration: SHEET_PUSH_DURATION_SEC,
                ease: 'power3.out',
                force3D: true,
              },
              0
            ).to(
              backdrop,
              {
                opacity: 1,
                duration: SHEET_PUSH_DURATION_SEC * 0.9,
                ease: 'power2.out',
              },
              0
            );
          }
        } else {
          // === SECONDARY -> SECONDARY DIRECTIONAL SWITCH ===
          syncHiddenMorphOriginCard(activeMorphId);
          if (pageBg) gsap.set(pageBg, { opacity: 1 });
          if (chromeEls.length) gsap.set(chromeEls, { opacity: 1 });
          const isReturningToOverview =
            route.type === 'plan-overview' &&
            (prevOpen?.route.type === 'plan-detail' ||
              prevOpen?.route.type === 'plan-create');
          const startX = isReturningToOverview ? -22 : 22;

          const tl = gsap.timeline({
            onComplete: () => {
              activeTlRef.current = null;
              gsap.set(shell, {
                clearProps: 'transform,transformOrigin,borderRadius,willChange',
                opacity: 1,
              });
            },
          });
          activeTlRef.current = tl;
          tl.fromTo(
            shell,
            { x: startX, opacity: 0.88, force3D: true },
            {
              x: 0,
              opacity: 1,
              duration: 0.2,
              ease: 'power3.out',
              force3D: true,
            },
            0
          );
        }
        return;
      }

      // === ROUTE BECAME NULL -> EXIT ===
      const prevOpen = prevOpenRef.current;
      if (!prevOpen) return;
      if (gestureClosingRef.current) {
        gestureClosingRef.current = false;
        prevOpenRef.current = null;
        setMountedEntry(null);
        return;
      }

      isClosingRef.current = true;

      const shell = sheetShellRef.current;
      const backdrop = backdropRef.current;
      const finishClose = () => {
        prevOpenRef.current = null;
        isClosingRef.current = false;
        showHiddenMorphOriginCards();
        setMountedEntry(null);
      };

      if (isMorphCapableRoute(prevOpen.route)) {
        runMorphExit(prevOpen.route, {
          fromGesture: false,
          onDone: finishClose,
        });
        return;
      }

      // Standard 120Hz Pop slide-out
      killActiveAnimation();
      showHiddenMorphOriginCards();
      if (!shell || !backdrop || reduced) {
        finishClose();
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          activeTlRef.current = null;
          finishClose();
        },
      });
      activeTlRef.current = tl;
      tl.to(
        shell,
        {
          xPercent: 100,
          duration: SHEET_POP_DURATION_SEC,
          ease: 'power3.out',
          force3D: true,
        },
        0
      ).to(
        backdrop,
        { opacity: 0, duration: SHEET_POP_DURATION_SEC * 0.9, ease: 'power2.out' },
        0
      );
    }, [route, routeKey]);

    useEffect(() => {
      return () => {
        killActiveAnimation();
        showHiddenMorphOriginCards();
      };
    }, []);

    // 120Hz Android-Safe Interactive Gesture Engine:
    // - Native Android: Yields 36px left/right screen edges to Android OS System Back (ZERO touchcancel double-bounce!)
    // - Morph routes (Album & Coupon): Top pull-down shrinks ONLY the hero card while fading bg/chrome -> seamless fly-home!
    // - Standard secondary routes: 1:1 horizontal swipe-back
    useEffect(() => {
      const shell = sheetShellRef.current;
      if (!shell || !displayEntry) return;

      const nativeAndroid = isNativeApp();
      const setShellX = gsap.quickSetter(shell, 'x', 'px');
      const setBackdropOpacity = backdropRef.current
        ? gsap.quickSetter(backdropRef.current, 'opacity')
        : null;
      const setPageBgOpacity = pageBgRef.current
        ? gsap.quickSetter(pageBgRef.current, 'opacity')
        : null;

      let activeHeroCard: HTMLElement | null = null;
      let setHeroX: ((val: number) => void) | null = null;
      let setHeroY: ((val: number) => void) | null = null;
      let setHeroScale: ((val: number) => void) | null = null;
      let activeChromeEls: HTMLElement[] = [];

      let tracking = false;
      let gestureMode: 'none' | 'morph-pull' | 'slide-pop' = 'none';
      let startedInWebLeftEdge = false;
      let startedInNoSwipeZone = false;
      let canPullDownFromTop = false;
      let thresholdHapticFired = false;
      let startX = 0;
      let startY = 0;
      let lastX = 0;
      let lastY = 0;
      let lastTime = 0;
      let velocityX = 0;
      let velocityY = 0;
      let panelWidth = 390;
      let heroAnchorX = 175;
      let heroAnchorY = 240;

      const onTouchStart = (e: TouchEvent) => {
        if (isClosingRef.current || e.touches.length !== 1) return;
        const target = e.target as HTMLElement | null;
        if (
          target?.closest(
            'input, textarea, select, [role="dialog"], [role="slider"], .touch-none'
          )
        ) {
          return;
        }

        const touch = e.touches[0];
        const rect = shell.getBoundingClientRect();
        const distLeft = touch.clientX - rect.left;
        const distRight = rect.right - touch.clientX;

        // CRITICAL FOR ANDROID: Yield screen edge zones completely to OS system edge-back gesture!
        if (
          nativeAndroid &&
          (distLeft <= ANDROID_SYSTEM_EDGE_PX ||
            distRight <= ANDROID_SYSTEM_EDGE_PX)
        ) {
          return;
        }

        const scrollTop = scrollBoxRef.current?.scrollTop ?? 0;
        const isMorph = isMorphCapableRoute(latestRouteRef.current);

        startedInWebLeftEdge = !nativeAndroid && distLeft <= WEB_EDGE_SWIPE_ZONE_PX;
        startedInNoSwipeZone = Boolean(
          target?.closest('[data-no-swipe-back="true"], .overflow-x-auto')
        );
        const startedInNoPullZone = Boolean(
          target?.closest('[data-no-pull-dismiss="true"], .overflow-x-auto')
        );
        canPullDownFromTop = isMorph && scrollTop <= 2 && !startedInNoPullZone;

        tracking = true;
        gestureMode = 'none';
        thresholdHapticFired = false;
        startX = touch.clientX;
        startY = touch.clientY;
        lastX = touch.clientX;
        lastY = touch.clientY;
        lastTime = performance.now();
        velocityX = 0;
        velocityY = 0;
        panelWidth = Math.max(280, shell.clientWidth || rect.width || 390);
      };

      const onTouchMove = (e: TouchEvent) => {
        if (!tracking || e.touches.length !== 1) return;
        const touch = e.touches[0];
        const dx = touch.clientX - startX;
        const dy = touch.clientY - startY;
        const isMorphRoute = isMorphCapableRoute(latestRouteRef.current);

        if (gestureMode === 'none') {
          const curScrollTop = scrollBoxRef.current?.scrollTop ?? 0;

          if (
            isMorphRoute &&
            canPullDownFromTop &&
            curScrollTop <= 2 &&
            dy > 14 &&
            dy > Math.abs(dx) * 1.25
          ) {
            const hero = getHeroCardEl(shell);
            if (!hero) {
              tracking = false;
              return;
            }
            gestureMode = 'morph-pull';
            killActiveAnimation();

            activeHeroCard = hero;
            const hRect = hero.getBoundingClientRect();
            heroAnchorX = Math.max(80, hRect.width * 0.5);
            heroAnchorY = Math.max(80, hRect.height * 0.42);
            activeChromeEls = getDetailChromeEls(shell);

            gsap.set(hero, {
              position: 'relative',
              zIndex: 40,
              transformOrigin: '0 0',
              opacity: 1,
              force3D: true,
            });
            setHeroX = gsap.quickSetter(hero, 'x', 'px') as (v: number) => void;
            setHeroY = gsap.quickSetter(hero, 'y', 'px') as (v: number) => void;
            setHeroScale = gsap.quickSetter(hero, 'scale') as (v: number) => void;
          } else if (
            !isMorphRoute &&
            (startedInWebLeftEdge || !startedInNoSwipeZone) &&
            dx > 12 &&
            dx > Math.abs(dy) * 1.4
          ) {
            gestureMode = 'slide-pop';
            killActiveAnimation();
            gsap.set(shell, {
              transformOrigin: '0 0',
              opacity: 1,
              force3D: true,
            });
          } else if (
            dy < -10 ||
            Math.abs(dx) > 12 ||
            (!canPullDownFromTop && Math.abs(dy) > 10)
          ) {
            tracking = false;
            return;
          } else {
            return;
          }
        }

        if (e.cancelable) e.preventDefault();

        const now = performance.now();
        const dt = now - lastTime;
        if (dt > 0) {
          velocityX = (touch.clientX - lastX) / dt;
          velocityY = (touch.clientY - lastY) / dt;
          lastX = touch.clientX;
          lastY = touch.clientY;
          lastTime = now;
        }

        if (gestureMode === 'morph-pull' && activeHeroCard) {
          const effDy = Math.max(0, dy);
          const progress = Math.min(1, effDy / 240);

          if (!thresholdHapticFired && progress >= 0.24) {
            thresholdHapticFired = true;
            triggerHaptic(6);
          } else if (thresholdHapticFired && progress < 0.19) {
            thresholdHapticFired = false;
          }

          // Shrink ONLY the hero card cleanly around its center (transformOrigin: '0 0' for 0px jump into fly-home)
          const dragScale = 1 - progress * 0.28;
          setHeroX?.(dx * 0.62 + heroAnchorX * (1 - dragScale));
          setHeroY?.(effDy * 0.72 + heroAnchorY * (1 - dragScale));
          setHeroScale?.(dragScale);

          const chromeOp = Math.max(0, 1 - progress * 2.4);
          setPageBgOpacity?.(Math.max(0, 1 - progress * 1.9));
          setBackdropOpacity?.(Math.max(0.08, 1 - progress * 0.8));
          for (let i = 0; i < activeChromeEls.length; i += 1) {
            activeChromeEls[i].style.opacity = String(chromeOp);
          }
        } else if (gestureMode === 'slide-pop') {
          const clampedDx = Math.max(0, dx);
          const progress = Math.min(1, clampedDx / panelWidth);

          if (!thresholdHapticFired && progress >= 0.32) {
            thresholdHapticFired = true;
            triggerHaptic(6);
          } else if (thresholdHapticFired && progress < 0.28) {
            thresholdHapticFired = false;
          }

          setShellX(clampedDx);
          setBackdropOpacity?.(1 - progress * 0.85);
        }
      };

      const finishGesture = (
        cancelled: boolean,
        endClientX?: number,
        endClientY?: number
      ) => {
        if (!tracking) return;
        const activeMode = gestureMode;
        const hero = activeHeroCard;
        const chromeEls = activeChromeEls;
        tracking = false;
        gestureMode = 'none';
        activeHeroCard = null;
        activeChromeEls = [];
        if (activeMode === 'none') return;

        const finalDx = (endClientX ?? lastX) - startX;
        const finalDy = (endClientY ?? lastY) - startY;

        if (activeMode === 'morph-pull' && hero) {
          const effDy = Math.max(0, finalDy);
          const progress = effDy / 240;
          const flickClose = effDy > 32 && velocityY > 0.38;
          const shouldClose = !cancelled && (progress >= 0.22 || flickClose);

          if (shouldClose && latestRouteRef.current) {
            isClosingRef.current = true;
            gestureClosingRef.current = true;
            shell.style.pointerEvents = 'none';
            if (backdropRef.current) backdropRef.current.style.pointerEvents = 'none';
            const closingRoute = latestRouteRef.current;

            runMorphExit(closingRoute, {
              fromGesture: true,
              velocityBoost: Math.min(0.05, Math.max(0, velocityY * 0.04)),
              onDone: () => {
                prevOpenRef.current = null;
                isClosingRef.current = false;
                showHiddenMorphOriginCards();
                setMountedEntry(null);
                onClose();
              },
            });
          } else {
            // Smooth spring back to resting fullscreen
            const tl = gsap.timeline({
              onComplete: () => {
                activeTlRef.current = null;
                gsap.set(hero, {
                  clearProps:
                    'transform,transformOrigin,zIndex,position,willChange',
                  opacity: 1,
                });
                if (pageBgRef.current) gsap.set(pageBgRef.current, { opacity: 1 });
                if (chromeEls.length) gsap.set(chromeEls, { opacity: 1 });
              },
            });
            activeTlRef.current = tl;
            tl.to(
              hero,
              {
                x: 0,
                y: 0,
                scale: 1,
                duration: 0.24,
                ease: 'power3.out',
                force3D: true,
              },
              0
            );
            if (backdropRef.current) {
              tl.to(
                backdropRef.current,
                { opacity: 1, duration: 0.2, ease: 'power2.out' },
                0
              );
            }
            if (pageBgRef.current) {
              tl.to(
                pageBgRef.current,
                { opacity: 1, duration: 0.2, ease: 'power2.out' },
                0
              );
            }
            if (chromeEls.length) {
              tl.to(
                chromeEls,
                { opacity: 1, duration: 0.18, ease: 'power2.out' },
                0.03
              );
            }
          }
          return;
        }

        // Standard horizontal slide-pop release
        const clampedDx = Math.max(0, finalDx);
        const progress = clampedDx / panelWidth;
        const shouldClose =
          !cancelled &&
          (progress >= 0.32 || (clampedDx > 36 && velocityX > 0.42));

        if (shouldClose) {
          isClosingRef.current = true;
          gestureClosingRef.current = true;
          shell.style.pointerEvents = 'none';
          if (backdropRef.current) backdropRef.current.style.pointerEvents = 'none';
          const outSec = Math.max(0.12, 0.18 * (1 - progress));
          const tl = gsap.timeline({
            onComplete: () => {
              activeTlRef.current = null;
              prevOpenRef.current = null;
              isClosingRef.current = false;
              showHiddenMorphOriginCards();
              setMountedEntry(null);
              onClose();
            },
          });
          activeTlRef.current = tl;
          tl.to(
            shell,
            {
              x: panelWidth,
              duration: outSec,
              ease: 'power3.out',
              force3D: true,
            },
            0
          );
          if (backdropRef.current) {
            tl.to(
              backdropRef.current,
              { opacity: 0, duration: outSec, ease: 'power2.out' },
              0
            );
          }
        } else {
          const tl = gsap.timeline({
            onComplete: () => {
              activeTlRef.current = null;
              gsap.set(shell, {
                clearProps: 'transform,transformOrigin,borderRadius,willChange',
                opacity: 1,
              });
            },
          });
          activeTlRef.current = tl;
          tl.to(
            shell,
            { x: 0, duration: 0.22, ease: 'power3.out', force3D: true },
            0
          );
          if (backdropRef.current) {
            tl.to(
              backdropRef.current,
              { opacity: 1, duration: 0.2, ease: 'power2.out' },
              0
            );
          }
        }
      };

      const onTouchEnd = (e: TouchEvent) => {
        const endTouch = e.changedTouches[0];
        finishGesture(false, endTouch?.clientX, endTouch?.clientY);
      };

      const onTouchCancel = () => {
        finishGesture(true);
      };

      shell.addEventListener('touchstart', onTouchStart, { passive: true });
      shell.addEventListener('touchmove', onTouchMove, { passive: false });
      shell.addEventListener('touchend', onTouchEnd, { passive: true });
      shell.addEventListener('touchcancel', onTouchCancel, { passive: true });

      return () => {
        shell.removeEventListener('touchstart', onTouchStart);
        shell.removeEventListener('touchmove', onTouchMove);
        shell.removeEventListener('touchend', onTouchEnd);
        shell.removeEventListener('touchcancel', onTouchCancel);
      };
    }, [displayEntry?.key, routeKey, onClose]);

    if (!displayEntry) return null;

    const isMorphBackdrop = isMorphCapableRoute(displayEntry.route);
    // CRITICAL FOR CONTINUOUS RAPID CLICKING:
    // As soon as route becomes null (exiting), drop pointer-events immediately so taps
    // pass straight through to underlying Polaroids, Coupons, and Nav tabs at 0ms latency!
    const interactiveClass = route ? 'pointer-events-auto' : 'pointer-events-none';

    return (
      <div
        aria-modal="false"
        className="fixed inset-0 z-[45] flex justify-center pointer-events-none"
      >
        {/* Pure Compositor Warm Dim Scrim (ZERO backdrop-blur GPU readback tax) */}
        <div
          ref={backdropRef}
          aria-hidden="true"
          className={`absolute inset-0 ${interactiveClass} ${
            isMorphBackdrop ? 'bg-[#2B1D20]/30' : 'bg-[#2E2022]/22'
          }`}
          onClick={onClose}
        />

        {/* Independent 100dvh Detail Viewport Shell */}
        <div
          ref={sheetShellRef}
          data-festival={festivalTheme || undefined}
          className={`relative w-full max-w-[430px] h-[100dvh] ${interactiveClass} overflow-hidden`}
        >
          {/* Dedicated Page Background Layer: Fades cleanly at scale=1 while hero card flies solid */}
          <div
            ref={pageBgRef}
            aria-hidden="true"
            className="absolute inset-0 creamy-canvas shadow-[0_20px_54px_-14px_rgba(45,28,32,0.24)] pointer-events-none"
          />

          <div
            ref={scrollBoxRef}
            className="relative z-10 w-full h-full overflow-y-auto overflow-x-clip overscroll-y-contain creamy-scrollbar pb-10"
          >
            <header
              ref={topHeaderRef}
              data-testid="secondary-top-nav-bar"
              className="fest-secondary-header sticky top-0 z-30 creamy-chrome-layer bg-gradient-to-b from-[#FFFDF8] via-[#FFFDF8]/96 to-transparent px-5 pb-2 flex items-center"
              style={{
                paddingTop: 'calc(var(--safe-top, 0px) + 10px)',
              }}
            >
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  onClose();
                }}
                aria-label="返回上一页"
                className={`px-3.5 py-1.5 min-h-[36px] rounded-full border shadow-[0_4px_12px_-4px_rgba(158,62,81,0.12)] typo-label-md flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform whitespace-nowrap ${
                  festivalTheme === 'newyear'
                    ? 'bg-[#1D2144]/95 border-[#E8C07A]/45 text-[#FFF7EA]'
                    : 'bg-[#FFFDF8] border-[#F3DCE2] text-[#4A3E3D]'
                }`}
              >
                <ArrowLeft
                  className={`w-4 h-4 shrink-0 ${
                    festivalTheme === 'newyear'
                      ? 'text-[#F8CE78]'
                      : 'text-[#FF8A9E]'
                  }`}
                />
                <span>返回</span>
              </button>
            </header>

            <div key={displayEntry.key} className="px-5 pt-2">
              <Suspense fallback={<CreamyBreathingLoader tab={activeTab} />}>
                {renderContent(displayEntry.route)}
              </Suspense>
            </div>
          </div>
        </div>
      </div>
    );
  }
);
