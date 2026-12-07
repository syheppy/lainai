import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  GalleryHorizontalEnd,
  Heart,
  ImagePlus,
  Layers,
  LayoutGrid,
  MapPin,
  Mic,
  Plus,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import {
  AlbumRatioMode,
  CoupleSpaceConfig,
  MemoryItem,
  MoodStickerId,
  MoodToneTheme,
  PartnerRole,
} from '../types/creamy';
import {
  MOOD_STICKERS_CATALOG,
  MOOD_TONE_PALETTES,
  MemoryMonthGroup,
  calculateDaysTogether,
  calculateNextMilestone,
  customPresetToStickerMeta,
  getTodayDateString,
  groupMemoriesByMonth,
  nextAlbumRatioMode,
  resolveActiveQuickPing,
  resolveAlbumRatioModeMeta,
  resolveHeroCelebrationState,
  resolveHeroCoverImage,
  resolveMemoryAspectClass,
  resolveMemoryFilterMeta,
  resolveMemoryLikeState,
  resolveMemoryPhotos,
  resolveMoodStickerMeta,
  resolvePolaroidScatterStyle,
} from '../utils/creamyLogic';
import {
  PartnerAvatarSVG,
  PolaroidFilterLayers,
  PolaroidFrameOverlay,
  PolaroidSceneIllustration,
} from './CreamyIllustrations';
import {
  FloatingHeartsOverlay,
  useFloatingHearts,
} from './FloatingHeartsBurst';
import { LivePhotoBadge } from './PolaroidLiveMedia';
import {
  playCandyChimeSound,
  playStampPressSound,
  triggerHaptic,
} from '../utils/creamySoundAndPhoto';
import { resolveMediaUrl, resolveThumbnailUrl } from '../utils/cloudSync';
import { preloadImageDecode } from '../utils/viewPreloader';
import {
  ConfirmDeleteModal,
  useLongPressTrigger,
} from './secondary/ConfirmDeleteModal';
import { SmoothCollapse } from './SmoothUI';
import type { HeroCoverPatch } from './secondary/HeroCoverPickerModal';
import type { ActiveFestivalState } from '../utils/festivalTheme';

const HeroCoverPickerModal = React.lazy(() =>
  import('./secondary/HeroCoverPickerModal').then((m) => ({
    default: m.HeroCoverPickerModal,
  }))
);
const CustomMoodModal = React.lazy(() =>
  import('./CustomMoodModal').then((m) => ({
    default: m.CustomMoodModal,
  }))
);

const HERO_CELEBRATION_PIECES = [
  { xPct: 8, drift: -14, delay: 0.0, dur: 2.3, color: '#FF7597', shape: 'heart', size: 12 },
  { xPct: 16, drift: 18, delay: 0.12, dur: 2.5, color: '#F6B74C', shape: 'spark', size: 10 },
  { xPct: 24, drift: -10, delay: 0.06, dur: 2.4, color: '#FFA3B8', shape: 'petal', size: 11 },
  { xPct: 33, drift: 22, delay: 0.2, dur: 2.7, color: '#FF8A9E', shape: 'heart', size: 13 },
  { xPct: 42, drift: -16, delay: 0.04, dur: 2.2, color: '#F9C96E', shape: 'petal', size: 10 },
  { xPct: 50, drift: 12, delay: 0.16, dur: 2.6, color: '#FF6584', shape: 'heart', size: 14 },
  { xPct: 58, drift: -20, delay: 0.08, dur: 2.4, color: '#FFD38A', shape: 'spark', size: 11 },
  { xPct: 66, drift: 15, delay: 0.24, dur: 2.8, color: '#FF9BB2', shape: 'petal', size: 12 },
  { xPct: 75, drift: -12, delay: 0.1, dur: 2.5, color: '#F4A261', shape: 'heart', size: 11 },
  { xPct: 84, drift: 16, delay: 0.18, dur: 2.6, color: '#FF7597', shape: 'spark', size: 10 },
  { xPct: 92, drift: -18, delay: 0.05, dur: 2.4, color: '#FFC2D1', shape: 'petal', size: 12 },
  { xPct: 19, drift: 10, delay: 0.35, dur: 2.5, color: '#F6B74C', shape: 'heart', size: 10 },
  { xPct: 38, drift: -14, delay: 0.42, dur: 2.6, color: '#FF8A9E', shape: 'petal', size: 11 },
  { xPct: 61, drift: 14, delay: 0.32, dur: 2.4, color: '#FFD166', shape: 'spark', size: 11 },
  { xPct: 79, drift: -10, delay: 0.38, dur: 2.7, color: '#FF6584', shape: 'heart', size: 12 },
];

interface HomeViewProps {
  config: CoupleSpaceConfig;
  memories: MemoryItem[];
  myRole?: PartnerRole;
  onlineRoles?: PartnerRole[];
  onQuickPing: (
    actionText: string,
    shortBadge?: string,
    customNote?: string,
    pushText?: string
  ) => void;
  onDismissQuickPing?: () => void;
  onUpdateMoodSticker?: (
    role: 'A' | 'B',
    stickerId: MoodStickerId,
    customNote?: string
  ) => void;
  onCreateCustomMoodPreset?: (draft: {
    emoji: string;
    label: string;
    note: string;
    tone: MoodToneTheme;
  }) => void;
  onDeleteCustomMoodPreset?: (presetId: string) => void;
  onRespondPartnerMood?: (
    partnerRole: 'A' | 'B',
    customNote?: string
  ) => void;
  onToggleLikeMemory: (id: string) => void;
  onOpenCalendar: () => void;
  onOpenCreateMemory: () => void;
  onOpenMemoryDetail: (memoryId: string) => void;
  onDeleteMemory?: (memoryId: string) => void;
  onOpenAvatarPicker?: (role: PartnerRole) => void;
  onUpdateHeroCover?: (patch: HeroCoverPatch) => void;
  festival?: ActiveFestivalState;
  onTriggerFestivalBurst?: () => void;
}

type PartnerQuickActionId =
  | 'miss'
  | 'hug'
  | 'kiss'
  | 'pat'
  | 'headpat'
  | 'water'
  | 'meal'
  | 'voice'
  | 'sleep';

const PARTNER_QUICK_ACTIONS: Array<{
  id: PartnerQuickActionId;
  emoji: string;
  label: string;
  badge: string;
  actionText: string;
  noticeText: string;
}> = [
  {
    id: 'miss',
    emoji: '💭',
    label: '想你了',
    badge: '💭 想你了',
    actionText: '轻轻送出了一颗想念 ♡',
    noticeText: '想你了',
  },
  {
    id: 'hug',
    emoji: '🫂',
    label: '抱抱我',
    badge: '🫂 抱抱我',
    actionText: '想要一个软乎乎的拥抱 🫂',
    noticeText: '想要一个抱抱',
  },
  {
    id: 'kiss',
    emoji: '😘',
    label: '亲一口',
    badge: '😘 亲一口',
    actionText: '隔空偷亲了你一口 ♡',
    noticeText: '隔空亲了你一口',
  },
  {
    id: 'pat',
    emoji: '👋',
    label: '拍拍心情',
    badge: '👋 拍了拍',
    actionText: '',
    noticeText: '',
  },
  {
    id: 'headpat',
    emoji: '✨',
    label: '摸摸头',
    badge: '✨ 摸摸头',
    actionText: '温柔揉了揉你的小脑袋 ✨',
    noticeText: '温柔摸了摸你的头',
  },
  {
    id: 'water',
    emoji: '💧',
    label: '记得喝水',
    badge: '💧 多喝水',
    actionText: '提醒你咕咚咕咚喝点温水 💧',
    noticeText: '提醒你记得多喝水',
  },
  {
    id: 'meal',
    emoji: '🍚',
    label: '按时吃饭',
    badge: '🍚 去吃饭',
    actionText: '叮咚！提醒你按时好好吃饭 🍚',
    noticeText: '提醒你按时吃饭',
  },
  {
    id: 'voice',
    emoji: '📞',
    label: '想听声音',
    badge: '📞 想听声',
    actionText: '有点想听你的声音啦 📞',
    noticeText: '有点想听你声音',
  },
  {
    id: 'sleep',
    emoji: '🌙',
    label: '早点休息',
    badge: '🌙 早点睡',
    actionText: '夜深了，早点睡个好觉 🌙',
    noticeText: '提醒你早点休息',
  },
];

export const HomeView: React.FC<HomeViewProps> = React.memo(({
  config,
  memories,
  myRole = 'B',
  onlineRoles,
  onQuickPing,
  onDismissQuickPing,
  onUpdateMoodSticker,
  onCreateCustomMoodPreset,
  onDeleteCustomMoodPreset,
  onRespondPartnerMood,
  onOpenCalendar,
  onOpenCreateMemory,
  onOpenMemoryDetail,
  onDeleteMemory,
  onOpenAvatarPicker,
  onUpdateHeroCover,
  festival,
  onTriggerFestivalBurst,
}) => {
  const [isMoodPickerOpen, setIsMoodPickerOpen] = useState(false);
  const [isPartnerPingOpen, setIsPartnerPingOpen] = useState(false);
  const [quickPingNoteDraft, setQuickPingNoteDraft] = useState('');
  const [isCustomMoodOpen, setIsCustomMoodOpen] = useState(false);
  const [hasOpenedCustomMood, setHasOpenedCustomMood] = useState(false);
  const [isHeroCoverOpen, setIsHeroCoverOpen] = useState(false);
  const [hasOpenedHeroCover, setHasOpenedHeroCover] = useState(false);

  useEffect(() => {
    if (isCustomMoodOpen) setHasOpenedCustomMood(true);
  }, [isCustomMoodOpen]);

  useEffect(() => {
    if (isHeroCoverOpen) setHasOpenedHeroCover(true);
  }, [isHeroCoverOpen]);
  const [heroCoverFailed, setHeroCoverFailed] = useState(false);
  const [celebrationBurstId, setCelebrationBurstId] = useState(0);
  const [birthdayCandlesBlown, setBirthdayCandlesBlown] = useState(false);
  const celebrationTimerRef = useRef<number | null>(null);
  const [moodNoteDraft, setMoodNoteDraft] = useState('');
  const [recentMoodIds, setRecentMoodIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem('creamy_recent_moods');
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((id): id is string => typeof id === 'string').slice(0, 8)
        : [];
    } catch {
      return [];
    }
  });
  const [todayStr, setTodayStr] = useState<string>(() => getTodayDateString());
  const {
    particles: partnerMoodHeartParticles,
    triggerHearts: triggerPartnerMoodHearts,
  } = useFloatingHearts();
  const [photoFallbackStage, setPhotoFallbackStage] = useState<
    Record<string, 'thumb_failed' | 'all_failed'>
  >({});
  const photoRetryCountRef = useRef<Record<string, number>>({});
  const photoRetryTimersRef = useRef<number[]>([]);

  useEffect(() => {
    const resetFailedPhotos = () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      photoRetryCountRef.current = {};
      setPhotoFallbackStage((prev) =>
        Object.keys(prev).length === 0 ? prev : {}
      );
    };
    window.addEventListener('online', resetFailedPhotos);
    document.addEventListener('visibilitychange', resetFailedPhotos);
    return () => {
      window.removeEventListener('online', resetFailedPhotos);
      document.removeEventListener('visibilitychange', resetFailedPhotos);
      for (const timerId of photoRetryTimersRef.current) {
        window.clearTimeout(timerId);
      }
      photoRetryTimersRef.current = [];
    };
  }, []);
  const [pendingDeleteMemory, setPendingDeleteMemory] =
    useState<MemoryItem | null>(null);
  const [cardSlideIndex, setCardSlideIndex] = useState<Record<string, number>>(
    {}
  );
  const [cardSlideDir, setCardSlideDir] = useState<Record<string, -1 | 1>>({});
  const cardSwipeRef = useRef<{
    memoryId: string;
    startX: number;
    startY: number;
    pointerId: number;
  } | null>(null);
  const recentCardSwipeAtRef = useRef(0);

  const stepCardSlide = (
    memoryId: string,
    totalSlides: number,
    delta: number
  ) => {
    if (totalSlides <= 1) return;
    triggerHaptic(8);
    setCardSlideIndex((prev) => {
      const cur = Math.min(prev[memoryId] ?? 0, totalSlides - 1);
      const next = Math.max(0, Math.min(totalSlides - 1, cur + delta));
      if (next === cur) return prev;
      setCardSlideDir((dPrev) => ({
        ...dPrev,
        [memoryId]: next > cur ? 1 : -1,
      }));
      return { ...prev, [memoryId]: next };
    });
  };

  const [albumViewMode, setAlbumViewMode] = useState<'collage' | 'film'>('collage');
  const [albumRatioMode, setAlbumRatioMode] = useState<AlbumRatioMode>(() => {
    try {
      const saved = window.localStorage.getItem('creamy_album_ratio_mode');
      if (saved === 'auto' || saved === 'short' || saved === 'tall') {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'auto';
  });

  const handleCycleRatioMode = () => {
    triggerHaptic(8);
    setAlbumRatioMode((prev) => {
      const next = nextAlbumRatioMode(prev);
      try {
        window.localStorage.setItem('creamy_album_ratio_mode', next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };
  const ratioModeMeta = resolveAlbumRatioModeMeta(albumRatioMode);

  const monthGroups: MemoryMonthGroup[] = useMemo(
    () => groupMemoriesByMonth(memories),
    [memories]
  );
  const defaultOpenKeys = useMemo(
    () => monthGroups.slice(0, 2).map((g) => g.key),
    [monthGroups]
  );
  const [openMonthKeys, setOpenMonthKeys] = useState<Set<string>>(
    () => new Set(defaultOpenKeys)
  );
  const hydratedInitialMonthsRef = useRef<boolean>(defaultOpenKeys.length > 0);
  const knownMemoryIdsRef = useRef<Set<string> | null>(null);

  // Ensure the newest 2 month chapters open automatically on initial hydration,
  // and auto-expand whichever month receives a newly created or newly synced Polaroid.
  useEffect(() => {
    if (monthGroups.length === 0) return;

    const keysToEnsureOpen: string[] = [];
    if (!hydratedInitialMonthsRef.current) {
      hydratedInitialMonthsRef.current = true;
      for (const g of monthGroups.slice(0, 2)) {
        keysToEnsureOpen.push(g.key);
      }
    } else if (monthGroups[0]?.key) {
      // If calendar rolls into a brand-new month, ensure the newest month is open
      const newestKey = monthGroups[0].key;
      if (knownMemoryIdsRef.current) {
        const hasNewItemInNewest = monthGroups[0].items.some(
          (m) => !knownMemoryIdsRef.current!.has(m.id)
        );
        if (hasNewItemInNewest) {
          keysToEnsureOpen.push(newestKey);
        }
      }
    }

    if (knownMemoryIdsRef.current === null) {
      knownMemoryIdsRef.current = new Set(memories.map((m) => m.id));
    } else {
      const prevKnown = knownMemoryIdsRef.current;
      for (const group of monthGroups) {
        if (group.items.some((m) => !prevKnown.has(m.id))) {
          keysToEnsureOpen.push(group.key);
        }
      }
      knownMemoryIdsRef.current = new Set(memories.map((m) => m.id));
    }

    if (keysToEnsureOpen.length > 0) {
      setOpenMonthKeys((prev) => {
        let changed = false;
        const next = new Set(prev);
        for (const k of keysToEnsureOpen) {
          if (!next.has(k)) {
            next.add(k);
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    }
  }, [monthGroups, memories]);

  const toggleMonthGroup = (key: string) => {
    triggerHaptic(8);
    setOpenMonthKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  // Horizontal filmstrip carousel state (mobile scroll-snap + rAF throttled indicator)
  const filmTrackRef = useRef<HTMLDivElement | null>(null);
  const [filmActiveIdx, setFilmActiveIdx] = useState(0);
  const [settledSlideStatus, setSettledSlideStatus] = useState('');
  const filmRafRef = useRef<number | null>(null);

  useEffect(() => {
    if (filmActiveIdx >= memories.length && memories.length > 0) {
      setFilmActiveIdx(memories.length - 1);
    }
  }, [memories.length, filmActiveIdx]);

  useEffect(() => {
    if (albumViewMode !== 'film') return;
    const track = filmTrackRef.current;
    if (!track) return;

    const announceSettled = () => {
      const idx = findNearestFilmIndex(track);
      setFilmActiveIdx((prev) => (prev === idx ? prev : idx));
      const item = memories[idx];
      if (item) {
        setSettledSlideStatus(
          `第 ${idx + 1} 张，共 ${memories.length} 张：${item.title}`
        );
      }
    };

    const supportsScrollEnd = 'onscrollend' in window;
    let fallbackTimer: number | undefined;
    const onFallbackScroll = () => {
      window.clearTimeout(fallbackTimer);
      fallbackTimer = window.setTimeout(announceSettled, 120);
    };

    if (supportsScrollEnd) {
      track.addEventListener('scrollend', announceSettled, { passive: true });
    } else {
      track.addEventListener('scroll', onFallbackScroll, { passive: true });
    }

    return () => {
      if (supportsScrollEnd) {
        track.removeEventListener('scrollend', announceSettled);
      } else {
        track.removeEventListener('scroll', onFallbackScroll);
        window.clearTimeout(fallbackTimer);
      }
      if (filmRafRef.current !== null) {
        window.cancelAnimationFrame(filmRafRef.current);
      }
    };
  }, [albumViewMode, memories]);

  const findNearestFilmIndex = (track: HTMLDivElement): number => {
    const slides = track.children;
    if (!slides.length) return 0;
    const trackCenter = track.scrollLeft + track.clientWidth / 2;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < slides.length; i += 1) {
      const el = slides[i] as HTMLElement;
      const slideCenter = el.offsetLeft + el.offsetWidth / 2;
      const dist = Math.abs(slideCenter - trackCenter);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    return bestIdx;
  };

  const handleFilmScroll = () => {
    if (filmRafRef.current !== null) return;
    filmRafRef.current = window.requestAnimationFrame(() => {
      filmRafRef.current = null;
      const track = filmTrackRef.current;
      if (!track) return;
      const nearest = findNearestFilmIndex(track);
      setFilmActiveIdx((prev) => (prev === nearest ? prev : nearest));
    });
  };

  const scrollToFilmSlide = (targetIdx: number) => {
    const track = filmTrackRef.current;
    if (!track || memories.length === 0) return;
    const clamped = ((targetIdx % memories.length) + memories.length) % memories.length;
    const slideEl = track.children[clamped] as HTMLElement | undefined;
    if (!slideEl) return;
    triggerHaptic(8);
    setFilmActiveIdx(clamped);
    const left = slideEl.offsetLeft - (track.clientWidth - slideEl.offsetWidth) / 2;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({ left, behavior: reduced ? 'auto' : 'smooth' });
  };

  const renderPolaroidMedia = (
    memory: MemoryItem,
    aspectClass: string,
    compact = true,
    loadStrategy: 'eager' | 'lazy' | 'low' = 'lazy'
  ) => {
    const slides = resolveMemoryPhotos(memory);
    const photoCount = slides.length;
    const slideIdx =
      photoCount > 0
        ? Math.min(cardSlideIndex[memory.id] ?? 0, photoCount - 1)
        : 0;
    const activeSlide = slides[slideIdx];
    const rawPhoto = activeSlide?.photoDataUrl ?? memory.photoDataUrl;
    const activeHasLive = Boolean(activeSlide?.liveVideoUrl ?? (slideIdx === 0 ? memory.liveVideoUrl : undefined));
    const activePos = activeSlide?.photoPosition ??
      memory.photoPosition ?? { x: 50, y: 50 };
    const filterMeta = resolveMemoryFilterMeta(memory.filterStyle);
    const cssFilterStyle =
      filterMeta.cssFilter !== 'none' ? { filter: filterMeta.cssFilter } : undefined;
    const hasVisualFilterOverlay = Boolean(
      memory.filterStyle && memory.filterStyle !== 'original'
    );
    let mediaEl: React.ReactNode;
    if (!rawPhoto) {
      mediaEl = (
        <div className="w-full h-full" style={cssFilterStyle}>
          <PolaroidSceneIllustration scene={memory.scene} />
        </div>
      );
    } else {
      const cacheKey = `${memory.id}:${slideIdx}:${rawPhoto.slice(-28)}`;
      const stage = photoFallbackStage[cacheKey];
      if (stage === 'all_failed') {
        mediaEl = (
          <div className="w-full h-full" style={cssFilterStyle}>
            <PolaroidSceneIllustration scene={memory.scene} />
          </div>
        );
      } else {
        const thumbSrc = resolveThumbnailUrl(rawPhoto);
        const fullSrc = resolveMediaUrl(rawPhoto);
        const retryRound = photoRetryCountRef.current[cacheKey] || 0;
        const baseSrc = stage === 'thumb_failed' ? fullSrc : thumbSrc;
        const currentSrc =
          retryRound > 0 && !baseSrc.startsWith('data:')
            ? `${baseSrc}${baseSrc.includes('?') ? '&' : '?'}r=${retryRound}`
            : baseSrc;
        mediaEl = (
          <img
            src={currentSrc}
            alt={
              photoCount > 1
                ? `${memory.title} (${slideIdx + 1}/${photoCount})`
                : memory.title
            }
            loading={loadStrategy === 'eager' ? 'eager' : 'lazy'}
            fetchPriority={loadStrategy === 'low' ? 'low' : undefined}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() =>
              setPhotoFallbackStage((prev) => {
                const cur = prev[cacheKey];
                if (!cur && thumbSrc !== fullSrc) {
                  return { ...prev, [cacheKey]: 'thumb_failed' };
                }
                const prevRetries = photoRetryCountRef.current[cacheKey] || 0;
                if (prevRetries < 2 && !rawPhoto.startsWith('data:')) {
                  photoRetryCountRef.current[cacheKey] = prevRetries + 1;
                  const tid = window.setTimeout(() => {
                    setPhotoFallbackStage((latest) => {
                      if (!latest[cacheKey]) return latest;
                      const copy = { ...latest };
                      delete copy[cacheKey];
                      return copy;
                    });
                  }, 2200);
                  photoRetryTimersRef.current.push(tid);
                }
                return { ...prev, [cacheKey]: 'all_failed' };
              })
            }
            data-testid={`polaroid-collage-photo-${memory.id}`}
            style={{
              objectPosition: `${activePos.x}% ${activePos.y}%`,
              ...(cssFilterStyle || {}),
            }}
            className="w-full h-full object-cover transition-opacity duration-150"
          />
        );
      }
    }

    const activeCardDir = cardSlideDir[memory.id];

    return (
      <div
        data-morph-media={`memory:${memory.id}`}
        className={`relative ${aspectClass} w-full rounded-xl overflow-hidden hairline-frame bg-[#FFF5F7]`}
      >
        <div className="relative w-full h-full isolate overflow-hidden">
          {photoCount > 1 ? (
            <motion.div
              key={`${memory.id}-slide-${slideIdx}`}
              initial={
                activeCardDir
                  ? { opacity: 0.55, x: activeCardDir * 18 }
                  : false
              }
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="w-full h-full"
            >
              {mediaEl}
            </motion.div>
          ) : (
            mediaEl
          )}
          {hasVisualFilterOverlay && (
            <PolaroidFilterLayers filterStyle={memory.filterStyle} />
          )}
        </div>
        {photoCount > 1 && (
          <>
            {!compact && slideIdx > 0 && (
              <button
                type="button"
                aria-label="上一张照片"
                onPointerDown={(e) => e.stopPropagation()}
                onTouchStart={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  stepCardSlide(memory.id, photoCount, -1);
                }}
                className="absolute left-2 top-1/2 -translate-y-1/2 z-30 w-7 h-7 rounded-full bg-[#3D3030]/62 border border-white/30 text-white flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
            )}
            {!compact && slideIdx < photoCount - 1 && (
              <button
                type="button"
                aria-label="下一张照片"
                onPointerDown={(e) => e.stopPropagation()}
                onTouchStart={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  stepCardSlide(memory.id, photoCount, 1);
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 z-30 w-7 h-7 rounded-full bg-[#3D3030]/62 border border-white/30 text-white flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
              >
                <ChevronLeft className="w-3.5 h-3.5 rotate-180" />
              </button>
            )}
            <div
              aria-hidden={compact ? true : undefined}
              className={`absolute bottom-2 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-[#3D3030]/55 ${
                compact ? 'pointer-events-none' : ''
              }`}
            >
              {slides.map((s, dotIdx) =>
                compact ? (
                  <span
                    key={s.photoDataUrl ? `${memory.id}-dot-${dotIdx}` : dotIdx}
                    className={`h-1 rounded-full transition-all duration-200 ${
                      dotIdx === slideIdx
                        ? 'w-2.5 bg-white'
                        : 'w-1 bg-white/55'
                    }`}
                  />
                ) : (
                  <button
                    key={s.photoDataUrl ? `${memory.id}-dot-${dotIdx}` : dotIdx}
                    type="button"
                    aria-label={`切换到第 ${dotIdx + 1} 张照片`}
                    onPointerDown={(e) => e.stopPropagation()}
                    onTouchStart={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (dotIdx === slideIdx) return;
                      triggerHaptic(8);
                      setCardSlideDir((dPrev) => ({
                        ...dPrev,
                        [memory.id]: dotIdx > slideIdx ? 1 : -1,
                      }));
                      setCardSlideIndex((prev) => ({
                        ...prev,
                        [memory.id]: dotIdx,
                      }));
                    }}
                    className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                      dotIdx === slideIdx
                        ? 'w-3.5 bg-white'
                        : 'w-1.5 bg-white/55 hover:bg-white/80'
                    }`}
                  />
                )
              )}
            </div>
          </>
        )}
        {(memory.isPinned || activeHasLive) && (
          <div className="pointer-events-none absolute top-2 left-2 z-20 flex items-center gap-1">
            {memory.isPinned && (
              <span
                aria-label="星标置顶封面"
                className="w-5 h-5 rounded-full bg-[#FFFDF8]/92 border border-[#F5DDA9] text-[#E59838] flex items-center justify-center shadow-2xs"
              >
                <Star className="w-2.5 h-2.5 fill-[#F5B041]" />
              </span>
            )}
            {activeHasLive && <LivePhotoBadge compact={compact} />}
          </div>
        )}
        {(photoCount > 1 || memory.voiceStickerUrl) && (
          <div className="pointer-events-none absolute top-2 right-2 z-20 flex items-center gap-1">
            {photoCount > 1 && (
              <span
                aria-label={`第 ${slideIdx + 1} 张，共 ${photoCount} 张照片`}
                className="px-1.5 py-0.5 rounded-full bg-[#3D3030]/75 border border-white/30 text-white text-[0.625rem] font-medium inline-flex items-center gap-0.5 shadow-2xs tabular-nums"
              >
                <Layers className="w-2.5 h-2.5" />
                <span>
                  {slideIdx + 1}/{photoCount}
                </span>
              </span>
            )}
            {memory.voiceStickerUrl && (
              <span
                aria-label="含语音贴纸"
                className="px-1.5 py-0.5 rounded-full bg-[#FFFDF8]/92 border border-[#F2DCE2] text-[#9E3E51] text-[0.625rem] font-medium inline-flex items-center gap-0.5 shadow-2xs"
              >
                <Mic className="w-2.5 h-2.5 text-[#FF6584]" />
                <span className="tabular-nums">
                  {memory.voiceStickerDurationSec || 10}s
                </span>
              </span>
            )}
          </div>
        )}
        <PolaroidFrameOverlay
          frameStyle={memory.frameStyle}
          dateText={memory.date.split(' · ')[0]}
          compact={compact}
        />
      </div>
    );
  };

  const { bindLongPress, wasLongPressed } = useLongPressTrigger<MemoryItem>(
    (mem) => {
      if (onDeleteMemory) setPendingDeleteMemory(mem);
    }
  );

  useEffect(() => {
    const syncToday = () => {
      const latest = getTodayDateString();
      setTodayStr((prev) => (prev === latest ? prev : latest));
    };
    const timer = window.setInterval(syncToday, 60_000);
    window.addEventListener('visibilitychange', syncToday);
    window.addEventListener('focus', syncToday);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('visibilitychange', syncToday);
      window.removeEventListener('focus', syncToday);
    };
  }, []);

  const daysTogether = calculateDaysTogether(config.anniversaryDate, todayStr);
  const nextMilestone = calculateNextMilestone(daysTogether);
  const heroCelebration = useMemo(
    () =>
      resolveHeroCelebrationState(
        config.anniversaryDate,
        todayStr,
        config.customAnniversaries
      ),
    [config.anniversaryDate, todayStr, config.customAnniversaries]
  );
  const heroCover = useMemo(
    () => resolveHeroCoverImage(config, memories),
    [config, memories]
  );
  const hasCustomHeroCover =
    heroCover.active && Boolean(heroCover.imageUrl) && !heroCoverFailed;

  useEffect(() => {
    setHeroCoverFailed(false);
  }, [
    config.heroCoverMode,
    config.heroCoverUrl,
    config.heroCoverMemoryId,
    config.heroCoverSlideIndex,
  ]);

  const triggerCelebrationBurst = (playAudio = true) => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduced) {
      setCelebrationBurstId((prev) => prev + 1);
      if (celebrationTimerRef.current !== null) {
        window.clearTimeout(celebrationTimerRef.current);
      }
      celebrationTimerRef.current = window.setTimeout(() => {
        setCelebrationBurstId(0);
        celebrationTimerRef.current = null;
      }, 3100);
    }
    if (festival?.active) {
      onTriggerFestivalBurst?.();
    }
    if (playAudio) {
      playCandyChimeSound();
      triggerHaptic([12, 48, 18]);
    }
  };

  useEffect(() => {
    // When site-wide FestivalOverlay is active, it handles the session-once greeting & sound
    if (festival?.active) return;
    if (!heroCelebration.isCelebration) return;
    const key = `creamy_hero_celebrated_${todayStr}_${heroCelebration.reason}`;
    try {
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, '1');
    } catch {
      // ignore storage quota errors
    }
    triggerCelebrationBurst(true);
  }, [festival?.active, heroCelebration.isCelebration, heroCelebration.reason, todayStr]);

  useEffect(() => {
    return () => {
      if (celebrationTimerRef.current !== null) {
        window.clearTimeout(celebrationTimerRef.current);
      }
    };
  }, []);

  const roleASticker = config.partnerASticker ?? 'energetic';
  const roleBSticker = config.partnerBSticker ?? 'feed_me';
  const customMoodPresets = config.customMoodPresets ?? [];

  const partnerAStickerMeta = resolveMoodStickerMeta(
    roleASticker,
    customMoodPresets
  );
  const partnerBStickerMeta = resolveMoodStickerMeta(
    roleBSticker,
    customMoodPresets
  );
  const myStickerMeta =
    myRole === 'A' ? partnerAStickerMeta : partnerBStickerMeta;
  const myExistingNote =
    myRole === 'A' ? config.partnerAMoodNote || '' : config.partnerBMoodNote || '';
  const isPartnerAOnline = !onlineRoles || onlineRoles.includes('A');
  const isPartnerBOnline = !onlineRoles || onlineRoles.includes('B');
  const partnerRole: PartnerRole = myRole === 'A' ? 'B' : 'A';
  const partnerDisplayName =
    partnerRole === 'A' ? config.partnerAName : config.partnerBName;
  const activeQuickPing = resolveActiveQuickPing(config);

  // Keep flat grid WITHOUT category capsule bars:
  // custom moods first -> recently used presets -> remaining 32 preset stickers
  const flatOrderedMoodItems = useMemo(() => {
    const customItems = customMoodPresets.map((item) => ({
      ...customPresetToStickerMeta(item),
      isCustom: true,
    }));
    const catalogById = new Map(
      MOOD_STICKERS_CATALOG.map((item) => [item.id, item] as const)
    );
    const seen = new Set<string>(customItems.map((c) => c.id));
    const recentItems: Array<
      (typeof MOOD_STICKERS_CATALOG)[number] & { isCustom?: boolean }
    > = [];
    for (const rid of recentMoodIds) {
      if (seen.has(rid)) continue;
      const found = catalogById.get(rid);
      if (found) {
        seen.add(rid);
        recentItems.push(found);
      }
    }
    const restItems = MOOD_STICKERS_CATALOG.filter((item) => !seen.has(item.id));
    return [...customItems, ...recentItems, ...restItems];
  }, [customMoodPresets, recentMoodIds]);

  const recordRecentMood = (stickerId: string) => {
    setRecentMoodIds((prev) => {
      const next = [stickerId, ...prev.filter((id) => id !== stickerId)].slice(
        0,
        8
      );
      try {
        window.localStorage.setItem('creamy_recent_moods', JSON.stringify(next));
      } catch {
        // Ignore storage quota issues
      }
      return next;
    });
  };

  const handleToggleMoodDrawer = () => {
    setIsPartnerPingOpen(false);
    setIsMoodPickerOpen((prev) => {
      const nextOpen = !prev;
      if (nextOpen) {
        setMoodNoteDraft(myExistingNote);
      }
      return nextOpen;
    });
  };

  const handleTogglePartnerPingMenu = () => {
    setIsMoodPickerOpen(false);
    triggerHaptic(8);
    setIsPartnerPingOpen((prev) => !prev);
  };

  const handleSendPartnerAction = (
    act: (typeof PARTNER_QUICK_ACTIONS)[number]
  ) => {
    const cleanNote = quickPingNoteDraft.trim().slice(0, 24);
    triggerPartnerMoodHearts();
    playCandyChimeSound();
    triggerHaptic(14);
    setIsPartnerPingOpen(false);
    setQuickPingNoteDraft('');
    if (act.id === 'pat') {
      onRespondPartnerMood?.(partnerRole, cleanNote);
      return;
    }
    onQuickPing(act.actionText, act.badge, cleanNote, act.noticeText);
  };

  const handleSelectMyMood = (stickerId: MoodStickerId) => {
    const cleanNote = moodNoteDraft.trim().slice(0, 20);
    setIsMoodPickerOpen(false);
    recordRecentMood(stickerId);
    playStampPressSound();
    triggerHaptic(14);
    onUpdateMoodSticker?.(myRole, stickerId, cleanNote);
  };

  const handleSaveMoodNoteOnly = () => {
    const cleanNote = moodNoteDraft.trim().slice(0, 20);
    setIsMoodPickerOpen(false);
    playStampPressSound();
    triggerHaptic(12);
    onUpdateMoodSticker?.(myRole, myStickerMeta.id, cleanNote);
  };

  return (
    <div className="relative space-y-6">

      {/* 1. Unified Serene Hero Card (Transforms into Collector's Edition Plaque on Festivals!) */}
      {config.settings.pinAnniversaryBanner && (() => {
        const isCelebrating = festival
          ? festival.active
          : heroCelebration.isCelebration;
        const activeTheme = festival?.active ? festival.theme : null;
        const isNewYearTheme = activeTheme === 'newyear';
        const isAnniversaryTheme = activeTheme === 'anniversary';
        const isBirthdayTheme = activeTheme === 'birthday';
        const isMilestoneTheme = activeTheme === 'milestone';
        const isDarkHero = isNewYearTheme || isAnniversaryTheme;
        const effectiveBadgeLabel =
          festival?.active && festival.badgeLabel
            ? festival.badgeLabel
            : heroCelebration.badgeLabel;
        const effectiveHeadline =
          festival?.active && festival.headline
            ? festival.headline
            : heroCelebration.headline;
        const effectiveActionLabel =
          festival?.active && festival.actionLabel
            ? festival.actionLabel
            : '撒花';
        const effectiveProgressRatio = isCelebrating
          ? 1
          : Math.min(0.92, Math.max(0.08, nextMilestone.progressPercent / 100));
        const halfFillWidthPct = `${Math.round(effectiveProgressRatio * 500) / 10}%`;

        return (
          <section
            aria-label="恋爱纪念日主视觉卡"
            data-festival-hero={activeTheme || 'daily'}
            className={`relative overflow-hidden rounded-3xl transition-[border-color,box-shadow] duration-300 ${
              hasCustomHeroCover
                ? 'min-h-[304px] aspect-[4/3] p-5 flex flex-col justify-between'
                : 'p-6'
            } ${
              isNewYearTheme
                ? 'border-[1.5px] border-[#F0CA7E]/65 ring-1 ring-[#F5D69E]/25'
                : isAnniversaryTheme
                ? 'border-[1.5px] border-[#EAC57C]/70 ring-1 ring-[#F2D18F]/30'
                : isBirthdayTheme
                ? 'border-2 border-[#F3C282] ring-2 ring-[#FFE2B4]/55'
                : isMilestoneTheme
                ? 'border-2 border-[#F1B8CB] ring-2 ring-[#FFDCE8]/55'
                : isCelebrating
                ? 'border-2 border-[#E6B86E]/85 ring-2 ring-[#F5D69E]/45'
                : 'hairline-frame'
            }`}
            style={{
              background: isNewYearTheme
                ? 'linear-gradient(150deg, #161A3C 0%, #26214C 54%, #3D254B 100%)'
                : isAnniversaryTheme
                ? 'linear-gradient(150deg, #5E1D31 0%, #782740 52%, #481526 100%)'
                : isBirthdayTheme
                ? 'linear-gradient(155deg, #FFFDF8 0%, #FFF0D6 56%, #FFE8EE 100%)'
                : isMilestoneTheme
                ? 'linear-gradient(155deg, #FFFDFB 0%, #FFEDF3 58%, #FFF7EC 100%)'
                : 'linear-gradient(155deg, #FFF5F7 0%, #FFECCC 65%, #FFFDF8 100%)',
              boxShadow: isNewYearTheme
                ? '0 20px 44px -12px rgba(4, 6, 22, 0.72), inset 0 1px 1px rgba(255, 232, 184, 0.25)'
                : isAnniversaryTheme
                ? '0 20px 42px -12px rgba(84, 20, 42, 0.44), inset 0 1px 1px rgba(248, 214, 152, 0.28)'
                : isCelebrating
                ? '0 16px 36px -12px rgba(214, 152, 68, 0.26), var(--shadow-resting)'
                : 'var(--shadow-resting)',
            }}
          >
            {/* Optional User-Selected Poster Background Cover Photo */}
            {hasCustomHeroCover && heroCover.imageUrl && (
              <>
                <img
                  src={resolveMediaUrl(heroCover.imageUrl)}
                  alt={heroCover.memoryTitle || '主卡片背景封面'}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroCoverFailed(true)}
                  style={{
                    objectPosition: `${heroCover.position.x}% ${heroCover.position.y}%`,
                    transformOrigin: `${heroCover.position.x}% ${heroCover.position.y}%`,
                    transform: `scale(${heroCover.scale})`,
                  }}
                  className="pointer-events-none absolute inset-0 w-full h-full object-cover select-none transition-transform duration-200 ease-out"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: isNewYearTheme
                      ? 'linear-gradient(to top, rgba(20,23,54,0.96) 0%, rgba(28,25,62,0.84) 38%, rgba(24,24,54,0.28) 58%, rgba(16,18,42,0.08) 76%)'
                      : isAnniversaryTheme
                      ? 'linear-gradient(to top, rgba(82,22,42,0.95) 0%, rgba(102,30,52,0.82) 38%, rgba(88,24,44,0.25) 58%, rgba(68,18,34,0.05) 75%)'
                      : 'linear-gradient(to top, rgba(255,253,249,0.96) 0%, rgba(255,248,250,0.86) 33%, rgba(255,248,250,0.26) 50%, rgba(255,248,250,0) 64%)',
                  }}
                />
              </>
            )}

            {/* Bespoke Collector's Artwork Layer per Festival */}
            {isNewYearTheme && (
              <>
                {/* Art-Deco Gold Filigree Corner Brackets + Astronomical Orbital Ring */}
                <svg
                  viewBox="0 0 360 220"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 w-full h-full z-[2]"
                >
                  <path d="M12 26 V12 H26" stroke="#F4CB78" strokeOpacity="0.65" strokeWidth="1.4" fill="none" />
                  <path d="M334 12 H348 V26" stroke="#F4CB78" strokeOpacity="0.65" strokeWidth="1.4" fill="none" />
                  <path d="M12 194 V208 H26" stroke="#F4CB78" strokeOpacity="0.65" strokeWidth="1.4" fill="none" />
                  <path d="M334 208 H348 V194" stroke="#F4CB78" strokeOpacity="0.65" strokeWidth="1.4" fill="none" />
                  <circle cx="304" cy="76" r="56" stroke="#F7D58B" strokeOpacity="0.12" strokeWidth="1" strokeDasharray="3 4" fill="none" />
                  <circle cx="304" cy="76" r="34" stroke="#FF94B2" strokeOpacity="0.14" strokeWidth="0.9" fill="none" />
                </svg>
              </>
            )}

            {isAnniversaryTheme && (
              /* Double Embossed Gold Foil Inner Plaque Border */
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 rounded-[18px] border border-[#ECC67C]/32 z-[2]"
              />
            )}

            {isBirthdayTheme && (
              /* Scalloped Buttercream-Icing Wave Along Top Edge */
              <svg
                viewBox="0 0 360 22"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 w-full h-5 z-[2]"
              >
                <path
                  d="M0 0 H360 V9 Q342 22 324 9 Q306 22 288 9 Q270 22 252 9 Q234 22 216 9 Q198 22 180 9 Q162 22 144 9 Q126 22 108 9 Q90 22 72 9 Q54 22 36 9 Q18 22 0 9 Z"
                  fill="#FF98B0"
                  fillOpacity="0.30"
                />
              </svg>
            )}

            {/* Celebration Confetti Burst Overlay */}
            <AnimatePresence>
              {celebrationBurstId > 0 && (
                <div
                  key={celebrationBurstId}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
                >
                  {HERO_CELEBRATION_PIECES.map((piece, pIdx) => (
                    <motion.span
                      key={pIdx}
                      initial={{
                        opacity: 0,
                        y: -14,
                        x: 0,
                        scale: 0.5,
                        rotate: 0,
                      }}
                      animate={{
                        opacity: [0, 1, 0.95, 0],
                        y: [0, 110, 210, 260],
                        x: [0, piece.drift * 0.45, piece.drift],
                        scale: [0.6, 1.08, 0.95, 0.7],
                        rotate: [0, 140, 290],
                      }}
                      transition={{
                        duration: piece.dur,
                        delay: piece.delay,
                        ease: 'easeOut',
                      }}
                      style={{
                        left: `${piece.xPct}%`,
                        color: piece.color,
                        fontSize: `${piece.size}px`,
                      }}
                      className="absolute top-0 select-none leading-none font-bold"
                    >
                      {piece.shape === 'heart'
                        ? '♥'
                        : piece.shape === 'spark'
                        ? '✦'
                        : '✿'}
                    </motion.span>
                  ))}
                </div>
              )}
            </AnimatePresence>

            <div
              className={`relative z-10 ${
                hasCustomHeroCover
                  ? 'flex-1 flex flex-col justify-between gap-4'
                  : 'space-y-4'
              }`}
            >
              {/* Row 1: Anniversary Title Pill on Left + Cover Switcher & Date Pill on Right */}
              <div className="flex items-center justify-between gap-2">
                <div
                  className={`flex items-center gap-2 min-w-0 ${
                    hasCustomHeroCover
                      ? isDarkHero
                        ? 'px-2.5 py-1 rounded-full bg-[#161938]/88 border border-[#F0CA7E]/45 shadow-2xs max-w-[54%]'
                        : 'px-2.5 py-1 rounded-full bg-[#FFFDF8]/92 border border-white/80 shadow-2xs max-w-[54%]'
                      : 'flex-1'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full border flex items-center justify-center shadow-2xs shrink-0 ${
                      isDarkHero
                        ? 'bg-[#FFF3D6]/14 border-[#F2CA7E]/50'
                        : 'bg-[#FFFDF8] border-[#F5E8E0]'
                    }`}
                  >
                    <Heart
                      className={`w-3 h-3 ${
                        isDarkHero
                          ? 'text-[#F8CE78] fill-[#F8CE78]'
                          : 'text-[#FF6584] fill-[#FF6584]'
                      }`}
                    />
                  </span>
                  <span
                    className={`typo-label-lg truncate ${
                      isDarkHero ? 'text-[#FFF7EA]' : 'text-[#4A3E3D]'
                    }`}
                  >
                    {config.anniversaryTitle || '相恋纪念'}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {onUpdateHeroCover && (
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic(8);
                        setIsHeroCoverOpen(true);
                      }}
                      aria-label="设置主卡片背景封面"
                      title="自定义主卡片封面 / 绑定拍立得"
                      className={`w-8 h-8 rounded-full flex items-center justify-center border cursor-pointer active:scale-92 transition-[transform,border-color,background-color] duration-150 ${
                        isDarkHero
                          ? 'bg-[#FFF3D6]/12 border-[#F2CA7E]/45 text-[#FCE0A6] hover:bg-[#FFF3D6]/20'
                          : hasCustomHeroCover
                          ? 'bg-[#FFEFF3]/94 border-[#FFADC5] text-[#C64366] shadow-2xs'
                          : 'bg-[#FFFDF8]/90 border-[#F2E0DA] text-[#9E3E51] hover:border-[#FF8A9E]'
                      }`}
                    >
                      <ImagePlus className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={onOpenCalendar}
                    aria-label="打开日历修改纪念日"
                    className={`px-3 py-1.5 min-h-[32px] rounded-full border typo-label-md whitespace-nowrap tabular-nums shrink-0 cursor-pointer active:scale-95 transition-[transform,border-color] duration-150 ${
                      isDarkHero
                        ? 'bg-[#FFF3D6]/12 border-[#F2CA7E]/45 text-[#FCE0A6] hover:border-[#F8CE78]'
                        : hasCustomHeroCover
                        ? 'bg-[#FFFDF8]/92 border-white/80 text-[#9E3E51] shadow-2xs'
                        : 'bg-[#FFFDF8]/90 hairline-frame text-[#9E3E51] hover:border-[#FF8A9E]'
                    }`}
                  >
                    {config.anniversaryDate} · 修改
                  </button>
                </div>
              </div>

              {/* Lower Group (Pushed cleanly to bottom 1/3 when cover is active so top 2/3 stays scenic & clear) */}
              <div className={hasCustomHeroCover ? 'space-y-3 pt-16' : 'space-y-4'}>
                {/* Optional Anniversary / Milestone / New Year / Birthday Signature Celebration Bar */}
                {isCelebrating && (
                  <div
                    data-testid="hero-festival-ribbon"
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-2xl border shadow-2xs ${
                      isNewYearTheme
                        ? 'bg-[#0E122B]/62 border-[#F2CA7E]/50'
                        : isAnniversaryTheme
                        ? 'bg-[#3C101F]/55 border-[#ECC57C]/50'
                        : isBirthdayTheme
                        ? 'bg-[#FFFBF2]/95 border-[#F2BE78]'
                        : 'bg-gradient-to-r from-[#FFF7DF]/95 via-[#FFF0F5]/95 to-[#FFF7DF]/95 border-[#F0C882]/80'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      {isBirthdayTheme && (
                        <button
                          type="button"
                          onClick={() => {
                            setBirthdayCandlesBlown((b) => !b);
                            triggerCelebrationBurst(true);
                          }}
                          aria-label="吹灭或点亮生日蜡烛"
                          className="text-base leading-none shrink-0 cursor-pointer active:scale-90 transition-transform"
                        >
                          {birthdayCandlesBlown ? '✨' : '🕯️'}
                        </button>
                      )}
                      <p
                        className={`text-[0.6875rem] font-medium truncate ${
                          isDarkHero ? 'text-[#FFF4DE]' : 'text-[#8C5327]'
                        }`}
                      >
                        {isNewYearTheme
                          ? `🎆 ${festival?.yearTransitionLabel ? `${festival.yearTransitionLabel} · ` : ''}${effectiveHeadline}`
                          : isAnniversaryTheme
                          ? `🥂 ${effectiveHeadline}`
                          : isBirthdayTheme
                          ? birthdayCandlesBlown
                            ? '愿望已乘星光飞向宇宙，一定会实现的 ♡'
                            : effectiveHeadline
                          : `🌸 ${effectiveHeadline}`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (isBirthdayTheme) {
                          setBirthdayCandlesBlown((b) => !b);
                        }
                        triggerCelebrationBurst(true);
                      }}
                      className={`px-2.5 py-1 rounded-full border text-[0.625rem] font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer active:scale-95 transition-transform ${
                        isNewYearTheme
                          ? 'bg-gradient-to-r from-[#F6CA70] to-[#E69454] border-[#FFE4A8] text-[#1D1528]'
                          : isAnniversaryTheme
                          ? 'bg-gradient-to-r from-[#EBC170] to-[#D49748] border-[#F8DFAA] text-[#2C1019]'
                          : 'bg-[#FFE6BA]/95 hover:bg-[#FFDCA0] border-[#E7B668] text-[#7F4A1E]'
                      }`}
                    >
                      <Sparkles className="w-2.5 h-2.5" />
                      <span>
                        {isBirthdayTheme && birthdayCandlesBlown
                          ? '再点蜡烛'
                          : effectiveActionLabel}
                      </span>
                    </button>
                  </div>
                )}

                {/* Row 2: Prominent Days Together + Inline Collector's Seal + Real-Time Countdown */}
                <div className="pt-0.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <div className="flex items-center gap-2.5">
                  <h1
                    data-testid="hero-days-together"
                    style={
                      isDarkHero
                        ? { textShadow: '0 2px 14px rgba(248, 206, 120, 0.28)' }
                        : undefined
                    }
                    className={`typo-display-lg whitespace-nowrap tabular-nums ${
                      isDarkHero ? 'text-[#FFF8EC]' : 'text-[#4A3E3D]'
                    }`}
                  >
                    Day {daysTogether}
                  </h1>
                  {isAnniversaryTheme && (
                    <svg
                      width="32"
                      height="32"
                      viewBox="0 0 64 64"
                      fill="none"
                      aria-hidden="true"
                      className="shrink-0 drop-shadow-[0_4px_10px_rgba(32,6,14,0.45)]"
                    >
                      <path
                        d="M32 4C38 4 42 7 47 9C52 11 57 15 59 21C61 27 59 33 59 39C59 45 55 51 50 55C45 59 39 60 32 60C25 60 19 58 14 54C9 50 5 45 5 38C5 31 6 25 8 19C10 13 15 9 20 7C25 5 27 4 32 4Z"
                        fill="#C69039"
                      />
                      <circle cx="32" cy="32" r="21" fill="#E8BE6F" />
                      <circle cx="32" cy="32" r="16" stroke="#7A4914" strokeOpacity="0.48" strokeWidth="1.4" strokeDasharray="2 2" />
                      <path
                        d="M32 40.5C32 40.5 22.5 33.5 22.5 26.8C22.5 23 25.3 20.5 28.6 20.5C30.5 20.5 32 22 32 22C32 22 33.5 20.5 35.4 20.5C38.7 20.5 41.5 23 41.5 26.8C41.5 33.5 32 40.5 32 40.5Z"
                        fill="#691D34"
                      />
                    </svg>
                  )}
                  {isMilestoneTheme && (
                    <span
                      aria-hidden="true"
                      className="w-6 py-0.5 rounded-[5px] border-[1.5px] border-[#D95B7A]/75 bg-[#FFF5F7]/90 flex flex-col items-center justify-center leading-[1.05] text-[0.5625rem] font-bold text-[#C64566] shrink-0"
                    >
                      <span>纪</span>
                      <span>念</span>
                    </span>
                  )}
                </div>

                <span
                  data-testid="hero-milestone-countdown"
                  className={`typo-body-sm whitespace-nowrap tabular-nums ${
                    isDarkHero ? 'text-[#DFD4EC]' : 'text-[#8C7B7A]'
                  }`}
                >
                  {isCelebrating ? (
                    <strong
                      className={`font-semibold ${
                        isDarkHero
                          ? 'text-[#FCE0A6]'
                          : isBirthdayTheme
                          ? 'text-[#D86A2E]'
                          : 'text-[#C86E2B]'
                      }`}
                    >
                      {isNewYearTheme
                        ? '✦ '
                        : isAnniversaryTheme
                        ? '🥂 '
                        : isBirthdayTheme
                        ? '🎂 '
                        : '🌸 '}
                      {effectiveBadgeLabel}
                    </strong>
                  ) : (
                    <>
                      距 {nextMilestone.targetDays} 天还有{' '}
                      <strong className="text-[#9E3E51] font-semibold">
                        {nextMilestone.daysRemaining}
                      </strong>{' '}
                      天
                    </>
                  )}
                </span>
              </div>

              {/* Row 3: Dual-Partner "Hand-in-Hand / Running Toward Each Other" Progress Bar */}
              <div className="space-y-1">
                <div className="relative w-full h-9 flex items-center">
                  <div
                    data-testid="hero-milestone-progress-track"
                    className={`relative w-full h-2.5 rounded-full overflow-hidden border ${
                      isDarkHero
                        ? 'bg-[#0F122A]/60 border-[#F2CA7E]/40'
                        : 'bg-[#FFFDF8]/92 border-[#F5DCE4]/75'
                    }`}
                    style={
                      isDarkHero
                        ? undefined
                        : { boxShadow: 'var(--shadow-plush-inset)' }
                    }
                  >
                    <div
                      aria-hidden="true"
                      className={`absolute inset-x-3 top-1/2 -translate-y-1/2 border-t border-dashed ${
                        isDarkHero
                          ? 'border-[#F2CA7E]/40'
                          : 'border-[#F2C3D0]/85'
                      }`}
                    />
                    <div
                      data-testid="hero-milestone-progress-fill"
                      className="absolute left-0 top-0 bottom-0 rounded-l-full transition-[width] duration-700 ease-out"
                      style={{
                        width: halfFillWidthPct,
                        background: isNewYearTheme
                          ? 'linear-gradient(90deg, #9EA8F5 0%, #F7C96E 100%)'
                          : isAnniversaryTheme
                          ? 'linear-gradient(90deg, #E89BB0 0%, #F2C978 100%)'
                          : isCelebrating
                          ? 'linear-gradient(90deg, #FF9BB0 0%, #F5A75C 100%)'
                          : 'linear-gradient(90deg, #FFB5C5 0%, #FF6584 100%)',
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute right-0 top-0 bottom-0 rounded-r-full transition-[width] duration-700 ease-out"
                      style={{
                        width: halfFillWidthPct,
                        background: isNewYearTheme
                          ? 'linear-gradient(270deg, #9EA8F5 0%, #F7C96E 100%)'
                          : isAnniversaryTheme
                          ? 'linear-gradient(270deg, #E89BB0 0%, #F2C978 100%)'
                          : isCelebrating
                          ? 'linear-gradient(270deg, #FF9BB0 0%, #F5A75C 100%)'
                          : 'linear-gradient(270deg, #FFB5C5 0%, #FF6584 100%)',
                      }}
                    />
                  </div>

                  {/* Partner A Avatar Gliding Rightward */}
                  <div
                    title={config.partnerAName}
                    style={{
                      left: `calc(${effectiveProgressRatio} * (50% - 28px))`,
                    }}
                    className={`absolute top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full border-2 shadow-sm overflow-hidden transition-[left] duration-700 ease-out ${
                      isDarkHero
                        ? 'border-[#F6D38C] bg-[#242852]'
                        : 'border-[#FFFDF8] bg-[#FFF2F5]'
                    }`}
                  >
                    <PartnerAvatarSVG
                      role="A"
                      size={28}
                      avatarUrl={config.partnerAAvatar}
                    />
                  </div>

                  {/* Center Heart Crest */}
                  <div
                    aria-hidden="true"
                    className={`absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center rounded-full shadow-xs transition-transform ${
                      isDarkHero
                        ? 'w-5.5 h-5.5 bg-[#FFF4D6] border border-[#F2BA54] scale-110'
                        : isCelebrating
                        ? 'w-5 h-5 bg-[#FFF7DF] border border-[#EAB664] scale-110'
                        : 'w-4.5 h-4.5 bg-[#FFFDF8] border border-[#F5DCE4]'
                    }`}
                  >
                    <Heart
                      className={`w-2.5 h-2.5 ${
                        isCelebrating
                          ? 'text-[#E85B7B] fill-[#FF6584] animate-pulse'
                          : 'text-[#FF8A9E] fill-[#FF8A9E]/75'
                      }`}
                    />
                  </div>

                  {/* Partner B Avatar Gliding Leftward */}
                  <div
                    title={config.partnerBName}
                    style={{
                      right: `calc(${effectiveProgressRatio} * (50% - 28px))`,
                    }}
                    className={`absolute top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full border-2 shadow-sm overflow-hidden transition-[right] duration-700 ease-out ${
                      isDarkHero
                        ? 'border-[#F6D38C] bg-[#242852]'
                        : 'border-[#FFFDF8] bg-[#FFF2F5]'
                    }`}
                  >
                    <PartnerAvatarSVG
                      role="B"
                      size={28}
                      avatarUrl={config.partnerBAvatar}
                    />
                  </div>
                </div>

                <div
                  className={`flex items-center justify-between gap-2 text-[0.625rem] px-0.5 ${
                    isDarkHero ? 'text-[#E2D6EE]' : 'text-[#A2878C]'
                  }`}
                >
                  <span className="truncate max-w-[90px]">
                    {config.partnerAName}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full border font-medium tracking-wide shrink-0 ${
                      isDarkHero
                        ? 'bg-[#FFF3D6]/14 border-[#F2CA7E]/48 text-[#FCE0A6]'
                        : 'bg-[#FFFDF8]/78 border-[#F3DCE2]/80 text-[#9E3E51]'
                    }`}
                  >
                    {isNewYearTheme
                      ? '星河同频 ✦'
                      : isAnniversaryTheme
                      ? '红绒同频 🥂'
                      : isBirthdayTheme
                      ? '生辰同庆 🎂'
                      : isCelebrating
                      ? '今日相遇 ♡'
                      : '一起慢慢靠近'}
                  </span>
                  <span className="truncate max-w-[90px] text-right">
                    {config.partnerBName}
                  </span>
                </div>
              </div>
              </div>
            </div>
          </section>
        );
      })()}

      {/* 1.5 Interactive「今日心情」Breathable Wall (Full Theme Surface Adaptation) */}
      {(() => {
        const isNY = Boolean(festival?.active && festival.theme === 'newyear');
        const isAnni = Boolean(
          festival?.active && festival.theme === 'anniversary'
        );
        const isBday = Boolean(
          festival?.active && festival.theme === 'birthday'
        );
        return (
      <section
        aria-label="今日心情贴纸互动墙"
        data-testid="couple-mood-sticker-wall"
        className={`rounded-3xl p-5 border space-y-4 creamy-mood-card-isolated ${
          isNY
            ? 'border-[#F0CA7E]/30 bg-gradient-to-br from-[#1B1F42] via-[#212349] to-[#292146]'
            : isAnni
            ? 'border-[#E6C690] bg-gradient-to-br from-[#FFFBF4] via-[#FCF2E2] to-[#F9EADA]'
            : isBday
            ? 'border-[#F2CB96] bg-gradient-to-br from-[#FFFDF7] via-[#FFF4E0] to-[#FFECF0]'
            : 'border-[#F3DCE2] bg-gradient-to-br from-[#FFFDF9] via-[#FFF6F8] to-[#FDF2F5]'
        }`}
        style={{
          boxShadow: isNY
            ? '0 12px 28px -10px rgba(4, 6, 22, 0.58)'
            : '0 8px 24px -10px rgba(190, 105, 128, 0.14)',
        }}
      >
        {/* Minimal Breathable Header */}
        <div className="flex items-center justify-between gap-2 px-0.5">
          <span
            className={`text-[0.8125rem] font-semibold tracking-wide whitespace-nowrap ${
              isNY
                ? 'text-[#FCE0A6]'
                : isAnni
                ? 'text-[#7C243D]'
                : 'text-[#8E4356]'
            }`}
          >
            {festival?.active
              ? `${festival.navCrest} ${festival.moodSectionTitle}`
              : '今日心情'}
          </span>
          <span
            className={`text-[0.6875rem] whitespace-nowrap ${
              isNY ? 'text-[#B6AED6]' : 'text-[#B8909B]'
            }`}
          >
            点点卡片传心意
          </span>
        </div>

        {/* Dual Breathable Avatar Mood Cards: Tap Self = Mood Tray, Tap Partner = Ping Popover */}
        <div className="grid grid-cols-2 gap-3.5 pt-1.5">
          {(['A', 'B'] as const).map((cardRole) => {
            const isMe = cardRole === myRole;
            const stickerMeta =
              cardRole === 'A' ? partnerAStickerMeta : partnerBStickerMeta;
            const partnerName =
              cardRole === 'A' ? config.partnerAName : config.partnerBName;
            const isOnline =
              cardRole === 'A' ? isPartnerAOnline : isPartnerBOnline;
            const moodNote =
              cardRole === 'A'
                ? config.partnerAMoodNote
                : config.partnerBMoodNote;
            const cardBubble =
              activeQuickPing && activeQuickPing.fromRole === cardRole
                ? activeQuickPing
                : null;
            const tonePalette =
              MOOD_TONE_PALETTES[stickerMeta.tone || 'pink'] ||
              MOOD_TONE_PALETTES.pink;
            const testId =
              cardRole === 'A' ? 'partner-a-mood-pill' : 'partner-b-mood-pill';

            const bubbleNode = (
              <AnimatePresence initial={false}>
                {cardBubble && (
                  <motion.button
                    key={`ping-bubble-${cardRole}-${cardBubble.badge}`}
                    type="button"
                    data-testid="quick-ping-bubble"
                    aria-label={`收起${partnerName}的心情气泡：${cardBubble.badge}`}
                    initial={{ opacity: 0, scale: 0.78, y: 4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.82, y: 3 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    onClick={() => onDismissQuickPing?.()}
                    className="absolute -top-2.5 right-2 z-20 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFF2F5] border border-[#F3C6D3] text-[0.625rem] font-medium text-[#9E3E51] shadow-xs hover:bg-[#FFE5EC] active:scale-95 transition-transform cursor-pointer max-w-[120px]"
                  >
                    <span className="truncate">{cardBubble.badge}</span>
                    <X className="w-2.5 h-2.5 shrink-0 text-[#C48292]" />
                  </motion.button>
                )}
              </AnimatePresence>
            );

            if (isMe) {
              return (
                <div key={cardRole} className="relative">
                  {bubbleNode}
                  <button
                    type="button"
                    data-testid={testId}
                    aria-label="点击更换我的今日心情贴纸"
                    aria-expanded={isMoodPickerOpen}
                    onClick={handleToggleMoodDrawer}
                    className={`w-full relative rounded-2xl border p-3.5 flex items-center gap-3 text-left cursor-pointer group transition-[transform,background-color,border-color] duration-150 active:scale-[0.98] shadow-xs ${
                      isNY
                        ? isMoodPickerOpen
                          ? 'bg-[#171B3A] border-[#F4CB78] ring-2 ring-[#F4CB78]/30'
                          : 'bg-[#141835] border-[#F0CA7E]/28 hover:bg-[#1B1F42]'
                        : isMoodPickerOpen
                        ? 'bg-[#FFFDF9] border-[#E89CAE] ring-2 ring-[#F8DCE4]/70 hover:bg-[#FFF8FA]'
                        : 'bg-[#FFFDF9] border-[#F2DCE2] hover:bg-[#FFF8FA]'
                    }`}
                  >
                    <div
                      onClick={(e) => {
                        if (onOpenAvatarPicker) {
                          e.stopPropagation();
                          onOpenAvatarPicker(cardRole);
                        }
                      }}
                      title="轻触更换我的头像"
                      className="relative shrink-0 cursor-pointer"
                    >
                      <div
                        className={`w-11 h-11 rounded-full border-2 overflow-hidden shadow-xs ${
                          isNY
                            ? 'border-[#F2CA7E]/65 bg-[#23274D]'
                            : 'border-[#FDF2F5] bg-[#FDF2F5]'
                        }`}
                      >
                        <PartnerAvatarSVG
                          role={cardRole}
                          size={44}
                          avatarUrl={
                            cardRole === 'A'
                              ? config.partnerAAvatar
                              : config.partnerBAvatar
                          }
                        />
                      </div>
                      <span
                        aria-hidden="true"
                        className={`absolute -bottom-0.5 -right-1 w-5 h-5 rounded-full border shadow-2xs flex items-center justify-center text-xs leading-none ${tonePalette.bg} ${tonePalette.border}`}
                      >
                        {stickerMeta.emoji}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <span
                        className={`block text-[0.6875rem] font-medium truncate ${
                          isNY ? 'text-[#F8CE78]' : 'text-[#B85D73]'
                        }`}
                      >
                        {partnerName}
                      </span>
                      <p
                        className={`text-[0.8125rem] font-semibold truncate mt-0.5 leading-snug ${
                          isNY ? 'text-[#FFF7EA]' : 'text-[#7A3547]'
                        }`}
                      >
                        {stickerMeta.label}
                      </p>
                      {moodNote && (
                        <p
                          className={`text-[0.6875rem] truncate mt-0.5 leading-tight ${
                            isNY ? 'text-[#C2B9DF]' : 'text-[#A87A86]'
                          }`}
                        >
                          {moodNote}
                        </p>
                      )}
                    </div>
                  </button>
                </div>
              );
            }

            return (
              <div key={cardRole} className="relative">
                {bubbleNode}
                <button
                  type="button"
                  data-testid={testId}
                  aria-label={`点开${partnerName}的心意互动选项`}
                  aria-expanded={isPartnerPingOpen}
                  onClick={handleTogglePartnerPingMenu}
                  className={`w-full relative rounded-2xl border p-3.5 flex items-center gap-3 text-left cursor-pointer transition-[transform,background-color,border-color] duration-150 active:scale-[0.98] shadow-xs ${
                    isNY
                      ? isPartnerPingOpen
                        ? 'bg-[#171B3A] border-[#F4CB78] ring-2 ring-[#F4CB78]/30'
                        : 'bg-[#141835] border-[#F0CA7E]/28 hover:bg-[#1B1F42]'
                      : isPartnerPingOpen
                      ? 'bg-[#FFFDF9] border-[#E89CAE] ring-2 ring-[#F8DCE4]/70 hover:bg-[#FFF8FA]'
                      : 'bg-[#FFFDF9] border-[#F2DCE2] hover:bg-[#FFF8FA]'
                  }`}
                >
                  <div className="relative shrink-0">
                    <div
                      className={`w-11 h-11 rounded-full border-2 overflow-hidden shadow-xs ${
                        isNY
                          ? 'border-[#F2CA7E]/65 bg-[#23274D]'
                          : 'border-[#FFF5F7] bg-[#FFF5F7]'
                      }`}
                    >
                      <PartnerAvatarSVG
                        role={cardRole}
                        size={44}
                        avatarUrl={
                          cardRole === 'A'
                            ? config.partnerAAvatar
                            : config.partnerBAvatar
                        }
                      />
                    </div>
                    <span
                      aria-hidden="true"
                      className={`absolute -bottom-0.5 -right-1 w-5 h-5 rounded-full border shadow-2xs flex items-center justify-center text-xs leading-none ${tonePalette.bg} ${tonePalette.border}`}
                    >
                      {stickerMeta.emoji}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className={`text-[0.6875rem] truncate ${
                          isNY ? 'text-[#C5BCE2]' : 'text-[#9E7882]'
                        }`}
                      >
                        {partnerName}
                      </span>
                      <span
                        title={isOnline ? 'TA 当前在线' : 'TA 离线休息中'}
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          isOnline ? 'bg-[#7BC496]' : 'bg-[#D8C5C9]'
                        }`}
                      />
                    </div>
                    <p
                      className={`text-[0.8125rem] font-semibold truncate mt-0.5 leading-snug ${
                        isNY ? 'text-[#FFF7EA]' : 'text-[#5E3A43]'
                      }`}
                    >
                      {stickerMeta.label}
                    </p>
                    {moodNote && (
                      <p
                        className={`text-[0.6875rem] truncate mt-0.5 leading-tight ${
                          isNY ? 'text-[#C2B9DF]' : 'text-[#A87A86]'
                        }`}
                      >
                        {moodNote}
                      </p>
                    )}
                  </div>
                  <FloatingHeartsOverlay particles={partnerMoodHeartParticles} />
                </button>
              </div>
            );
          })}
        </div>

        {/* Optional Attached Short Whisper Note Ribbon (Only Visible When Sender Typed a Note) */}
        <AnimatePresence initial={false}>
          {activeQuickPing?.note && (
            <motion.div
              key="quick-ping-whisper-ribbon"
              data-testid="quick-ping-note-banner"
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.98 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-2xl bg-[#FFFDF9]/90 border border-[#F3DCE2] text-xs text-[#6E454F]"
            >
              <span className="min-w-0 truncate">
                <span className="font-medium text-[#A85167]">
                  {activeQuickPing.fromRole === 'A'
                    ? config.partnerAName
                    : config.partnerBName}
                </span>
                <span className="mx-1 text-[#C48292]">悄悄说：</span>
                <span>{activeQuickPing.note}</span>
              </span>
              <button
                type="button"
                aria-label="收起附言"
                onClick={() => onDismissQuickPing?.()}
                className="w-5 h-5 rounded-full flex items-center justify-center text-[#B88492] hover:bg-[#FFEBF0] shrink-0 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Scheme A Partner Quick-Ping & Pat Popover (Tap Partner Card to Open) */}
        <SmoothCollapse
          open={isPartnerPingOpen}
          testId="partner-ping-popover"
          durationMs={225}
        >
          <div className="pt-0.5">
              <div className="rounded-2xl bg-[#FFFDF9]/95 border border-[#F1D6DF] p-3.5 space-y-3 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#8E4356]">
                    给 {partnerDisplayName} 传个心意
                  </span>
                  <button
                    type="button"
                    aria-label="收起互动面板"
                    onClick={() => setIsPartnerPingOpen(false)}
                    className="w-6 h-6 rounded-full flex items-center justify-center text-[#B07A88] hover:bg-[#FFF0F4] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {PARTNER_QUICK_ACTIONS.map((act) => (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => handleSendPartnerAction(act)}
                      className="flex flex-col items-center justify-center gap-1 py-2 px-1.5 rounded-2xl border border-[#F3DCE2] bg-gradient-to-b from-[#FFFDFB] to-[#FFF4F7] hover:border-[#EAA5B7] hover:bg-[#FFEFF4] active:scale-95 transition-[transform,background-color,border-color] cursor-pointer"
                    >
                      <span className="text-base leading-none">{act.emoji}</span>
                      <span className="text-xs font-medium text-[#7D3648] whitespace-nowrap">
                        {act.label}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={quickPingNoteDraft}
                    onChange={(e) => setQuickPingNoteDraft(e.target.value)}
                    maxLength={24}
                    placeholder="顺便带句话（可选，如：什么时候下班）"
                    className="flex-1 min-w-0 h-8 rounded-full bg-[#FFF7F9] border border-[#F2DCE2] px-3 text-xs text-[#4A3E3D] placeholder:text-[#C5A7AE] focus:outline-none focus:border-[#E89CAE]"
                  />
                  {quickPingNoteDraft.trim() && (
                    <button
                      type="button"
                      aria-label="清空附言"
                      onClick={() => setQuickPingNoteDraft('')}
                      className="text-[0.6875rem] text-[#B88492] hover:text-[#8E4356] px-1.5 cursor-pointer shrink-0"
                    >
                      清空
                    </button>
                  )}
                </div>
              </div>
            </div>
        </SmoothCollapse>

        {/* Expandable Mood Sticker Tray (Flat Grid WITHOUT Category Capsule Bar) */}
        <SmoothCollapse open={isMoodPickerOpen} durationMs={235}>
          <div className="pt-1.5 pb-0.5 space-y-2">
              {/* Compact Optional Note + Custom Mood Entry Bar */}
              <div className="flex items-center gap-2 bg-[#FFFDF9]/95 p-2 rounded-2xl border border-[#F3DCE2]">
                <input
                  type="text"
                  maxLength={20}
                  tabIndex={isMoodPickerOpen ? 0 : -1}
                  value={moodNoteDraft}
                  onChange={(e) => setMoodNoteDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSaveMoodNoteOnly();
                    }
                  }}
                  placeholder="写一句心情小纸条（选填，最多20字）"
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-[#FFF8FA] border border-[#F3DCE2] text-[0.6875rem] text-[#5E3A43] placeholder:text-[#C59CA6] focus:outline-none focus:border-[#E5738A]"
                />
                {moodNoteDraft.trim() !== myExistingNote.trim() && (
                  <button
                    type="button"
                    tabIndex={isMoodPickerOpen ? 0 : -1}
                    onClick={handleSaveMoodNoteOnly}
                    className="px-2.5 py-1.5 rounded-xl bg-[#FDF2F5] border border-[#E5738A] text-[0.6875rem] font-semibold text-[#8E4356] whitespace-nowrap cursor-pointer hover:bg-[#FCE6EC]"
                  >
                    保存
                  </button>
                )}
                <button
                  type="button"
                  tabIndex={isMoodPickerOpen ? 0 : -1}
                  data-testid="open-custom-mood-btn"
                  onClick={() => setIsCustomMoodOpen(true)}
                  className="px-2.5 py-1.5 rounded-xl bg-[#FFF5F7] border border-[#F0C8D2] text-[0.6875rem] font-semibold text-[#B84A63] whitespace-nowrap cursor-pointer hover:bg-[#FFEBF0] flex items-center gap-0.5 shrink-0"
                >
                  <Plus className="w-3 h-3" />
                  <span>自定义</span>
                </button>
              </div>

              {/* Direct Flat Scrollable 4-Column Mood Grid (Custom -> Recent -> 32 Presets) */}
              <div className="max-h-[236px] overflow-y-auto bg-[#FFFDF9]/95 p-2.5 rounded-2xl border border-[#F3DCE2] creamy-scrollbar">
                <div className="grid grid-cols-4 gap-2">
                  {flatOrderedMoodItems.map((sticker) => {
                    const isSelected = myStickerMeta.id === sticker.id;
                    const isCustomItem = Boolean(
                      'isCustom' in sticker && sticker.isCustom
                    );
                    const tonePalette =
                      MOOD_TONE_PALETTES[sticker.tone || 'pink'] ||
                      MOOD_TONE_PALETTES.pink;

                    return (
                      <div key={sticker.id} className="relative group">
                        <button
                          type="button"
                          tabIndex={isMoodPickerOpen ? 0 : -1}
                          onClick={() => handleSelectMyMood(sticker.id)}
                          data-testid={`mood-sticker-${sticker.id}`}
                          className={`w-full py-2 px-1 rounded-xl text-center transition-[transform,background-color,border-color,color] duration-150 cursor-pointer flex flex-col items-center gap-1 border ${
                            isSelected
                              ? `${tonePalette.selectedBg} ${tonePalette.selectedBorder} text-[#8E4356] font-semibold shadow-2xs scale-[1.02]`
                              : isCustomItem
                              ? `${tonePalette.bg} ${tonePalette.border} text-[#6B4C53] hover:brightness-[0.98]`
                              : 'bg-[#FFFBF9] border-[#F6E6EA] text-[#6B4C53] hover:bg-[#FFF5F7] hover:border-[#F0C8D2]'
                          }`}
                        >
                          <span className="text-base leading-none">
                            {sticker.emoji}
                          </span>
                          <span className="text-[0.6875rem] whitespace-nowrap truncate max-w-full px-0.5">
                            {sticker.label}
                          </span>
                        </button>
                        {isCustomItem && onDeleteCustomMoodPreset && (
                          <button
                            type="button"
                            tabIndex={isMoodPickerOpen ? 0 : -1}
                            aria-label={`删除自定义心情「${sticker.label}」`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteCustomMoodPreset(sticker.id);
                            }}
                            className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#FFFDF9] border border-[#E8C5CF] text-[#9E5266] flex items-center justify-center shadow-2xs hover:bg-[#FFE8EE] cursor-pointer"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
        </SmoothCollapse>
      </section>
        );
      })()}

      {/* 2. Minimalist Breathable Polaroid Section Header + Ratio Switch + View Mode Switch + Develop Trigger */}
      {(() => {
        const isNY = Boolean(festival?.active && festival.theme === 'newyear');
        return (
      <div className="flex items-end justify-between gap-2 px-1 pt-2.5 pb-0.5">
        <div className="space-y-0.5 min-w-0">
          <h2
            className={`typo-headline-sm tracking-wide ${
              isNY ? 'text-[#FFF7EA]' : 'text-[#4A3E3D]'
            }`}
          >
            {festival?.active && festival.theme === 'newyear'
              ? '✦ 星夜胶片墙'
              : festival?.active && festival.theme === 'anniversary'
              ? '🥂 典藏相册'
              : '时光相册'}
          </h2>
          <p
            className={`text-xs tabular-nums truncate ${
              isNY ? 'text-[#C2B9DF]' : 'text-[#9A8987]'
            }`}
          >
            {albumViewMode === 'film'
              ? `胶片横滑 · ${Math.min(filmActiveIdx + 1, Math.max(1, memories.length))}/${memories.length}`
              : `${monthGroups.length > 0 ? `${monthGroups.length}卷 · ` : ''}${memories.length}张 · ${ratioModeMeta.description}`}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {memories.length > 0 && (
            <button
              type="button"
              data-testid="toggle-album-ratio-btn"
              onClick={handleCycleRatioMode}
              aria-label={`切换相纸画幅（当前：${ratioModeMeta.description}）`}
              className={`h-9 px-2.5 rounded-full border text-[0.6875rem] font-medium flex items-center gap-1.5 cursor-pointer active:scale-92 transition-transform duration-150 shadow-2xs shrink-0 whitespace-nowrap ${
                isNY
                  ? 'bg-[#1D2144] border-[#F0CA7E]/40 text-[#FCE0A6]'
                  : 'bg-[#FFFDF8] border-[#F2DCE2] text-[#9E3E51]'
              }`}
            >
              {albumRatioMode === 'short' ? (
                <span
                  aria-hidden="true"
                  className={`w-3.5 h-2.5 rounded-[2px] border-[1.5px] shrink-0 ${
                    isNY ? 'border-[#FCE0A6]/85' : 'border-[#9E3E51]/85'
                  }`}
                />
              ) : albumRatioMode === 'tall' ? (
                <span
                  aria-hidden="true"
                  className={`w-2.5 h-3.5 rounded-[2px] border-[1.5px] shrink-0 ${
                    isNY ? 'border-[#FCE0A6]/85' : 'border-[#9E3E51]/85'
                  }`}
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="relative w-3.5 h-3.5 flex items-center justify-center shrink-0"
                >
                  <span
                    className={`w-2.5 h-2 rounded-[1.5px] border-[1.4px] ${
                      isNY
                        ? 'border-[#FCE0A6]/80 bg-[#1D2144]'
                        : 'border-[#9E3E51]/80 bg-[#FFFDF8]'
                    }`}
                  />
                  <span
                    className={`w-2 h-2.5 rounded-[1.5px] border-[1.4px] -ml-1 mt-0.5 ${
                      isNY
                        ? 'border-[#FF94B2] bg-[#1D2144]'
                        : 'border-[#FF7B93] bg-[#FFFDF8]'
                    }`}
                  />
                </span>
              )}
              <span>{ratioModeMeta.shortLabel}</span>
            </button>
          )}

          {memories.length > 1 && (
            <button
              type="button"
              data-testid="toggle-album-view-btn"
              onClick={() => {
                triggerHaptic(8);
                setAlbumViewMode((m) => (m === 'collage' ? 'film' : 'collage'));
              }}
              aria-label={
                albumViewMode === 'collage'
                  ? '切换为胶片横滑模式'
                  : '切换为按月相册网格'
              }
              className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer active:scale-92 transition-transform duration-150 shadow-2xs ${
                isNY
                  ? 'bg-[#1D2144] border-[#F0CA7E]/40 text-[#FCE0A6]'
                  : 'bg-[#FFFDF8] border-[#F2DCE2] text-[#9E3E51]'
              }`}
            >
              {albumViewMode === 'collage' ? (
                <GalleryHorizontalEnd className="w-4 h-4" />
              ) : (
                <LayoutGrid className="w-4 h-4" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onOpenCreateMemory}
            aria-label="记录新拍立得"
            className="btn-love-primary px-3.5 py-2 min-h-[36px] flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>冲印相纸</span>
          </button>
        </div>
      </div>
        );
      })()}

      {/* 3. Clean Polaroid Gallery (按月轻折无边框网格 / 胶片横滑) */}
      <section aria-label="流式回忆拼贴画廊" className="space-y-5 creamy-polaroid-wall-isolated">
        {memories.length === 0 ? (
          <div
            className={`py-12 px-6 text-center space-y-2 rounded-3xl border ${
              festival?.active && festival.theme === 'newyear'
                ? 'bg-[#1B1F42]/92 border-[#F0CA7E]/32'
                : 'bg-[#FFFDF9] hairline-frame'
            }`}
          >
            <p
              className={`typo-label-md ${
                festival?.active && festival.theme === 'newyear'
                  ? 'text-[#FFF7EA]'
                  : 'text-[#4A3E3D]'
              }`}
            >
              相册手账还没有拍立得
            </p>
            <p
              className={`text-xs ${
                festival?.active && festival.theme === 'newyear'
                  ? 'text-[#BEB6DC]'
                  : 'text-[#8C7B7A]'
              }`}
            >
              点击右上角「冲印相纸」，封存你们的第一张拍立得回忆吧 ♡
            </p>
          </div>
        ) : albumViewMode === 'film' ? (
          /* Mode B: Mobile Touch Scroll-Snap Horizontal Filmstrip Carousel (Instant zero-wait switch) */
          <motion.div
            key="album-mode-film"
            initial={{ opacity: 0.88, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            aria-roledescription="carousel"
            aria-label="时光胶片横滑画廊"
            data-testid="filmstrip-memory-carousel"
            className="space-y-3"
          >
            <div
              ref={filmTrackRef}
              onScroll={handleFilmScroll}
              tabIndex={0}
              role="group"
              aria-label="拍立得横滑胶片"
              className="creamy-filmstrip-track no-scrollbar -mx-5"
            >
              {memories.map((memory, idx) => {
                const shortDate = memory.date
                  .split(' · ')[0]
                  .replace(/^\d{4}\./, '');
                const isSnapped = idx === filmActiveIdx;
                const { likedByMe: isLikedByMe, likeCount } =
                  resolveMemoryLikeState(memory, myRole);

                return (
                  <div
                    key={memory.id}
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`${idx + 1} / ${memories.length}`}
                    className={`creamy-filmstrip-slide ${
                      isSnapped ? 'is-snapped' : ''
                    }`}
                  >
                    <article
                      data-morph-target={`memory:${memory.id}`}
                      data-testid={`polaroid-collage-card-${memory.id}`}
                      {...(onDeleteMemory ? bindLongPress(memory) : {})}
                      onPointerDown={() => {
                        const firstPhoto =
                          resolveMemoryPhotos(memory)[0]?.photoDataUrl ??
                          memory.photoDataUrl;
                        preloadImageDecode(firstPhoto);
                      }}
                      onClick={() => {
                        if (wasLongPressed()) return;
                        triggerHaptic(8);
                        onOpenMemoryDetail(memory.id);
                      }}
                      style={{
                        boxShadow:
                          '0 14px 32px -10px rgba(158, 62, 81, 0.16), 0 3px 8px -2px rgba(74, 62, 61, 0.05)',
                      }}
                      className="creamy-filmstrip-slide-inner creamy-polaroid-card relative rounded-[22px] bg-[#FFFDF9] border border-[#F2E6E0] p-3 pb-6 cursor-pointer select-none"
                    >
                      {renderPolaroidMedia(
                        memory,
                        resolveMemoryAspectClass(memory, albumRatioMode),
                        false,
                        Math.abs(idx - filmActiveIdx) <= 1 ? 'eager' : 'low'
                      )}

                      <div className="pt-4 px-2 space-y-2 text-left">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="text-[0.9375rem] font-semibold text-[#4A3E3D] tracking-[0.02em] truncate">
                            {memory.title}
                          </h3>
                          <span className="text-[0.6875rem] text-[#B87D8B] tabular-nums shrink-0">
                            {shortDate}
                          </span>
                        </div>

                        <p className="text-xs text-[#8C7B7A] leading-[1.7] tracking-[0.015em] line-clamp-2 min-h-[42px]">
                          {memory.caption}
                        </p>

                        <div className="pt-1.5 flex items-center justify-between text-[0.6875rem] text-[#B09896]">
                          <span className="inline-flex items-center gap-1 truncate">
                            <MapPin className="w-3 h-3 text-[#E58A9D] shrink-0" />
                            <span className="truncate">{memory.location}</span>
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums shrink-0 text-[#D46F84]">
                            <Heart
                              className={`w-3 h-3 ${
                                isLikedByMe
                                  ? 'fill-[#FF5E7E] text-[#FF5E7E]'
                                  : 'text-[#D89BA8]'
                              }`}
                            />
                            <span>{likeCount}</span>
                          </span>
                        </div>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>

            {/* Compact Filmstrip Navigation & Progress Indicators */}
            {memories.length > 1 && (
              <div className="flex items-center justify-between gap-3 px-2">
                <button
                  type="button"
                  onClick={() => scrollToFilmSlide(filmActiveIdx - 1)}
                  aria-label="上一张拍立得"
                  className="w-8 h-8 rounded-full bg-[#FFFDF8] border border-[#F2DCE2] text-[#9E3E51] flex items-center justify-center cursor-pointer active:scale-92 transition-transform"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {memories.length <= 12 ? (
                  <div
                    className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1"
                    aria-label="胶片相纸切换"
                  >
                    {memories.map((mem, idx) => {
                      const isCurrent = idx === filmActiveIdx;
                      return (
                        <button
                          key={`dot-${mem.id}`}
                          type="button"
                          onClick={() => scrollToFilmSlide(idx)}
                          aria-label={`查看第 ${idx + 1} 张：${mem.title}`}
                          aria-current={isCurrent ? 'true' : undefined}
                          className={`h-1.5 rounded-full transition-[width,background-color] duration-200 cursor-pointer shrink-0 ${
                            isCurrent
                              ? 'w-5 bg-[#FF7B93]'
                              : 'w-1.5 bg-[#EAD3DA]'
                          }`}
                        />
                      );
                    })}
                  </div>
                ) : (
                  <div
                    className="flex-1 max-w-[160px] h-1.5 rounded-full bg-[#F3E4E9] overflow-hidden"
                    aria-label={`胶片进度 ${filmActiveIdx + 1}/${memories.length}`}
                  >
                    <div
                      className="h-full rounded-full bg-[#FF7B93] transition-[width] duration-180 ease-out"
                      style={{
                        width: `${((filmActiveIdx + 1) / memories.length) * 100}%`,
                      }}
                    />
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => scrollToFilmSlide(filmActiveIdx + 1)}
                  aria-label="下一张拍立得"
                  className="w-8 h-8 rounded-full bg-[#FFFDF8] border border-[#F2DCE2] text-[#9E3E51] flex items-center justify-center cursor-pointer active:scale-92 transition-transform"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            <p className="sr-only" role="status" aria-live="polite">
              {settledSlideStatus}
            </p>
          </motion.div>
        ) : (
          /* Mode A: Borderless Monthly Sections + Breathable Staggered 2-Column Polaroid Scrapbook */
          <motion.div
            key="album-mode-collage"
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            data-testid="fluid-memory-collage"
            className="space-y-6"
          >
            {monthGroups.map((group, groupIdx) => {
              const isOpen = openMonthKeys.has(group.key);
              const previewThumbs = group.items.slice(0, 3);

              const columns: Array<Array<{ memory: MemoryItem; itemIdx: number }>> =
                [[], []];
              group.items.forEach((memory, idx) => {
                columns[idx % 2].push({ memory, itemIdx: idx });
              });

              return (
                <div
                  key={group.key}
                  data-month-group={group.key}
                  className="space-y-0"
                >
                  <button
                    type="button"
                    onClick={() => toggleMonthGroup(group.key)}
                    aria-expanded={isOpen}
                    className={`w-full text-left flex items-center justify-between gap-2 py-2.5 px-1.5 border-b border-dashed select-none cursor-pointer ${
                      festival?.active && festival.theme === 'newyear'
                        ? 'border-[#F0CA7E]/30'
                        : 'border-[#EEDAD4]/85'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-0' : '-rotate-90'
                        } ${
                          festival?.active && festival.theme === 'newyear'
                            ? 'text-[#F8CE78]'
                            : 'text-[#D96B82]'
                        }`}
                      />
                      <span
                        className={`text-[0.8125rem] font-semibold tracking-wide truncate ${
                          festival?.active && festival.theme === 'newyear'
                            ? 'text-[#FFF7EA]'
                            : 'text-[#4A3E3D]'
                        }`}
                      >
                        {group.label}
                      </span>
                      <span
                        className={`text-[0.6875rem] tabular-nums shrink-0 ${
                          festival?.active && festival.theme === 'newyear'
                            ? 'text-[#BEB6DC]'
                            : 'text-[#A2888A]'
                        }`}
                      >
                        {group.items.length}张
                      </span>
                    </div>

                    <AnimatePresence initial={false}>
                      {!isOpen && (
                        <motion.div
                          key={`preview-strip-${group.key}`}
                          initial={{ opacity: 0, scale: 0.9, x: 6 }}
                          animate={{ opacity: 1, scale: 1, x: 0 }}
                          exit={{ opacity: 0, scale: 0.9, x: 6 }}
                          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                          className="flex items-center shrink-0 pr-0.5"
                        >
                          {previewThumbs.map((thumb, tIdx) => {
                            const src = thumb.photoDataUrl
                              ? resolveThumbnailUrl(thumb.photoDataUrl)
                              : '';
                            return (
                              <span
                                key={`mini-${thumb.id}`}
                                style={{ zIndex: 3 - tIdx }}
                                className="w-6 h-6 rounded-md overflow-hidden border border-[#FFFDF8] bg-[#FFF2F5] shadow-2xs -ml-1.5 first:ml-0 flex items-center justify-center"
                              >
                                {src ? (
                                  <img
                                    src={src}
                                    alt=""
                                    loading="lazy"
                                    decoding="async"
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <Heart className="w-2.5 h-2.5 text-[#FF8A9E]" />
                                )}
                              </span>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </button>

                  <SmoothCollapse open={isOpen} unmountOnExit durationMs={255}>
                    <div className="pt-4 pb-2 px-0.5 grid grid-cols-2 gap-x-4 gap-y-5 items-start">
                      {columns.map((colItems, colIdx) => (
                        <div
                          key={`${group.key}-col-${colIdx}`}
                          className={`flex flex-col gap-5 ${
                            colIdx === 1 && colItems.length > 0 ? 'pt-6' : ''
                          }`}
                        >
                          {colItems.map(({ memory, itemIdx }) => {
                            const aspectClass = resolveMemoryAspectClass(
                              memory,
                              albumRatioMode
                            );
                            const scatter = resolvePolaroidScatterStyle(
                              memory.id,
                              itemIdx
                            );
                            const cardPhotoCount =
                              resolveMemoryPhotos(memory).length;
                            const shortDate = memory.date
                              .split(' · ')[0]
                              .replace(/^\d{4}\./, '');

                            return (
                              <div
                                key={memory.id}
                                className="p-1.5 -m-1.5"
                              >
                                <article
                                  data-morph-target={`memory:${memory.id}`}
                                  data-testid={`polaroid-collage-card-${memory.id}`}
                                  {...(onDeleteMemory
                                    ? bindLongPress(memory)
                                    : {})}
                                  onPointerDown={(e) => {
                                    const firstPhoto =
                                      resolveMemoryPhotos(memory)[0]
                                        ?.photoDataUrl ?? memory.photoDataUrl;
                                    preloadImageDecode(firstPhoto);
                                    if (cardPhotoCount > 1 && e.button === 0) {
                                      cardSwipeRef.current = {
                                        memoryId: memory.id,
                                        startX: e.clientX,
                                        startY: e.clientY,
                                        pointerId: e.pointerId,
                                      };
                                    }
                                  }}
                                  onPointerUp={(e) => {
                                    const swipe = cardSwipeRef.current;
                                    cardSwipeRef.current = null;
                                    if (
                                      swipe &&
                                      swipe.memoryId === memory.id &&
                                      swipe.pointerId === e.pointerId &&
                                      cardPhotoCount > 1
                                    ) {
                                      const dx = e.clientX - swipe.startX;
                                      const dy = e.clientY - swipe.startY;
                                      if (
                                        Math.abs(dx) > 24 &&
                                        Math.abs(dx) > Math.abs(dy) * 1.15
                                      ) {
                                        recentCardSwipeAtRef.current =
                                          Date.now();
                                        stepCardSlide(
                                          memory.id,
                                          cardPhotoCount,
                                          dx < 0 ? 1 : -1
                                        );
                                      }
                                    }
                                  }}
                                  onPointerCancel={() => {
                                    cardSwipeRef.current = null;
                                  }}
                                  onClick={() => {
                                    if (
                                      wasLongPressed() ||
                                      Date.now() - recentCardSwipeAtRef.current <
                                        360
                                    ) {
                                      return;
                                    }
                                    triggerHaptic(8);
                                    onOpenMemoryDetail(memory.id);
                                  }}
                                  style={
                                    {
                                      '--polaroid-tilt': `${scatter.rotateDeg}deg`,
                                      boxShadow:
                                        '0 8px 20px -10px rgba(158, 62, 81, 0.14), 0 2px 5px rgba(74, 62, 61, 0.045)',
                                    } as React.CSSProperties
                                  }
                                  className={`creamy-polaroid-card relative rounded-[20px] bg-[#FFFDF9] border border-[#F2E6E0] cursor-pointer select-none ${
                                    cardPhotoCount > 1 ? 'touch-pan-y ' : ''
                                  }${
                                    config.settings.handwrittenPolaroidFont
                                      ? 'p-2.5 pb-5'
                                      : 'p-2.5 pb-4'
                                  }`}
                                >
                                  {scatter.tapePosition !== 'none' && (
                                    <span
                                      aria-hidden="true"
                                      style={{
                                        backgroundColor: festival?.active
                                          ? festival.tapeColors[itemIdx % 3]
                                          : scatter.tapeBg,
                                      }}
                                      className={`pointer-events-none absolute top-1 z-30 h-2.5 w-10 rounded-[2px] border border-white/45 shadow-2xs ${
                                        scatter.tapePosition === 'left'
                                          ? 'left-4 -rotate-6'
                                          : scatter.tapePosition === 'right'
                                          ? 'right-4 rotate-6'
                                          : 'left-1/2 -translate-x-1/2 -rotate-1'
                                      }`}
                                    />
                                  )}

                                  {/* Collector's Decorative Photo Corner Mounts on Festival Days */}
                                  {festival?.active && (
                                    <>
                                      <span
                                        aria-hidden="true"
                                        style={{
                                          borderColor:
                                            festival.theme === 'newyear' ||
                                            festival.theme === 'anniversary'
                                              ? '#DFB460'
                                              : festival.theme === 'birthday'
                                              ? '#F59F62'
                                              : '#F29BB5',
                                        }}
                                        className="pointer-events-none absolute top-1.5 left-1.5 z-20 w-3 h-3 border-t-2 border-l-2 rounded-tl-[6px] opacity-80"
                                      />
                                      <span
                                        aria-hidden="true"
                                        style={{
                                          borderColor:
                                            festival.theme === 'newyear' ||
                                            festival.theme === 'anniversary'
                                              ? '#DFB460'
                                              : festival.theme === 'birthday'
                                              ? '#F59F62'
                                              : '#F29BB5',
                                        }}
                                        className="pointer-events-none absolute bottom-1.5 right-1.5 z-20 w-3 h-3 border-b-2 border-r-2 rounded-br-[6px] opacity-80"
                                      />
                                    </>
                                  )}

                                  {renderPolaroidMedia(
                                    memory,
                                    aspectClass,
                                    true,
                                    groupIdx === 0 && itemIdx < 2 ? 'eager' : 'lazy'
                                  )}

                                  <div
                                    className={`${
                                      config.settings.handwrittenPolaroidFont
                                        ? 'pt-3.5 px-2'
                                        : 'pt-3 px-1.5'
                                    } text-left`}
                                  >
                                    <h3 className="text-[0.84375rem] font-medium text-[#4A3E3D] tracking-[0.02em] leading-snug truncate">
                                      {memory.title}
                                    </h3>

                                    {memory.caption?.trim() ? (
                                      <p className="mt-2 text-[0.6875rem] text-[#8D7B79] leading-[1.65] tracking-[0.015em] line-clamp-2">
                                        {memory.caption}
                                      </p>
                                    ) : null}

                                    <p className="mt-2.5 text-[0.625rem] text-[#C4A8A4] tracking-widest tabular-nums">
                                      {shortDate}
                                    </p>
                                  </div>
                                </article>
                              </div>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </SmoothCollapse>
                </div>
              );
            })}
          </motion.div>
        )}
      </section>

      <ConfirmDeleteModal
        open={Boolean(pendingDeleteMemory)}
        title="移出这张拍立得回忆？"
        itemName={pendingDeleteMemory?.title}
        onCancel={() => setPendingDeleteMemory(null)}
        onConfirm={() => {
          if (pendingDeleteMemory && onDeleteMemory) {
            onDeleteMemory(pendingDeleteMemory.id);
          }
          setPendingDeleteMemory(null);
        }}
      />

      {(hasOpenedCustomMood || isCustomMoodOpen) && (
        <Suspense fallback={null}>
          <CustomMoodModal
            isOpen={isCustomMoodOpen}
            onClose={() => setIsCustomMoodOpen(false)}
            onSave={(draft) => {
              onCreateCustomMoodPreset?.(draft);
              setIsMoodPickerOpen(false);
            }}
          />
        </Suspense>
      )}

      {onUpdateHeroCover && (hasOpenedHeroCover || isHeroCoverOpen) && (
        <Suspense fallback={null}>
          <HeroCoverPickerModal
            isOpen={isHeroCoverOpen}
            config={config}
            memories={memories}
            onClose={() => setIsHeroCoverOpen(false)}
            onSaveCover={onUpdateHeroCover}
          />
        </Suspense>
      )}
    </div>
  );
});
