/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, {
  Suspense,
  lazy,
  startTransition,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { gsap } from 'gsap';
import { Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BlindBoxItem,
  CandyFlavor,
  CartItem,
  ChatMessageItem,
  CoupleCloudSnapshot,
  CoupleSpaceConfig,
  CustomAnniversaryItem,
  CustomCouponDraft,
  CustomMoodPreset,
  KitchenOrder,
  MemoryItem,
  MenuCategory,
  MenuIllustration,
  MenuItem,
  MoodStickerId,
  MoodToneTheme,
  NavTabId,
  PartnerRole,
  PetAccessory,
  PetActionType,
  PetBodyZone,
  PetDestinationId,
  PetGrowthStage,
  PetNestThemeId,
  PetSpeciesId,
  PetState,
  PetTreatId,
  PlanItem,
  SecondaryPageRoute,
  SweetCandyNote,
  WaxSealStyle,
  LetterPaperTheme,
} from './types/creamy';
import {
  INITIAL_COUPLE_CONFIG,
  INITIAL_MEMORIES,
  INITIAL_MENU,
  INITIAL_ORDERS,
  INITIAL_PET_STATE,
  INITIAL_PLANS,
} from './data/creamySeed';
import {
  addSweetCandyNote,
  adoptSanitizedMediaIntoSnapshot,
  answerCoupleQA,
  appendDeletedId,
  calculateCartTotals,
  calculateDaysTogether,
  getTodayDateString,
  MOOD_STICKERS_CATALOG,
  claimPetDailyTask,
  completePetTravel,
  createCustomMenuItem,
  deleteMenuItem,
  feedPetWithTreat,
  flattenOrderedMemories,
  interactWithPet,
  isOrderAwaitingMyFulfillment,
  isOrderClosedForHistory,
  mergeCoupleSnapshots,
  rescueNonDeletedMemories,
  resolveMoodStickerMeta,
  selectPetSpecies,
  shakeSweetCandyJar,
  startPetTravel,
  switchPetGrowthStage,
  switchPetNestTheme,
  syncPartnerNamesInData,
  toggleMemoryLikeForRole,
  togglePlanItem,
  touchPetBodyZone,
  unlockSweetCandyNote,
  updateMenuItem,
  updatePartnerMoodSticker,
  validatePetInteraction,
} from './utils/creamyLogic';
import { HomeView } from './components/HomeView';
import { ChatView } from './components/ChatView';
import { OrderView } from './components/OrderView';
import { PetView } from './components/PetView';
import { MoreView } from './components/MoreView';
import { LiquidGlassNav } from './components/LiquidGlassNav';
import { CreamyBreathingLoader } from './components/CreamyBreathingLoader';
import { SecondarySheetLayer } from './components/SecondarySheetLayer';
import { FestivalOverlay } from './components/FestivalOverlay';
import { FestivalStageBackdrop } from './components/FestivalStageBackdrop';
import {
  FESTIVAL_OVERRIDE_STORAGE_KEY,
  resolveActiveFestivalState,
} from './utils/festivalTheme';
import { scheduleSecondaryChunksWarmup } from './utils/viewPreloader';
import {
  playCandyChimeSound,
  playPageTurnSound,
  playStampPressSound,
  setSoundAndHapticsEnabled,
} from './utils/creamySoundAndPhoto';
import { CoupleUnlockGate } from './components/CoupleUnlockGate';
import {
  getSecondaryShellKey,
  resolveTabDirection,
} from './utils/motionTokens';
import { MemoryDetailSecondaryView } from './components/secondary/MemoryDetailSecondaryView';
import { MenuDetailSecondaryView } from './components/secondary/MenuDetailSecondaryView';

function useStableCallback<Args extends unknown[], R>(
  fn: (...args: Args) => R
): (...args: Args) => R {
  const ref = useRef(fn);
  ref.current = fn;
  return useCallback((...args: Args) => ref.current(...args), []);
}

const loadPlanView = () =>
  import('./components/PlanView').then((m) => ({ default: m.PlanView }));
const PlanView = lazy(loadPlanView);
const CalendarSecondaryView = lazy(() =>
  import('./components/CalendarSecondaryView').then((m) => ({
    default: m.CalendarSecondaryView,
  }))
);
const CouponStudioSecondaryView = lazy(() =>
  import('./components/CouponStudioSecondaryView').then((m) => ({
    default: m.CouponStudioSecondaryView,
  }))
);
const BlindBoxSecondaryView = lazy(() =>
  import('./components/secondary/BlindBoxSecondaryView').then((m) => ({
    default: m.BlindBoxSecondaryView,
  }))
);
const CoupleQASecondaryView = lazy(() =>
  import('./components/secondary/CoupleQASecondaryView').then((m) => ({
    default: m.CoupleQASecondaryView,
  }))
);
const KitchenOrdersSecondaryView = lazy(() =>
  import('./components/secondary/KitchenOrdersSecondaryView').then((m) => ({
    default: m.KitchenOrdersSecondaryView,
  }))
);
const LoveLettersSecondaryView = lazy(() =>
  import('./components/secondary/LoveLettersSecondaryView').then((m) => ({
    default: m.LoveLettersSecondaryView,
  }))
);
const MemoryCreateSecondaryView = lazy(() =>
  import('./components/secondary/MemoryCreateSecondaryView').then((m) => ({
    default: m.MemoryCreateSecondaryView,
  }))
);
const PetDiarySecondaryView = lazy(() =>
  import('./components/secondary/PetDiarySecondaryView').then((m) => ({
    default: m.PetDiarySecondaryView,
  }))
);
const PlanCreateSecondaryView = lazy(() =>
  import('./components/secondary/PlanCreateSecondaryView').then((m) => ({
    default: m.PlanCreateSecondaryView,
  }))
);
const PlanDetailSecondaryView = lazy(() =>
  import('./components/secondary/PlanDetailSecondaryView').then((m) => ({
    default: m.PlanDetailSecondaryView,
  }))
);
const SavingsJarSecondaryView = lazy(() =>
  import('./components/secondary/SavingsJarSecondaryView').then((m) => ({
    default: m.SavingsJarSecondaryView,
  }))
);
const MemoryStarMapSecondaryView = lazy(() =>
  import('./components/secondary/MemoryStarMapSecondaryView').then((m) => ({
    default: m.MemoryStarMapSecondaryView,
  }))
);
import {
  startKeepAlive,
  stopKeepAlive,
  initNativeChrome,
  registerBackButton,
  syncNativeWidget,
} from './utils/nativeBridge';
import {
  AppVersionInfo,
  CURRENT_APP_BUILD,
  CURRENT_APP_VERSION,
  DEFAULT_RELEASE_NOTES,
  fetchAppVersionInfo,
  recordVersionCheckTimestamp,
  shouldCheckVersionSilently,
} from './utils/versionCheck';

const VersionUpdateModal = lazy(() =>
  import('./components/VersionUpdateModal').then((m) => ({
    default: m.VersionUpdateModal,
  }))
);
const AvatarPickerModal = lazy(() =>
  import('./components/AvatarPickerModal').then((m) => ({
    default: m.AvatarPickerModal,
  }))
);
import {
  initAppNotifications,
  isCapacitorEnv,
  requestNotificationPermissionOnGesture,
  sendAppNotification,
} from './utils/creamyNotifications';
import {
  changePasscodeApi,
  fetchAuthStatus,
  clearLocalCachedChatMessages,
  fetchChatMessages,
  fetchCloudState,
  fetchCloudStateMeta,
  getAuthToken,
  getServerBaseUrl,
  getLocalCachedChatMessages,
  getLocalCachedState,
  getLocalCachedStateRev,
  getOfflineCachedChat,
  getOfflineCachedState,
  hasOfflineOutboxPending,
  isLocalSnapshotDirty,
  logoutSpaceApi,
  persistDirtyLocalSnapshot,
  saveCloudState,
  flushOfflineOutbox,
  sendChatMessage,
  SendChatMessageOptions,
  setLocalCachedChatMessages,
  setLocalCachedState,
  setLocalCachedStateRev,
  subscribeCloudEvents,
  switchRoleApi,
  unlockSpaceApi,
} from './utils/cloudSync';



export default function App() {
  const bootCachedSnapRef = useRef<CoupleCloudSnapshot | null | undefined>(
    undefined
  );
  if (bootCachedSnapRef.current === undefined) {
    bootCachedSnapRef.current = getLocalCachedState();
  }
  const bootSnap = bootCachedSnapRef.current;

  const [activeTab, setActiveTab] = useState<NavTabId>('home');
  const [tabDirection, setTabDirection] = useState<
    'forward' | 'backward' | 'none'
  >('none');
  const [visitedTabs, setVisitedTabs] = useState<Set<NavTabId>>(
    () => new Set(['home'])
  );
  useEffect(() => {
    setVisitedTabs((prev) => {
      if (prev.has(activeTab)) return prev;
      const next = new Set(prev);
      next.add(activeTab);
      return next;
    });
  }, [activeTab]);
  const [secondaryPage, setSecondaryPage] =
    useState<SecondaryPageRoute | null>(null);
  const [isLoadingView, setIsLoadingView] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('loading') === '1';
    }
    return false;
  });
  const [config, setConfig] = useState<CoupleSpaceConfig>(
    () => bootSnap?.config || INITIAL_COUPLE_CONFIG
  );
  const [memories, setMemories] = useState<MemoryItem[]>(
    () =>
      Array.isArray(bootSnap?.memories) ? bootSnap.memories : INITIAL_MEMORIES
  );
  const [plans, setPlans] = useState<PlanItem[]>(
    () => (Array.isArray(bootSnap?.plans) ? bootSnap.plans : INITIAL_PLANS)
  );
  const [menu, setMenu] = useState<MenuItem[]>(
    () => (Array.isArray(bootSnap?.menu) ? bootSnap.menu : INITIAL_MENU)
  );
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<KitchenOrder[]>(
    () => (Array.isArray(bootSnap?.orders) ? bootSnap.orders : INITIAL_ORDERS)
  );
  const [pet, setPet] = useState<PetState>(
    () => bootSnap?.pet || INITIAL_PET_STATE
  );
  const [evolutionEvent, setEvolutionEvent] = useState<{
    fromStage: PetGrowthStage;
    toStage: PetGrowthStage;
    newLevel: number;
    id: number;
  } | null>(null);
  const [toastMessage, setToastMessage] = useState<string>('');
  const [chatMessages, setChatMessages] = useState<ChatMessageItem[]>(() =>
    getLocalCachedChatMessages()
  );
  const [chatAiConfigured, setChatAiConfigured] = useState<boolean>(false);
  const [chatAiOnline, setChatAiOnline] = useState<boolean>(true);
  const [chatAiTyping, setChatAiTyping] = useState<boolean>(false);
  const [chatAiMode, setChatAiMode] = useState<'typing' | 'speaking'>('typing');

  // 气泡安全看门狗：防止网络延迟或异常导致小鱼输入中气泡残留
  useEffect(() => {
    if (!chatAiTyping) return;
    const timer = window.setTimeout(() => {
      setChatAiTyping(false);
    }, 25000);
    return () => window.clearTimeout(timer);
  }, [chatAiTyping]);
  const [unreadChatCount, setUnreadChatCount] = useState<number>(0);
  const [avatarModalRole, setAvatarModalRole] = useState<PartnerRole | null>(
    null
  );
  const [hasOpenedAvatarModal, setHasOpenedAvatarModal] = useState(false);
  useEffect(() => {
    if (avatarModalRole) setHasOpenedAvatarModal(true);
  }, [avatarModalRole]);
  const [versionModalData, setVersionModalData] =
    useState<AppVersionInfo | null>(null);
  const [hasOpenedVersionModal, setHasOpenedVersionModal] = useState(false);
  useEffect(() => {
    if (versionModalData) setHasOpenedVersionModal(true);
  }, [versionModalData]);

  const checkVersionSilently = useCallback(async () => {
    let info: AppVersionInfo | null = null;
    try {
      info = await fetchAppVersionInfo(getServerBaseUrl());
    } catch {
      // 离线或弱网异常
    }

    // 1. 若云端有更高版本
    if (info && info.hasUpdate) {
      if (info.force) {
        setVersionModalData(info);
        return;
      }
      const skipKey = `creamy_skip_update_${info.versionCode}`;
      if (!window.localStorage.getItem(skipKey)) {
        setVersionModalData(info);
      }
      return;
    }

    // 2. 无新版本时：检查当前版本是否首次进入首页（更新日志欢迎弹窗）
    const welcomedKey = `creamy_welcomed_v_${CURRENT_APP_VERSION}`;
    if (!window.localStorage.getItem(welcomedKey)) {
      setVersionModalData({
        versionCode: CURRENT_APP_BUILD,
        versionName: CURRENT_APP_VERSION,
        apk: '',
        notes: info?.notes || DEFAULT_RELEASE_NOTES,
        force: false,
        currentVersionName: CURRENT_APP_VERSION,
        currentVersionCode: CURRENT_APP_BUILD,
        hasUpdate: false,
        downloadUrl: '',
        checkedAt: Date.now(),
        isWelcomeMode: true,
      });
    }
  }, []);
  const [isLoadingChat, setIsLoadingChat] = useState<boolean>(false);
  const [starMapRefreshTick, setStarMapRefreshTick] = useState<number>(0);
  const [returnToPlanOverview, setReturnToPlanOverview] = useState<boolean>(false);
  const activeTabRef = useRef<NavTabId>(activeTab);
  activeTabRef.current = activeTab;
  const [rewardedPlanIds, setRewardedPlanIds] = useState<string[]>(() =>
    Array.isArray(bootSnap?.rewardedPlanIds)
      ? bootSnap.rewardedPlanIds
      : INITIAL_PLANS.filter((p) => p.completed).map((p) => p.id)
  );
  const [fallingCandyParticle, setFallingCandyParticle] = useState<{
    id: number;
    author: string;
    flavor: CandyFlavor;
    content: string;
  } | null>(null);
  const [myRole, setMyRole] = useState<PartnerRole>(() => {
    if (typeof window !== 'undefined') {
      const bound =
        window.localStorage.getItem('creamy_bound_device_role') ||
        window.localStorage.getItem('creamy_my_role');
      if (bound === 'A' || bound === 'B') return bound;
    }
    return 'B';
  });
  const [cloudMode, setCloudMode] = useState<
    'checking' | 'disabled' | 'locked' | 'ready'
  >('checking');
  const [onlineRoles, setOnlineRoles] = useState<PartnerRole[]>([]);
  const updateOnlineRoles = useCallback((next?: PartnerRole[]) => {
    if (!Array.isArray(next)) return;
    const normalized = Array.from(new Set(next)).sort() as PartnerRole[];
    setOnlineRoles((prev) => {
      if (
        prev.length === normalized.length &&
        prev.every((role, idx) => role === normalized[idx])
      ) {
        return prev;
      }
      return normalized;
    });
  }, []);

  // Staggered background idle pre-mounting of the 4 hidden primary tabs (eliminates first-switch lag & loader flash)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let cancelled = false;
    const backgroundTabs: NavTabId[] = ['chat', 'order', 'pet', 'more'];
    const timers: number[] = [];
    const scheduleIdle = (cb: () => void, delayMs: number) => {
      const t = window.setTimeout(() => {
        if (cancelled) return;
        const w = window as unknown as {
          requestIdleCallback?: (
            fn: () => void,
            opts?: { timeout: number }
          ) => number;
        };
        if (typeof w.requestIdleCallback === 'function') {
          w.requestIdleCallback(cb, { timeout: 600 });
        } else {
          cb();
        }
      }, delayMs);
      timers.push(t);
    };

    backgroundTabs.forEach((tabId, i) => {
      scheduleIdle(() => {
        if (cancelled) return;
        startTransition(() => {
          setVisitedTabs((prev) => {
            if (prev.has(tabId)) return prev;
            const next = new Set(prev);
            next.add(tabId);
            return next;
          });
        });
        if (i === backgroundTabs.length - 1) {
          scheduleSecondaryChunksWarmup();
        }
      }, 140 + i * 110);
    });

    return () => {
      cancelled = true;
      for (const t of timers) {
        window.clearTimeout(t);
      }
    };
  }, []);
  const loadingTimerRef = useRef<number | null>(null);
  const clientIdRef = useRef<string>(
    `cli-${Math.random().toString(36).slice(2, 10)}`
  );
  const cloudRevRef = useRef<number>(0);
  const lastSyncedJsonRef = useRef<string>('');
  const pendingSummaryRef = useRef<string>('');
  const pendingNoticeRef = useRef<{ title: string; body: string } | null>(null);
  const instantSyncInFlightRef = useRef<number>(0);
  const lastNotifiedRevRef = useRef<number>(0);
  const latestSnapshotRef = useRef<CoupleCloudSnapshot>({
    config,
    memories,
    plans,
    menu,
    orders,
    pet,
    rewardedPlanIds,
  });
  latestSnapshotRef.current = {
    config,
    memories,
    plans,
    menu,
    orders,
    pet,
    rewardedPlanIds,
  };

  const readLastNotifiedRev = (r: PartnerRole): number => {
    try {
      const raw = window.localStorage.getItem(`creamy_last_notified_rev_${r}`);
      const n = Number(raw);
      return Number.isFinite(n) && n > 0 ? n : 0;
    } catch {
      return 0;
    }
  };

  const writeLastNotifiedRev = (r: PartnerRole, rev: number) => {
    if (rev <= lastNotifiedRevRef.current) return;
    lastNotifiedRevRef.current = rev;
    try {
      window.localStorage.setItem(`creamy_last_notified_rev_${r}`, String(rev));
    } catch {
      // ignore
    }
  };

  const dispatchIncomingPartnerNotice = (opts: {
    noticeRev: number;
    senderRole?: string | null;
    title?: string | null;
    body?: string | null;
    summary?: string | null;
    configForName?: CoupleSpaceConfig;
    activeRole?: PartnerRole;
  }) => {
    const roleCtx = opts.activeRole || myRole;
    const revNum = Number(opts.noticeRev || 0);
    if (!revNum || revNum <= lastNotifiedRevRef.current) return;
    if (opts.senderRole && opts.senderRole === roleCtx) {
      writeLastNotifiedRev(roleCtx, revNum);
      return;
    }

    const hasExplicit = Boolean(opts.title && opts.body);
    const refConfig = opts.configForName || config;
    const fallbackName =
      opts.senderRole === 'A' ? refConfig.partnerAName : refConfig.partnerBName;
    const finalTitle = hasExplicit ? String(opts.title) : fallbackName;
    const finalBody = hasExplicit
      ? String(opts.body)
      : String(opts.summary || '');
    if (!finalTitle || !finalBody) return;

    writeLastNotifiedRev(roleCtx, revNum);
    playCandyChimeSound();
    setToastMessage(`${finalTitle}：${finalBody}`);

    const isHidden = typeof document !== 'undefined' && document.hidden;
    const isUnfocused =
      typeof document !== 'undefined' &&
      typeof document.hasFocus === 'function' &&
      !document.hasFocus();
    const isOrderNotice =
      finalTitle.includes('心意券') || finalBody.includes('心意券');
    const isDifferentTab = isOrderNotice
      ? activeTabRef.current !== 'order'
      : activeTabRef.current !== 'home';

    if (isHidden || isUnfocused || isDifferentTab || isCapacitorEnv()) {
      void sendAppNotification({
        title: finalTitle,
        body: finalBody,
        tag: `creamy-sync-${revNum}`,
      });
    }
  };

  const queuePartnerNotice = (title: string, body: string, summary?: string) => {
    pendingNoticeRef.current = { title, body };
    if (summary) pendingSummaryRef.current = summary;
  };

  const adoptConfirmedServerSnapshot = (
    confirmedState: CoupleCloudSnapshot,
    confirmedRev: number
  ) => {
    cloudRevRef.current = confirmedRev;
    const confirmedJson = JSON.stringify(confirmedState);
    lastSyncedJsonRef.current = confirmedJson;

    const liveSnap = latestSnapshotRef.current;
    const adopted = adoptSanitizedMediaIntoSnapshot(liveSnap, confirmedState);
    if (adopted !== liveSnap) {
      if (adopted.memories !== liveSnap.memories) {
        setMemories(adopted.memories);
      }
      if (adopted.menu !== liveSnap.menu) {
        setMenu(adopted.menu);
      }
      if (adopted.config !== liveSnap.config) {
        setConfig(adopted.config);
      }
      latestSnapshotRef.current = adopted;
    }

    const adoptedJson = JSON.stringify(adopted);
    if (adoptedJson === confirmedJson) {
      setLocalCachedState(confirmedState, confirmedRev);
    } else {
      // Newer local mutations happened while the upload was in flight:
      // persist optimistic state and let flushAutoSave push the delta cleanly.
      persistDirtyLocalSnapshot(adopted);
    }
  };

  const reconcileIncomingRemoteSnapshot = (
    remoteState: CoupleCloudSnapshot,
    remoteRev: number,
    options?: {
      localCandidate?: CoupleCloudSnapshot | null;
      forceDirtyMerge?: boolean;
    }
  ) => {
    const remoteJson = JSON.stringify(remoteState);
    const baseLocal = options?.localCandidate ?? latestSnapshotRef.current;
    const isDirty =
      Boolean(options?.forceDirtyMerge) ||
      instantSyncInFlightRef.current > 0 ||
      (lastSyncedJsonRef.current !== '' &&
        JSON.stringify(baseLocal) !== lastSyncedJsonRef.current);

    if (isDirty && baseLocal) {
      const merged = mergeCoupleSnapshots(baseLocal, remoteState);
      const mergedJson = JSON.stringify(merged);
      cloudRevRef.current = remoteRev;
      lastSyncedJsonRef.current = remoteJson;
      if (mergedJson === remoteJson) {
        applyCloudSnapshot(remoteState, remoteRev, remoteJson);
      } else {
        applyCloudSnapshot(merged, undefined, mergedJson, {
          skipPersist: true,
        });
        persistDirtyLocalSnapshot(merged);
      }
      return;
    }

    // Even when idle, never let an incoming snapshot silently drop a non-deleted local Polaroid
    if (baseLocal && Array.isArray(baseLocal.memories) && baseLocal.memories.length > 0) {
      const combinedDeletedIds = [
        ...(remoteState.config?.deletedIds || []),
        ...(baseLocal.config?.deletedIds || []),
      ];
      const { memories: rescuedMemories, rescuedIds } = rescueNonDeletedMemories(
        baseLocal.memories,
        remoteState.memories,
        combinedDeletedIds
      );
      if (rescuedIds.length > 0) {
        const healed: CoupleCloudSnapshot = {
          ...remoteState,
          memories: rescuedMemories,
        };
        cloudRevRef.current = remoteRev;
        lastSyncedJsonRef.current = remoteJson;
        applyCloudSnapshot(healed, undefined, undefined, { skipPersist: true });
        persistDirtyLocalSnapshot(healed);
        return;
      }
    }

    cloudRevRef.current = remoteRev;
    lastSyncedJsonRef.current = remoteJson;
    applyCloudSnapshot(remoteState, remoteRev, remoteJson);
  };

  const queuedInstantSyncRef = useRef<{
    snap: CoupleCloudSnapshot;
    noticeTitle: string;
    noticeBody: string;
    summary: string;
  } | null>(null);
  const instantSyncTimerRef = useRef<number | null>(null);

  const flushQueuedInstantSync = async () => {
    if (instantSyncInFlightRef.current > 0) return;
    const job = queuedInstantSyncRef.current;
    if (!job) return;
    queuedInstantSyncRef.current = null;

    const { snap, noticeTitle, noticeBody, summary } = job;
    persistDirtyLocalSnapshot(snap);
    if (cloudMode !== 'ready') return;

    pendingNoticeRef.current = null;
    pendingSummaryRef.current = '';
    lastSyncedJsonRef.current = JSON.stringify(snap);
    instantSyncInFlightRef.current += 1;
    try {
      const res = await saveCloudState(
        snap,
        clientIdRef.current,
        myRole,
        summary,
        noticeTitle,
        noticeBody,
        cloudRevRef.current
      );
      if (res.conflict && res.serverState) {
        const liveBase = latestSnapshotRef.current;
        const merged = mergeCoupleSnapshots(liveBase, res.serverState);
        const nextRev = res.rev || cloudRevRef.current;
        cloudRevRef.current = nextRev;
        lastSyncedJsonRef.current = JSON.stringify(res.serverState);
        applyCloudSnapshot(merged, undefined, undefined, { skipPersist: true });
        persistDirtyLocalSnapshot(merged);
        const retryRes = await saveCloudState(
          merged,
          clientIdRef.current,
          myRole,
          summary,
          noticeTitle,
          noticeBody,
          nextRev
        );
        if (retryRes.ok && retryRes.state) {
          const finalRev = retryRes.rev || nextRev + 1;
          adoptConfirmedServerSnapshot(retryRes.state, finalRev);
        } else {
          showToast('伴侣刚刚也更新了手账，已为你自动合并双方内容 ♡');
        }
      } else if (res.ok && res.state) {
        const finalRev = res.rev || cloudRevRef.current + 1;
        adoptConfirmedServerSnapshot(res.state, finalRev);
      } else if (res.offlineQueued) {
        lastSyncedJsonRef.current = '';
      }
    } finally {
      instantSyncInFlightRef.current = Math.max(
        0,
        instantSyncInFlightRef.current - 1
      );
      // If newer rapid clicks arrived while this upload was in flight, flush the latest coalesced state cleanly
      if (queuedInstantSyncRef.current && instantSyncInFlightRef.current === 0) {
        if (instantSyncTimerRef.current !== null) {
          window.clearTimeout(instantSyncTimerRef.current);
        }
        instantSyncTimerRef.current = window.setTimeout(() => {
          instantSyncTimerRef.current = null;
          void flushQueuedInstantSync();
        }, 40);
      }
    }
  };

  /**
   * Non-blocking, single-flight coalescing cloud sync:
   * Defers JSON.stringify + IDB + network off Frame 0 so rapid continuous clicks
   * run at locked 120fps with zero concurrent 409 conflict cascades.
   */
  const triggerInstantSync = (
    snap: CoupleCloudSnapshot,
    noticeTitle: string,
    noticeBody: string,
    summary: string
  ): Promise<void> => {
    latestSnapshotRef.current = snap;
    queuedInstantSyncRef.current = { snap, noticeTitle, noticeBody, summary };
    if (instantSyncTimerRef.current !== null) {
      window.clearTimeout(instantSyncTimerRef.current);
    }
    instantSyncTimerRef.current = window.setTimeout(() => {
      instantSyncTimerRef.current = null;
      void flushQueuedInstantSync();
    }, 45);
    return Promise.resolve();
  };

  const applyCloudSnapshot = (
    snap: CoupleCloudSnapshot,
    rev?: number,
    serializedHint?: string,
    options?: { skipPersist?: boolean }
  ) => {
    if (snap.config) {
      const targetA = snap.config.partnerAName || '阿泽';
      const targetB = snap.config.partnerBName || '小糯';
      // Skip expensive full-snapshot JSON.stringify during local cache hydration
      let needsLegacyNameSync = false;
      if (!options?.skipPersist && (targetA !== '阿泽' || targetB !== '小糯')) {
        const rawStr = serializedHint ?? JSON.stringify(snap);
        needsLegacyNameSync =
          (targetA !== '阿泽' && rawStr.includes('阿泽')) ||
          (targetB !== '小糯' && rawStr.includes('小糯'));
      }
      if (needsLegacyNameSync) {
        const synced = syncPartnerNamesInData(
          {
            config: snap.config,
            plans: snap.plans || [],
            menu: snap.menu || [],
            memories: snap.memories || [],
          },
          '阿泽',
          '小糯',
          targetA,
          targetB
        );
        setConfig(synced.config);
        if (Array.isArray(synced.plans)) setPlans(synced.plans);
        if (Array.isArray(synced.menu)) setMenu(synced.menu);
        if (Array.isArray(synced.memories)) setMemories(synced.memories);
      } else {
        setConfig(snap.config);
        if (Array.isArray(snap.plans)) setPlans(snap.plans);
        if (Array.isArray(snap.menu)) setMenu(snap.menu);
        if (Array.isArray(snap.memories)) setMemories(snap.memories);
      }
    } else {
      if (Array.isArray(snap.plans)) setPlans(snap.plans);
      if (Array.isArray(snap.menu)) setMenu(snap.menu);
      if (Array.isArray(snap.memories)) setMemories(snap.memories);
    }
    if (Array.isArray(snap.orders)) setOrders(snap.orders);
    if (snap.pet) setPet(snap.pet);
    if (Array.isArray(snap.rewardedPlanIds)) {
      setRewardedPlanIds(snap.rewardedPlanIds);
    }
    if (!options?.skipPersist) {
      setLocalCachedState(snap, rev);
    }
  };

  // Bootstrap cloud status & hydrate couple data (zero-jank cold start: no duplicate stringify or disk re-writes)
  useEffect(() => {
    let cancelled = false;
    void initAppNotifications();
    const cachedSnap = bootCachedSnapRef.current ?? getLocalCachedState();
    void getOfflineCachedChat().then((idbChat) => {
      if (Array.isArray(idbChat) && idbChat.length > 0 && !cancelled) {
        setChatMessages((prev) => (prev.length === 0 ? idbChat : prev));
      }
    });
    (async () => {
      // High-capacity IndexedDB hydration before remote check (skipPersist=true avoids redundant stringify)
      const [idbSnap, outboxPending] = await Promise.all([
        cachedSnap ? Promise.resolve(cachedSnap) : getOfflineCachedState(),
        hasOfflineOutboxPending(),
      ]);
      const localSnap = cachedSnap || idbSnap;
      const hadDirtyLocalChanges = Boolean(
        localSnap && (outboxPending || isLocalSnapshotDirty())
      );
      if (cancelled) return;
      if (localSnap && !cachedSnap && cloudRevRef.current === 0) {
        applyCloudSnapshot(localSnap, undefined, undefined, {
          skipPersist: true,
        });
      }

      const cachedRev =
        localSnap && !hadDirtyLocalChanges ? getLocalCachedStateRev() : 0;
      const hasToken = Boolean(getAuthToken());

      // When a local auth token exists, fire auth status + conditional cloud state in parallel (saves 1 full RTT)
      let status;
      let remote: Awaited<ReturnType<typeof fetchCloudState>> = null;
      if (hasToken) {
        [status, remote] = await Promise.all([
          fetchAuthStatus(),
          fetchCloudState(cachedRev),
        ]);
      } else {
        status = await fetchAuthStatus();
      }
      if (cancelled) return;
      if (!status.cloudEnabled) {
        setCloudMode('disabled');
        return;
      }
      if (!status.authenticated) {
        setCloudMode('locked');
        return;
      }
      let effectiveRole = myRole;
      if (status.role) {
        const bound =
          typeof window !== 'undefined'
            ? window.localStorage.getItem('creamy_bound_device_role')
            : null;
        effectiveRole =
          bound === 'A' || bound === 'B' ? bound : status.role;
        setMyRole(effectiveRole);
        window.localStorage.setItem('creamy_my_role', effectiveRole);
        if (bound) {
          window.localStorage.setItem('creamy_bound_device_role', effectiveRole);
        }
      }
      if (status.onlineRoles) {
        updateOnlineRoles(status.onlineRoles);
      }

      if (!hasToken) {
        remote = await fetchCloudState(cachedRev);
        if (cancelled) return;
      }

      if (remote && remote.notModified && localSnap) {
        const syncedRev = remote.rev || cachedRev || 1;
        cloudRevRef.current = syncedRev;
        setLocalCachedStateRev(syncedRev);
        lastSyncedJsonRef.current = JSON.stringify(localSnap);
        if (remote.onlineRoles) {
          updateOnlineRoles(remote.onlineRoles);
        }
        initAppNotifications();

        lastNotifiedRevRef.current = readLastNotifiedRev(effectiveRole);
        const latestNoticeRev =
          remote.noticeRev || (remote.noticeTitle ? syncedRev : 0);
        const remoteNoticeBy = remote.noticeBy || remote.updatedBy;
        const isFreshNotice =
          Boolean(remote.updatedAt) &&
          Date.now() - Date.parse(String(remote.updatedAt)) < 120_000;
        if (
          latestNoticeRev > lastNotifiedRevRef.current &&
          remoteNoticeBy &&
          remoteNoticeBy !== effectiveRole &&
          remote.noticeTitle &&
          remote.noticeBody &&
          (lastNotifiedRevRef.current > 0 || isFreshNotice)
        ) {
          dispatchIncomingPartnerNotice({
            noticeRev: latestNoticeRev,
            senderRole: remoteNoticeBy,
            title: remote.noticeTitle,
            body: remote.noticeBody,
            configForName: localSnap.config,
            activeRole: effectiveRole,
          });
        } else if (lastNotifiedRevRef.current === 0 && latestNoticeRev > 0) {
          writeLastNotifiedRev(effectiveRole, latestNoticeRev);
        }
      } else if (remote && remote.state) {
        const remoteRev = remote.rev || 1;
        reconcileIncomingRemoteSnapshot(remote.state, remoteRev, {
          localCandidate: localSnap,
          forceDirtyMerge: hadDirtyLocalChanges,
        });
        if (remote.onlineRoles) {
          updateOnlineRoles(remote.onlineRoles);
        }
        initAppNotifications();

        lastNotifiedRevRef.current = readLastNotifiedRev(effectiveRole);
        const latestNoticeRev = remote.noticeRev || (remote.noticeTitle ? remote.rev : 0);
        const remoteNoticeBy = remote.noticeBy || remote.updatedBy;
        const isFreshNotice =
          Boolean(remote.updatedAt) &&
          Date.now() - Date.parse(String(remote.updatedAt)) < 120_000;
        if (
          latestNoticeRev > lastNotifiedRevRef.current &&
          remoteNoticeBy &&
          remoteNoticeBy !== effectiveRole &&
          remote.noticeTitle &&
          remote.noticeBody &&
          (lastNotifiedRevRef.current > 0 || isFreshNotice)
        ) {
          dispatchIncomingPartnerNotice({
            noticeRev: latestNoticeRev,
            senderRole: remoteNoticeBy,
            title: remote.noticeTitle,
            body: remote.noticeBody,
            configForName: remote.state.config,
            activeRole: effectiveRole,
          });
        } else if (lastNotifiedRevRef.current === 0 && latestNoticeRev > 0) {
          writeLastNotifiedRev(effectiveRole, latestNoticeRev);
        }
      } else if (
        !localSnap &&
        remote &&
        remote.ok &&
        !remote.notModified &&
        !remote.state &&
        (remote.rev ?? 0) === 0
      ) {
        const seedSnap: CoupleCloudSnapshot = {
          config: INITIAL_COUPLE_CONFIG,
          memories: INITIAL_MEMORIES,
          plans: INITIAL_PLANS,
          menu: INITIAL_MENU,
          orders: INITIAL_ORDERS,
          pet: INITIAL_PET_STATE,
          rewardedPlanIds: INITIAL_PLANS.filter((p) => p.completed).map(
            (p) => p.id
          ),
        };
        const saved = await saveCloudState(
          seedSnap,
          clientIdRef.current,
          status.role || myRole,
          '初始化双人手账',
          '',
          '',
          0
        );
        if (saved.ok && saved.state) {
          cloudRevRef.current = saved.rev || 1;
          const savedJson = JSON.stringify(saved.state);
          lastSyncedJsonRef.current = savedJson;
          applyCloudSnapshot(saved.state, cloudRevRef.current, savedJson);
        }
      }
      setCloudMode('ready');
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Real-time SSE listener & screen wake-up catch-up + lightweight meta watchdog
  useEffect(() => {
    if (cloudMode !== 'ready') return;

    void startKeepAlive(getServerBaseUrl(), getAuthToken(), myRole);
    lastNotifiedRevRef.current = readLastNotifiedRev(myRole);
    let unsubscribe: (() => void) | null = null;
    let bgCloseTimer: number | null = null;
    let isCatchingUp = false;

    const syncFromServerIfBehind = async () => {
      if (isCatchingUp) return;
      isCatchingUp = true;
      try {
        const meta = await fetchCloudStateMeta();
        if (!meta || !meta.ok) return;
        if (meta.onlineRoles) {
          updateOnlineRoles(meta.onlineRoles);
        }
        const metaNoticeRev = meta.noticeRev || (meta.noticeTitle ? meta.rev : 0);
        const shouldPullState = meta.rev > cloudRevRef.current;
        const hasUnreadNotice =
          metaNoticeRev > lastNotifiedRevRef.current &&
          Boolean(meta.noticeBy && meta.noticeBy !== myRole && meta.noticeTitle && meta.noticeBody);

        if (shouldPullState) {
          const remote = await fetchCloudState(cloudRevRef.current);
          if (remote && remote.state && remote.rev > cloudRevRef.current) {
            reconcileIncomingRemoteSnapshot(remote.state, remote.rev);
            const rNoticeRev = remote.noticeRev || meta.noticeRev || remote.rev;
            dispatchIncomingPartnerNotice({
              noticeRev: rNoticeRev,
              senderRole: remote.noticeBy || meta.noticeBy || remote.updatedBy,
              title: remote.noticeTitle || meta.noticeTitle,
              body: remote.noticeBody || meta.noticeBody,
              configForName: remote.state.config,
              activeRole: myRole,
            });
          }
        } else if (hasUnreadNotice) {
          dispatchIncomingPartnerNotice({
            noticeRev: metaNoticeRev,
            senderRole: meta.noticeBy || meta.updatedBy,
            title: meta.noticeTitle,
            body: meta.noticeBody,
            activeRole: myRole,
          });
        }
      } finally {
        isCatchingUp = false;
      }
    };

    const startSse = () => {
      if (unsubscribe) return;
      unsubscribe = subscribeCloudEvents(myRole, {
        onConnected: (info) => {
          updateOnlineRoles(info.onlineRoles || []);
          const infoNoticeRev = info.noticeRev || 0;
          if (
            info.rev > cloudRevRef.current ||
            (infoNoticeRev > lastNotifiedRevRef.current &&
              info.noticeBy &&
              info.noticeBy !== myRole)
          ) {
            void syncFromServerIfBehind();
          }
        },
        onPresence: (roles) => {
          updateOnlineRoles(roles);
        },
        onSync: (payload) => {
          if (
            payload.clientId === clientIdRef.current ||
            payload.rev <= cloudRevRef.current
          ) {
            return;
          }
          reconcileIncomingRemoteSnapshot(payload.state, payload.rev);
          dispatchIncomingPartnerNotice({
            noticeRev: payload.noticeRev || payload.rev,
            senderRole: payload.role,
            title: payload.noticeTitle,
            body: payload.noticeBody,
            summary: payload.summary,
            configForName: payload.state?.config,
            activeRole: myRole,
          });
        },
        onChatMessage: (message) => {
          setChatMessages((prev) => {
            if (prev.some((m) => m.id === message.id)) return prev;
            return [...prev, message];
          });
          // 小鱼回复到达，立即主动清除输入中状态，消除残留气泡
          if (message.senderRole === 'AI') {
            setChatAiTyping(false);
          }
          if (message.senderRole !== myRole) {
            const senderName =
              message.senderRole === 'AI'
                ? '小鱼'
                : message.senderRole === 'A'
                ? config.partnerAName
                : config.partnerBName;
            const myName =
              myRole === 'A' ? config.partnerAName : config.partnerBName;

            const isMentioned = Boolean(
              message.type === 'text' &&
              message.content &&
              (
                message.content.includes(`@${myName}`) ||
                message.content.includes('@所有人') ||
                message.content.includes('@all') ||
                message.content.includes('@你') ||
                (/@[^\s]+/.test(message.content) && !message.mentionAi)
              )
            );

            const bodyPreview =
              message.type === 'poke'
                ? '戳了戳你'
                : message.type === 'image'
                ? '[图片]'
                : message.audioUrl
                ? '[语音]'
                : message.content;

            const noticeTitle = isMentioned
              ? `[有人@你] ${senderName}`
              : (message.senderRole === 'AI' ? '小鱼' : senderName);

            if (activeTabRef.current !== 'chat') {
              setUnreadChatCount((c) => c + 1);
              setToastMessage(`${noticeTitle}：${bodyPreview.slice(0, 28)}`);
            }

            if (
              typeof document !== 'undefined' &&
              (document.hidden || activeTabRef.current !== 'chat')
            ) {
              sendAppNotification({
                title: noticeTitle,
                body: bodyPreview.slice(0, 80),
              });
            }
          }
        },
        onChatCleared: () => {
          setChatMessages([]);
          clearLocalCachedChatMessages();
          setToastMessage('聊天记录已清空 ♡');
        },
        onAiTyping: (typing, mode) => {
          setChatAiTyping(typing);
          if (mode) setChatAiMode(mode);
        },
        onStarMapUpdated: () => {
          setStarMapRefreshTick((t) => t + 1);
        },
      });
    };

    const stopSse = () => {
      if (unsubscribe) {
        unsubscribe();
        unsubscribe = null;
      }
    };

    startSse();

    const handleVisibilityOrFocus = async () => {
      const isHidden = typeof document !== 'undefined' && document.hidden;
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('app-hidden', isHidden);
      }

      if (isHidden) {
        // App 退入后台时，不要断开 SSE，保持前端持续接收即时通知
        if (bgCloseTimer !== null) {
          window.clearTimeout(bgCloseTimer);
          bgCloseTimer = null;
        }
      } else {
        // 重返前台：确保 SSE 持续连接，并对齐最新数据
        if (bgCloseTimer !== null) {
          window.clearTimeout(bgCloseTimer);
          bgCloseTimer = null;
        }
        startSse();
        void checkVersionSilently();

        const remote = await fetchCloudState(cloudRevRef.current);
        if (remote && remote.state && remote.rev > cloudRevRef.current) {
          reconcileIncomingRemoteSnapshot(remote.state, remote.rev);

          const rNoticeRev = remote.noticeRev || remote.rev;
          dispatchIncomingPartnerNotice({
            noticeRev: rNoticeRev,
            senderRole: remote.noticeBy || remote.updatedBy,
            title: remote.noticeTitle,
            body: remote.noticeBody,
            configForName: remote.state.config,
            activeRole: myRole,
          });
        }
        if (remote?.onlineRoles) {
          updateOnlineRoles(remote.onlineRoles);
        }
        fetchChatMessages().then((res) => {
          if (res.ok && res.messages) {
            setChatMessages(res.messages);
            setLocalCachedChatMessages(res.messages);
            setChatAiConfigured(Boolean(res.aiConfigured));
            if (res.aiOnline !== undefined) setChatAiOnline(Boolean(res.aiOnline));
          }
        });
      }
    };

    const handleOnlineOrFocus = () => {
      void (async () => {
        // Flush any offline-queued Polaroids FIRST before pulling server state
        // so an older server snapshot cannot clobber pending local creations.
        const res = await flushOfflineOutbox(clientIdRef.current, myRole);
        if (res.flushed) {
          if (res.conflict && res.serverState && res.state) {
            const merged = mergeCoupleSnapshots(res.state, res.serverState);
            const conflictRev = res.rev || cloudRevRef.current;
            cloudRevRef.current = conflictRev;
            lastSyncedJsonRef.current = JSON.stringify(res.serverState);
            applyCloudSnapshot(merged, undefined, undefined, {
              skipPersist: true,
            });
            persistDirtyLocalSnapshot(merged);
            const retryRes = await saveCloudState(
              merged,
              clientIdRef.current,
              myRole,
              '离线补发合并同步',
              '',
              '',
              conflictRev
            );
            if (retryRes.ok && retryRes.state) {
              adoptConfirmedServerSnapshot(
                retryRes.state,
                retryRes.rev || conflictRev + 1
              );
            }
            showToast('☁️ 离线手账已自动合并并同步至云端 ♡');
          } else if (res.state) {
            adoptConfirmedServerSnapshot(
              res.state,
              res.rev || cloudRevRef.current + 1
            );
            showToast('☁️ 离线手账已同步至云端 ♡');
          }
        }
        await handleVisibilityOrFocus();
      })();
    };

    const metaPollTimer = window.setInterval(() => {
      if (typeof document === 'undefined' || !document.hidden) {
        void syncFromServerIfBehind();
      }
    }, 4000);

    window.addEventListener('online', handleOnlineOrFocus);
    window.addEventListener('focus', handleOnlineOrFocus);
    document.addEventListener('visibilitychange', handleOnlineOrFocus);

    return () => {
      window.clearInterval(metaPollTimer);
      if (bgCloseTimer !== null) {
        window.clearTimeout(bgCloseTimer);
      }
      stopSse();
      window.removeEventListener('online', handleOnlineOrFocus);
      window.removeEventListener('focus', handleOnlineOrFocus);
      document.removeEventListener('visibilitychange', handleOnlineOrFocus);
    };
  }, [cloudMode, myRole]);

  // Keep Native Android Home Screen Widget in sync (debounced off the cold-start critical path)
  useEffect(() => {
    const widgetTimer = window.setTimeout(() => {
      const isPartnerA = myRole === 'B';
      const partnerName = isPartnerA ? config.partnerAName : config.partnerBName;
      const partnerMood = isPartnerA ? config.partnerAMood : config.partnerBMood;
      const partnerSticker = isPartnerA
        ? config.partnerASticker
        : config.partnerBSticker;
      const daysTogether = calculateDaysTogether(
        config.anniversaryDate,
        getTodayDateString()
      );

      const stickerMeta = resolveMoodStickerMeta(
        partnerSticker,
        config.customMoodPresets
      );
      const partnerStickerEmoji = stickerMeta?.emoji || '✨';
      const syncHint =
        config.moodSyncLine ||
        stickerMeta?.syncHint ||
        '连呼吸都在冒甜味泡泡 ♡';

      syncNativeWidget({
        anniversaryDate: config.anniversaryDate,
        daysTogether,
        partnerName: partnerName || (isPartnerA ? '小宇' : '伴侣'),
        partnerMood: partnerMood || stickerMeta?.label || '开心',
        partnerSticker: partnerSticker || 'sweet_love',
        partnerStickerEmoji,
        syncHint,
      });
    }, 650);
    return () => window.clearTimeout(widgetTimer);
  }, [
    config.anniversaryDate,
    config.partnerAName,
    config.partnerBName,
    config.partnerAMood,
    config.partnerBMood,
    config.partnerASticker,
    config.partnerBSticker,
    config.customMoodPresets,
    config.moodSyncLine,
    myRole,
  ]);

  // Debounced auto-save to Aliyun ECS whenever couple state mutates
  useEffect(() => {
    if (cloudMode !== 'ready') return;

    let retryTimer: number | null = null;
    const flushAutoSave = async () => {
      if (instantSyncInFlightRef.current > 0) {
        retryTimer = window.setTimeout(() => void flushAutoSave(), 320);
        return;
      }
      const snapshot: CoupleCloudSnapshot = {
        config,
        memories,
        plans,
        menu,
        orders,
        pet,
        rewardedPlanIds,
      };
      const serialized = JSON.stringify(snapshot);
      if (serialized === lastSyncedJsonRef.current) return;

      const summary = pendingSummaryRef.current;
      pendingSummaryRef.current = '';
      const notice = pendingNoticeRef.current;
      pendingNoticeRef.current = null;
      const res = await saveCloudState(
        snapshot,
        clientIdRef.current,
        myRole,
        summary,
        notice?.title || '',
        notice?.body || '',
        cloudRevRef.current
      );
      if (res.unauthorized) {
        setCloudMode('locked');
        return;
      }
      if (res.conflict && res.serverState) {
        const merged = mergeCoupleSnapshots(
          latestSnapshotRef.current,
          res.serverState
        );
        const conflictRev = res.rev || cloudRevRef.current;
        cloudRevRef.current = conflictRev;
        // Set lastSyncedJsonRef to serverState (NOT merged!) so if merged contains
        // unsynced local additions (e.g. a new Polaroid), auto-save immediately pushes them.
        const serverJson = JSON.stringify(res.serverState);
        lastSyncedJsonRef.current = serverJson;
        const mergedJson = JSON.stringify(merged);
        if (mergedJson === serverJson) {
          applyCloudSnapshot(res.serverState, conflictRev, serverJson);
        } else {
          applyCloudSnapshot(merged, undefined, mergedJson, {
            skipPersist: true,
          });
          persistDirtyLocalSnapshot(merged);
          retryTimer = window.setTimeout(() => void flushAutoSave(), 180);
        }
        showToast('伴侣刚刚也更新了手账，已为你自动合并双方内容 ♡');
        return;
      }
      if (res.ok && res.state) {
        const finalRev = res.rev || cloudRevRef.current + 1;
        adoptConfirmedServerSnapshot(res.state, finalRev);
      } else if (res.offlineQueued) {
        persistDirtyLocalSnapshot(snapshot);
      }
    };

    const timer = window.setTimeout(() => void flushAutoSave(), 720);

    return () => {
      window.clearTimeout(timer);
      if (retryTimer !== null) window.clearTimeout(retryTimer);
    };
  }, [
    cloudMode,
    config,
    memories,
    plans,
    menu,
    orders,
    pet,
    rewardedPlanIds,
    myRole,
  ]);

  const handleUnlockSpace = async (
    passcode: string,
    selectedRole: PartnerRole
  ): Promise<{ ok: boolean; error?: string }> => {
    void requestNotificationPermissionOnGesture();
    const res = await unlockSpaceApi(passcode, selectedRole);
    if (!res.ok) {
      return { ok: false, error: res.error };
    }
    const resolvedRole = res.role || selectedRole;
    setMyRole(resolvedRole);
    window.localStorage.setItem('creamy_bound_device_role', resolvedRole);
    window.localStorage.setItem('creamy_my_role', resolvedRole);
    if (res.onlineRoles) {
      updateOnlineRoles(res.onlineRoles);
    }

    if (res.state) {
      cloudRevRef.current = res.rev || 1;
      const stateJson = JSON.stringify(res.state);
      lastSyncedJsonRef.current = stateJson;
      writeLastNotifiedRev(resolvedRole, res.rev || 1);
      applyCloudSnapshot(res.state, cloudRevRef.current, stateJson);
    } else {
      const currentSnap: CoupleCloudSnapshot = {
        config,
        memories,
        plans,
        menu,
        orders,
        pet,
        rewardedPlanIds,
      };
      const saved = await saveCloudState(
        currentSnap,
        clientIdRef.current,
        resolvedRole,
        '开启双人空间',
        '',
        '',
        res.rev ?? 0
      );
      if (saved.conflict && saved.serverState) {
        const conflictRev = saved.rev || 1;
        reconcileIncomingRemoteSnapshot(saved.serverState, conflictRev, {
          localCandidate: currentSnap,
          forceDirtyMerge: true,
        });
      } else if (saved.ok && saved.state) {
        cloudRevRef.current = saved.rev || 1;
        const savedJson = JSON.stringify(saved.state);
        lastSyncedJsonRef.current = savedJson;
        applyCloudSnapshot(saved.state, cloudRevRef.current, savedJson);
      }
    }
    setCloudMode('ready');
    initAppNotifications();
    showToast('已进入双人专属加密空间 ✨');
    return { ok: true };
  };

  const handleResetDeviceBinding = async () => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('creamy_bound_device_role');
      window.localStorage.removeItem('creamy_my_role');
      window.localStorage.removeItem('creamy_auth_token');
    }
    await stopKeepAlive();
    await logoutSpaceApi();
    setCloudMode('locked');
    showToast('已解除本机身份绑定，请重新选择并锁定身份 ♡');
  };

  const handleUpdatePartnerNames = (nameA: string, nameB: string) => {
    pendingSummaryRef.current = `更新了双人昵称「${nameA} & ${nameB}」`;
    const synced = syncPartnerNamesInData(
      { config, plans, menu, memories },
      config.partnerAName,
      config.partnerBName,
      nameA,
      nameB
    );
    setConfig(synced.config);
    setPlans(synced.plans);
    setMenu(synced.menu);
    setMemories(synced.memories);
    showToast(`双人昵称已同步为「${nameA} & ${nameB}」 ✨`);
  };

  const handleUpdatePartnerAvatar = (role: PartnerRole, newAvatarUrl: string) => {
    const actorName = role === 'A' ? config.partnerAName : config.partnerBName;
    pendingSummaryRef.current = `${actorName} 更换了头像`;
    setConfig((prev) => ({
      ...prev,
      [role === 'A' ? 'partnerAAvatar' : 'partnerBAvatar']: newAvatarUrl,
    }));
    showToast(`${actorName} 的新头像已更换成功 ✨`);
  };

  const handleUpdateHeroCover = (coverPatch: {
    heroCoverMode: 'default' | 'custom' | 'memory';
    heroCoverUrl?: string;
    heroCoverMemoryId?: string;
    heroCoverSlideIndex?: number;
    heroCoverPosition?: { x: number; y: number; scale?: number };
  }) => {
    const actorName = myRole === 'A' ? config.partnerAName : config.partnerBName;
    pendingSummaryRef.current =
      coverPatch.heroCoverMode === 'default'
        ? `${actorName} 恢复了主卡片默认背景`
        : `${actorName} 更换了首页主卡片封面`;
    setConfig((prev) => ({
      ...prev,
      heroCoverMode: coverPatch.heroCoverMode,
      heroCoverUrl:
        coverPatch.heroCoverMode === 'custom' ? coverPatch.heroCoverUrl : undefined,
      heroCoverMemoryId:
        coverPatch.heroCoverMode === 'memory'
          ? coverPatch.heroCoverMemoryId
          : undefined,
      heroCoverSlideIndex:
        coverPatch.heroCoverMode === 'memory'
          ? coverPatch.heroCoverSlideIndex ?? 0
          : undefined,
      heroCoverPosition:
        coverPatch.heroCoverMode === 'default'
          ? undefined
          : coverPatch.heroCoverPosition ?? { x: 50, y: 50 },
      heroCoverUpdatedAt: new Date().toISOString(),
    }));
    showToast(
      coverPatch.heroCoverMode === 'default'
        ? '已恢复默认奶油渐层 ✨'
        : '首页主卡片封面已更新 ✨'
    );
  };

  const handleChangePasscode = async (
    currentPasscode: string,
    newPasscode: string
  ) => {
    const res = await changePasscodeApi(currentPasscode, newPasscode);
    if (res.ok) {
      showToast('专属恋爱暗号已更新 ✨');
    }
    return res;
  };

  const handleLockSpace = async () => {
    await stopKeepAlive();
    await logoutSpaceApi();
    setCloudMode('locked');
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(''), 3800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    return () => {
      if (loadingTimerRef.current) {
        window.clearTimeout(loadingTimerRef.current);
      }
    };
  }, []);

  const triggerBreathingSync = (durationMs = 360, withToast = false) => {
    if (loadingTimerRef.current) {
      window.clearTimeout(loadingTimerRef.current);
    }
    setIsLoadingView(true);
    loadingTimerRef.current = window.setTimeout(() => {
      if (
        typeof window !== 'undefined' &&
        new URLSearchParams(window.location.search).get('loading') === '1'
      ) {
        return;
      }
      setIsLoadingView(false);
      if (withToast) {
        showToast('手账数据已实时同步 ✨');
      }
    }, durationMs);
  };

  useEffect(() => {
    if (cloudMode !== 'ready') return;
    fetchChatMessages().then((res) => {
      if (res.ok && res.messages) {
        setChatMessages(res.messages);
        setLocalCachedChatMessages(res.messages);
        setChatAiConfigured(Boolean(res.aiConfigured));
        if (res.aiOnline !== undefined) setChatAiOnline(Boolean(res.aiOnline));
      }
    });
  }, [cloudMode]);

  const handleRefreshChat = async () => {
    setIsLoadingChat(true);
    const res = await fetchChatMessages();
    setIsLoadingChat(false);
    if (res.ok && res.messages) {
      setChatMessages(res.messages);
      setLocalCachedChatMessages(res.messages);
      setChatAiConfigured(Boolean(res.aiConfigured));
      if (res.aiOnline !== undefined) setChatAiOnline(Boolean(res.aiOnline));
    }
  };

  const handleSendChatMessage = async (
    content: string,
    type: 'text' | 'image' | 'poke' | 'audio' = 'text',
    mentionAiOrOptions: boolean | SendChatMessageOptions = false
  ): Promise<{ ok: boolean; error?: string }> => {
    const opts: SendChatMessageOptions =
      typeof mentionAiOrOptions === 'boolean'
        ? { mentionAi: mentionAiOrOptions }
        : mentionAiOrOptions || {};
    const mentionAi = Boolean(opts.mentionAi);

    const res = await sendChatMessage(content, type, opts);
    if (res.ok && res.message) {
      setChatMessages((prev) => {
        if (prev.some((m) => m.id === res.message!.id)) return prev;
        return [...prev, res.message!];
      });
      return { ok: true };
    }
    // Offline local fallback
    if (cloudMode !== 'ready' || !res.ok) {
      const localId = `local-${Date.now()}`;
      const localMsg: ChatMessageItem = {
        id: localId,
        senderRole: myRole,
        content: type === 'audio' ? '[语音消息]' : content,
        type,
        mentionAi,
        ...(type === 'audio'
          ? {
              audioUrl: content,
              audioDurationSec: opts.audioDurationSec || 10,
            }
          : {}),
        ...(opts.replyTo ? { replyTo: opts.replyTo } : {}),
        createdAt: new Date().toISOString(),
      };
      setChatMessages((prev) => [...prev, localMsg]);

      const shouldLocalAiReply =
        type === 'text' &&
        (mentionAi || /@(小鱼|大肥鱼|deepseek|ds)\b/i.test(content));
      if (shouldLocalAiReply) {
        setChatAiTyping(true);
        window.setTimeout(() => {
          setChatAiTyping(false);
          setChatMessages((prev) => [
            ...prev,
            {
              id: `local-ai-${Date.now()}`,
              senderRole: 'AI',
              content:
                '收到召唤啦 ♡ 我已经在咱们三个人的聊天室坐好啦～随时陪你们聊天、出主意啦！',
              type: 'text',
              createdAt: new Date().toISOString(),
            },
          ]);
        }, 550);
      }
      return { ok: true };
    }
    return { ok: false, error: res.error };
  };

  useEffect(() => {
    setSoundAndHapticsEnabled(config.settings.soundAndHaptics ?? true);
  }, [config.settings.soundAndHaptics]);

  const baseStageRef = useRef<HTMLDivElement | null>(null);
  const tabPaneRefs = useRef<Partial<Record<NavTabId, HTMLDivElement | null>>>(
    {}
  );
  const tabScrollTopRef = useRef<Partial<Record<NavTabId, number>>>({});
  const tabDirRef = useRef<'forward' | 'backward' | 'none'>('none');

  const handleSelectTab = (tab: NavTabId) => {
    if (tab === 'chat') {
      setUnreadChatCount(0);
    }
    if (tab === activeTab && !secondaryPage) return;
    if (tab !== activeTab) {
      const curPane = tabPaneRefs.current[activeTab];
      if (curPane) {
        tabScrollTopRef.current[activeTab] = curPane.scrollTop;
      }
    }
    const nextDir = resolveTabDirection(activeTab, tab);
    tabDirRef.current = nextDir;
    setVisitedTabs((prev) => {
      if (prev.has(tab)) return prev;
      const next = new Set(prev);
      next.add(tab);
      return next;
    });
    setSecondaryPage(null);
    setTabDirection(nextDir);
    setActiveTab(tab);
  };

  // 120Hz Zero-Flash Directional Tab Glide (restores scrollTop pre-paint & clears inactive tweens)
  useLayoutEffect(() => {
    const dir = tabDirRef.current;
    (Object.keys(tabPaneRefs.current) as NavTabId[]).forEach((tabId) => {
      if (tabId === activeTab) return;
      const otherPane = tabPaneRefs.current[tabId];
      if (!otherPane) return;
      const otherTarget =
        tabId === 'chat'
          ? otherPane.querySelector<HTMLElement>('.creamy-chat-directional-stage')
          : otherPane.querySelector<HTMLElement>('[data-tab-stage-inner="true"]');
      if (otherTarget) {
        gsap.killTweensOf(otherTarget);
        gsap.set(otherTarget, { clearProps: 'transform,opacity,willChange' });
      }
    });

    const pane = tabPaneRefs.current[activeTab];
    if (!pane) return;
    if (
      activeTab !== 'chat' &&
      typeof tabScrollTopRef.current[activeTab] === 'number'
    ) {
      pane.scrollTop = tabScrollTopRef.current[activeTab]!;
    }
    if (dir === 'none') return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const target =
      activeTab === 'chat'
        ? pane.querySelector<HTMLElement>('.creamy-chat-directional-stage')
        : pane.querySelector<HTMLElement>('[data-tab-stage-inner="true"]');
    if (!target) return;
    gsap.killTweensOf(target);
    gsap.fromTo(
      target,
      {
        opacity: 0.88,
        x: dir === 'forward' ? 10 : -10,
        force3D: true,
      },
      {
        opacity: 1,
        x: 0,
        duration: 0.16,
        ease: 'power2.out',
        force3D: true,
        clearProps: 'transform,opacity,willChange',
      }
    );
  }, [activeTab]);

  const openSecondaryPage = (route: SecondaryPageRoute) => {
    if (route.type === 'calendar') {
      playPageTurnSound();
    }
    setSecondaryPage(route);
  };

  const closeSecondaryPage = () => {
    if (returnToPlanOverview) {
      setReturnToPlanOverview(false);
      setSecondaryPage({ type: 'plan-overview' });
      return;
    }
    setSecondaryPage(null);
  };

  // Android 返回键：弹窗→关闭；二级页面→返回；非首页 tab→回首页；首页由 nativeBridge 处理双击退出
  const backHandlerRef = useRef<() => boolean>(() => false);
  backHandlerRef.current = () => {
    if (versionModalData) {
      if (versionModalData.hasUpdate && versionModalData.force) {
        // 强制更新阻断返回键，避免绕过
        return true;
      }
      if (versionModalData.isWelcomeMode) {
        try {
          window.localStorage.setItem(
            `creamy_welcomed_v_${versionModalData.currentVersionName}`,
            '1'
          );
        } catch {
          // ignore
        }
      }
      setVersionModalData(null);
      return true;
    }
    if (secondaryPage) {
      closeSecondaryPage();
      return true;
    }
    if (activeTab !== 'home') {
      handleSelectTab('home');
      return true;
    }
    return false;
  };

  // 确保通知栏常驻保活服务已停止，保持系统通知栏彻底干净
  useEffect(() => {
    void stopKeepAlive();
  }, []);

  useEffect(() => {
    void initNativeChrome();
    const updateTimer = window.setTimeout(() => {
      void checkVersionSilently();
    }, 2600);
    const onToast = (e: Event) => {
      const msg = (e as CustomEvent<string>).detail;
      if (msg) setToastMessage(msg);
    };
    window.addEventListener('creamy-toast', onToast);
    const unregister = registerBackButton(() => backHandlerRef.current());
    return () => {
      window.removeEventListener('creamy-toast', onToast);
      window.clearTimeout(updateTimer);
      unregister();
    };
  }, []);

  const handleCheckAppVersion = async () => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      showToast('当前手机未连接网络，请检查 Wi-Fi 或蜂窝数据');
      return;
    }
    showToast('正在检查最新版本...');
    recordVersionCheckTimestamp();
    const info = await fetchAppVersionInfo(getServerBaseUrl());
    if (info) {
      setVersionModalData(info);
    } else {
      showToast('连接版本服务响应超时，请稍后再试');
    }
  };

  // 1. Home Handlers
  const handleQuickPing = (
    actionText: string,
    shortBadge = '💭 想你了',
    customNote = '',
    pushText = ''
  ) => {
    const cleanNote = customNote.trim().slice(0, 24);
    const senderName =
      myRole === 'A' ? config.partnerAName : config.partnerBName;
    const receiverName =
      myRole === 'A' ? config.partnerBName : config.partnerAName;

    const noticeTitle = senderName;
    let baseBody = pushText.trim();
    if (!baseBody) {
      if (actionText.includes('拥抱') || actionText.includes('抱抱')) {
        baseBody = '想要一个抱抱';
      } else if (actionText.includes('想念')) {
        baseBody = '想你了';
      } else {
        baseBody = actionText || '想你了';
      }
    }
    const noticeBody = cleanNote ? `${baseBody}：${cleanNote}` : baseBody;

    const nextConfig: CoupleSpaceConfig = {
      ...config,
      pingCount: config.pingCount + 1,
      lastPingMessage: cleanNote
        ? `${senderName} 对 ${receiverName}：${actionText}（${cleanNote}）`
        : `${senderName} 对 ${receiverName}：${actionText}`,
      lastPingTime: '刚刚',
      quickPingFrom: myRole,
      quickPingBadge: shortBadge,
      quickPingNote: cleanNote || undefined,
      quickPingAt: new Date().toISOString(),
    };
    setConfig(nextConfig);

    // 零延迟即时同步，立刻唤醒对方手机通知
    if (cloudMode === 'ready') {
      const snap: CoupleCloudSnapshot = {
        config: nextConfig,
        memories,
        plans,
        menu,
        orders,
        pet,
        rewardedPlanIds,
      };
      void triggerInstantSync(
        snap,
        noticeTitle,
        noticeBody,
        cleanNote
          ? `${senderName}：${noticeBody}`
          : `${senderName}：${actionText}`
      );
    }

    showToast(
      cleanNote ? `已发送「${shortBadge}」：${cleanNote}` : actionText
    );
  };

  const handleDismissQuickPing = () => {
    setConfig((prev) => ({
      ...prev,
      quickPingFrom: undefined,
      quickPingBadge: undefined,
      quickPingNote: undefined,
      quickPingAt: new Date().toISOString(),
    }));
  };

  const handleUpdateMoodSticker = (
    role: 'A' | 'B',
    stickerId: MoodStickerId,
    customNote?: string
  ) => {
    void requestNotificationPermissionOnGesture();
    const res = updatePartnerMoodSticker(config, role, stickerId, customNote);
    setConfig(res.nextConfig);
    const senderName = role === 'A' ? config.partnerAName : config.partnerBName;
    const noticeTitle = `${senderName} 更新了今日心情`;
    const noticeBody = res.moodNote
      ? `换成了「${res.stickerEmoji} ${res.stickerLabel}」：${res.moodNote}`
      : `换成了「${res.stickerEmoji} ${res.stickerLabel}」`;
    const summaryText = `${senderName}：${res.stickerEmoji} ${res.stickerLabel}`;

    if (cloudMode === 'ready') {
      const snap: CoupleCloudSnapshot = {
        config: res.nextConfig,
        memories,
        plans,
        menu,
        orders,
        pet,
        rewardedPlanIds,
      };
      void triggerInstantSync(snap, noticeTitle, noticeBody, summaryText);
    } else {
      queuePartnerNotice(noticeTitle, noticeBody, summaryText);
    }

    showToast(
      res.moodNote
        ? `已换上「${res.stickerEmoji} ${res.stickerLabel}」· ${res.moodNote}`
        : `已贴上「${res.stickerEmoji} ${res.stickerLabel}」心情贴纸 ✨`
    );
  };

  const handleCreateCustomMoodPreset = (draft: {
    emoji: string;
    label: string;
    note: string;
    tone: MoodToneTheme;
  }) => {
    const cleanLabel = draft.label.trim().slice(0, 6);
    if (!cleanLabel) return;
    const newPreset: CustomMoodPreset = {
      id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      emoji: draft.emoji.trim() || '🌸',
      label: cleanLabel,
      tone: draft.tone,
      createdBy: myRole,
      createdAt: new Date().toISOString(),
    };
    const nextPresets = [newPreset, ...(config.customMoodPresets ?? [])].slice(
      0,
      24
    );
    const withPresetConfig: CoupleSpaceConfig = {
      ...config,
      customMoodPresets: nextPresets,
    };
    const res = updatePartnerMoodSticker(
      withPresetConfig,
      myRole,
      newPreset.id,
      draft.note
    );
    setConfig(res.nextConfig);

    const senderName =
      myRole === 'A' ? config.partnerAName : config.partnerBName;
    const noticeTitle = `${senderName} 创作了新心情`;
    const noticeBody = res.moodNote
      ? `「${newPreset.emoji} ${newPreset.label}」：${res.moodNote}`
      : `「${newPreset.emoji} ${newPreset.label}」`;
    const summaryText = `${senderName}：${newPreset.emoji} ${newPreset.label}`;

    if (cloudMode === 'ready') {
      const snap: CoupleCloudSnapshot = {
        config: res.nextConfig,
        memories,
        plans,
        menu,
        orders,
        pet,
        rewardedPlanIds,
      };
      void triggerInstantSync(snap, noticeTitle, noticeBody, summaryText);
    } else {
      queuePartnerNotice(noticeTitle, noticeBody, summaryText);
    }
    showToast(`已创建并换上「${newPreset.emoji} ${newPreset.label}」✨`);
  };

  const handleDeleteCustomMoodPreset = (presetId: string) => {
    const nextPresets = (config.customMoodPresets ?? []).filter(
      (item) => item.id !== presetId
    );
    const nextConfig: CoupleSpaceConfig = {
      ...config,
      customMoodPresets: nextPresets,
      partnerASticker:
        config.partnerASticker === presetId
          ? 'energetic'
          : config.partnerASticker,
      partnerBSticker:
        config.partnerBSticker === presetId
          ? 'feed_me'
          : config.partnerBSticker,
      deletedIds: appendDeletedId(config.deletedIds, presetId),
    };
    setConfig(nextConfig);
    showToast('已移出该自定义心情贴纸');
  };

  const handleRespondPartnerMood = (
    partnerRole: 'A' | 'B',
    customNote = ''
  ) => {
    const cleanNote = customNote.trim().slice(0, 24);
    const senderName =
      myRole === 'A' ? config.partnerAName : config.partnerBName;
    const partnerName =
      partnerRole === 'A' ? config.partnerAName : config.partnerBName;
    const partnerStickerId =
      partnerRole === 'A' ? config.partnerASticker : config.partnerBSticker;
    const partnerMeta = resolveMoodStickerMeta(
      partnerStickerId,
      config.customMoodPresets
    );
    const actionLine = cleanNote
      ? `拍了拍 ${partnerName} 的「${partnerMeta.emoji} ${partnerMeta.label}」：${cleanNote}`
      : `拍了拍 ${partnerName} 的「${partnerMeta.emoji} ${partnerMeta.label}」♡`;
    const nextConfig: CoupleSpaceConfig = {
      ...config,
      pingCount: config.pingCount + 1,
      lastPingMessage: actionLine,
      lastPingTime: '刚刚',
      quickPingFrom: myRole,
      quickPingBadge: '👋 拍了拍',
      quickPingNote: cleanNote || undefined,
      quickPingAt: new Date().toISOString(),
    };
    setConfig(nextConfig);

    const noticeTitle = `${senderName} 回应了你的今日心情`;
    const baseNoticeBody = `轻轻拍了拍你的「${partnerMeta.emoji} ${partnerMeta.label}」`;
    const noticeBody = cleanNote
      ? `${baseNoticeBody}：${cleanNote}`
      : `${baseNoticeBody}♡`;
    if (cloudMode === 'ready') {
      const snap: CoupleCloudSnapshot = {
        config: nextConfig,
        memories,
        plans,
        menu,
        orders,
        pet,
        rewardedPlanIds,
      };
      void triggerInstantSync(
        snap,
        noticeTitle,
        noticeBody,
        cleanNote ? `${senderName}：${cleanNote}` : `${senderName} 回应了心情`
      );
    } else {
      queuePartnerNotice(noticeTitle, noticeBody, `${senderName} 回应了心情`);
    }
    showToast(
      cleanNote
        ? `已拍拍 ${partnerName}：${cleanNote}`
        : `已轻轻拍拍 ${partnerName} 的「${partnerMeta.emoji} ${partnerMeta.label}」♡`
    );
  };

  const handleToggleLikeMemory = (id: string) => {
    const target = memories.find((m) => m.id === id);
    if (!target) return;
    const { memory: updatedMem, nextLiked } = toggleMemoryLikeForRole(
      target,
      myRole
    );
    const senderName = myRole === 'A' ? config.partnerAName : config.partnerBName;

    setMemories((prev) =>
      prev.map((m) => (m.id === id ? updatedMem : m))
    );

    if (nextLiked) {
      queuePartnerNotice(
        `${senderName} · 拍立得`,
        `给《${target.title}》点亮了红心`,
        `${senderName} 点亮了红心`
      );
    }
  };

  const handleAddMemory = (
    newMem: Omit<MemoryItem, 'id' | 'likes' | 'likedByMe' | 'rotationDeg'>
  ) => {
    const live = latestSnapshotRef.current;
    const created: MemoryItem = {
      ...newMem,
      id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      likes: 0,
      likedByMe: false,
      likedByRoles: [],
      rotationDeg: live.memories.length % 2 === 0 ? -1.1 : 1.1,
    };
    const nextMemories = [created, ...live.memories];
    const nextConfig = {
      ...live.config,
      heartPoints: live.config.heartPoints + 2,
    };
    setMemories(nextMemories);
    setConfig(nextConfig);
    setSecondaryPage(null);

    const senderName =
      myRole === 'A' ? nextConfig.partnerAName : nextConfig.partnerBName;
    const noticeTitle = `${senderName} · 拍立得`;
    const noticeBody = `放进了一张新相纸《${created.title}》`;
    const nextSnap: CoupleCloudSnapshot = {
      ...live,
      config: nextConfig,
      memories: nextMemories,
    };
    void triggerInstantSync(nextSnap, noticeTitle, noticeBody, `${senderName} 封存了新相纸`);
    showToast('新拍立得已封存进手账（方糖 +2）');
  };

  const handleUpdateMemoryCaption = (id: string, newCaption: string) => {
    const nextMemories = latestSnapshotRef.current.memories.map((m) =>
      m.id === id ? { ...m, caption: newCaption } : m
    );
    setMemories(nextMemories);
    persistDirtyLocalSnapshot({
      ...latestSnapshotRef.current,
      memories: nextMemories,
    });
    showToast('相纸背面便签已贴好 ♡');
  };

  const handleUpdateMemory = (
    updated: MemoryItem,
    actionMeta?: { type: 'sticky_note'; text: string }
  ) => {
    const nextMemories = latestSnapshotRef.current.memories.map((m) =>
      m.id === updated.id ? updated : m
    );
    setMemories(nextMemories);
    const nextSnap: CoupleCloudSnapshot = {
      ...latestSnapshotRef.current,
      memories: nextMemories,
    };
    persistDirtyLocalSnapshot(nextSnap);

    const senderName = myRole === 'A' ? config.partnerAName : config.partnerBName;
    if (actionMeta?.type === 'sticky_note') {
      const noticeTitle = `${senderName} · 相纸批注`;
      const noticeBody = `在《${updated.title}》背面写下：“${actionMeta.text}”`;
      void triggerInstantSync(nextSnap, noticeTitle, noticeBody, `${senderName} 增加了背面便签`);
      showToast('背面便签已贴好并通知 TA ♡');
      return;
    }

    showToast('拍立得相纸已更新 ✨');
  };

  const handleDeleteMemory = (id: string) => {
    const nextMemories = latestSnapshotRef.current.memories.filter(
      (m) => m.id !== id
    );
    const nextConfig = {
      ...latestSnapshotRef.current.config,
      deletedIds: appendDeletedId(
        latestSnapshotRef.current.config.deletedIds,
        id
      ),
    };
    setMemories(nextMemories);
    setConfig(nextConfig);
    persistDirtyLocalSnapshot({
      ...latestSnapshotRef.current,
      config: nextConfig,
      memories: nextMemories,
    });
    if (secondaryPage?.type === 'memory-detail') {
      setSecondaryPage(null);
    }
    showToast('已将该拍立得移出手账');
  };

  // 2. Plan Handlers
  const handleTogglePlan = (id: string) => {
    const targetPlan = plans.find((p) => p.id === id);
    const isCompletingNow = Boolean(targetPlan && !targetPlan.completed);
    const shouldReward = isCompletingNow && !rewardedPlanIds.includes(id);

    playStampPressSound();
    const result = togglePlanItem(plans, id);
    setPlans(result.plans);

    const senderName = myRole === 'A' ? config.partnerAName : config.partnerBName;
    if (isCompletingNow && targetPlan) {
      queuePartnerNotice(
        `${senderName} · 恋爱心愿`,
        `打卡完成了心愿：${targetPlan.title}`,
        `${senderName} 完成了心愿`
      );
    }

    if (shouldReward) {
      setRewardedPlanIds((prev) => [...prev, id]);
      setConfig((prev) => ({ ...prev, heartPoints: prev.heartPoints + 3 }));
      showToast('恋爱心愿达成！奖励 3 颗方糖 ♡');
    } else if (isCompletingNow) {
      showToast('心愿已重新标记为达成 ✨');
    }
  };

  const handleAddPlan = (newPlan: Omit<PlanItem, 'id' | 'completed'>) => {
    const created: PlanItem = {
      ...newPlan,
      id: `plan-${Date.now()}`,
      completed: false,
    };
    setPlans((prev) => [created, ...prev]);
    closeSecondaryPage();

    const senderName = myRole === 'A' ? config.partnerAName : config.partnerBName;
    queuePartnerNotice(
      `${senderName} · 恋爱心愿`,
      `写下新心愿：${created.title}`,
      `${senderName} 新增了心愿`
    );
    showToast('新心愿已添入百事清单（达成心愿可得 3 颗方糖）✨');
  };

  const handleUpdatePlan = (updated: PlanItem) => {
    setPlans((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    closeSecondaryPage();
    showToast('心愿详情已更新 ✨');
  };

  const handleDeletePlan = (id: string) => {
    setPlans((prev) => prev.filter((p) => p.id !== id));
    setConfig((prev) => ({
      ...prev,
      deletedIds: appendDeletedId(prev.deletedIds, id),
    }));
    if (secondaryPage?.type === 'plan-detail') {
      closeSecondaryPage();
    }
    showToast('已将该心愿规划移出清单');
  };

  // 3. Order Handlers
  const handleAddToCart = (menuId: string) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.menuId === menuId);
      if (existing) {
        return prev.map((c) =>
          c.menuId === menuId ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { menuId, quantity: 1 }];
    });
  };

  const handleDecreaseFromCart = (menuId: string) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.menuId === menuId ? { ...c, quantity: c.quantity - 1 } : c
        )
        .filter((c) => c.quantity > 0)
    );
  };

  const handleSubmitOrder = (sweetNote: string) => {
    void requestNotificationPermissionOnGesture();
    const { totalItems, totalHearts } = calculateCartTotals(cart, menu);
    if (totalItems === 0) return;

    if (totalHearts > config.heartPoints) {
      showToast(
        `方糖不足哦（需 ${totalHearts} 颗，当前持有 ${config.heartPoints} 颗）🍬`
      );
      return;
    }

    const orderItems = cart
      .map((c) => {
        const item = menu.find((m) => m.id === c.menuId);
        if (!item) return null;
        return {
          name: item.name,
          quantity: c.quantity,
          heartCost: item.heartCost,
        };
      })
      .filter(
        (x): x is { name: string; quantity: number; heartCost: number } =>
          x !== null
      );

    const nowIso = new Date().toISOString();
    const newOrder: KitchenOrder = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      items: orderItems,
      totalHearts,
      sweetNote,
      createdAt: '刚刚',
      createdAtTs: Date.now(),
      updatedAt: nowIso,
      status: '待TA接单',
      fromRole: myRole,
    };

    const senderName =
      myRole === 'A' ? config.partnerAName : config.partnerBName;
    const itemNames = orderItems
      .map((i) => `「${i.name}」${i.quantity > 1 ? '×' + i.quantity : ''}`)
      .join('、');
    const orderTitle = `${senderName} · 心意券`;
    const orderBody = sweetNote.trim()
      ? `向你兑换了${itemNames}：“${sweetNote.trim()}”`
      : `向你兑换了${itemNames}`;

    const nextOrders = [newOrder, ...orders];
    const nextMenu = menu.map((m) => {
      const inCart = cart.find((c) => c.menuId === m.id);
      return inCart
        ? { ...m, orderedCount: m.orderedCount + inCart.quantity }
        : m;
    });
    const nextConfig = {
      ...config,
      heartPoints: Math.max(0, config.heartPoints - totalHearts),
    };

    setOrders(nextOrders);
    setMenu(nextMenu);
    setConfig(nextConfig);
    setCart([]);

    // 零延迟即时同步，立刻给对方手机发送心意券通知（不额外触发 breathingSync，避免竞态冲突或覆盖通知）
    if (cloudMode === 'ready') {
      const orderSnap: CoupleCloudSnapshot = {
        config: nextConfig,
        memories,
        plans,
        menu: nextMenu,
        orders: nextOrders,
        pet,
        rewardedPlanIds,
      };
      void triggerInstantSync(
        orderSnap,
        orderTitle,
        orderBody,
        `${senderName} 兑换了 ${itemNames}`
      );
    }

    showToast(
      totalHearts === 0
        ? '免费宠溺心意券兑换成功 ♡'
        : `心意券兑换成功！已扣除 ${totalHearts} 颗方糖 🍓`
    );
  };

  const syncOrderChange = (
    nextOrders: KitchenOrder[],
    nextConfig: CoupleSpaceConfig,
    summary: string,
    noticeTitle = '',
    noticeBody = ''
  ) => {
    setOrders(nextOrders);
    if (nextConfig !== config) {
      setConfig(nextConfig);
    }
    if (cloudMode === 'ready') {
      const nextSnap: CoupleCloudSnapshot = {
        config: nextConfig,
        memories,
        plans,
        menu,
        orders: nextOrders,
        pet,
        rewardedPlanIds,
      };
      void triggerInstantSync(nextSnap, noticeTitle, noticeBody, summary);
    }
  };

  const handleAcceptOrder = (orderId: string) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target || target.status !== '待TA接单') return;
    const nowIso = new Date().toISOString();
    const nextOrders = orders.map((o) =>
      o.id === orderId
        ? { ...o, status: '甜蜜兑现中' as const, updatedAt: nowIso }
        : o
    );
    const senderName = myRole === 'A' ? config.partnerAName : config.partnerBName;
    const itemSummary = target.items.map((i) => `「${i.name}」`).join('、');
    syncOrderChange(
      nextOrders,
      config,
      `${senderName} 接下了心意单`,
      `${senderName} · 心意券`,
      `已接下你的${itemSummary}，正在甜蜜准备中 ♡`
    );
    showToast('已接下心意单，正在甜蜜准备中 ♡');
  };

  const handleCompleteOrder = (orderId: string) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target || target.status === '已取消') return;
    const nowIso = new Date().toISOString();
    const isSelfClosing = !target.fromRole || target.fromRole === myRole;
    const nextOrders = orders.map((o) =>
      o.id === orderId
        ? {
            ...o,
            status: '已温柔兑现' as const,
            fulfilledAt: o.fulfilledAt || nowIso,
            fulfilledBy: o.fulfilledBy || myRole,
            ...(isSelfClosing ? { closedAt: o.closedAt || nowIso } : {}),
            updatedAt: nowIso,
          }
        : o
    );
    const senderName = myRole === 'A' ? config.partnerAName : config.partnerBName;
    const itemSummary = target.items.map((i) => `「${i.name}」`).join('、');
    syncOrderChange(
      nextOrders,
      config,
      `${senderName} 兑现了心意单`,
      isSelfClosing ? '' : `${senderName} · 心意券`,
      isSelfClosing ? '' : `已为你温柔兑现${itemSummary} ♡`
    );
    showToast(isSelfClosing ? '已标记兑现并完结此单 ✓' : '已温柔兑现完成 ♡');
  };

  const handleCloseOrder = (orderId: string) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return;
    const nowIso = new Date().toISOString();
    const nextOrders = orders.map((o) =>
      o.id === orderId
        ? {
            ...o,
            status:
              o.status === '已取消' ? ('已取消' as const) : ('已温柔兑现' as const),
            fulfilledAt: o.fulfilledAt || nowIso,
            closedAt: nowIso,
            updatedAt: nowIso,
          }
        : o
    );
    const senderName = myRole === 'A' ? config.partnerAName : config.partnerBName;
    syncOrderChange(nextOrders, config, `${senderName} 收下并关闭了心意单`);
    showToast('已关闭心意单并收入历史记录 ✓');
  };

  const handleWithdrawOrder = (orderId: string) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target || target.status !== '待TA接单') return;
    const nowIso = new Date().toISOString();
    const nextOrders = orders.map((o) =>
      o.id === orderId
        ? {
            ...o,
            status: '已取消' as const,
            closedAt: nowIso,
            updatedAt: nowIso,
          }
        : o
    );
    const nextConfig: CoupleSpaceConfig = {
      ...config,
      heartPoints: config.heartPoints + Math.max(0, target.totalHearts || 0),
    };
    const senderName = myRole === 'A' ? config.partnerAName : config.partnerBName;
    const itemSummary = target.items.map((i) => `「${i.name}」`).join('、');
    const isRequester = !target.fromRole || target.fromRole === myRole;
    syncOrderChange(
      nextOrders,
      nextConfig,
      `${senderName} 退回了心意单`,
      `${senderName} · 心意券`,
      isRequester
        ? `撤回了心意单${itemSummary}`
        : `暂缓退回了${itemSummary}${
            target.totalHearts > 0 ? `（已退还 ${target.totalHearts} 颗方糖）` : ''
          }`
    );
    showToast(
      target.totalHearts > 0
        ? `已取消并退回 ${target.totalHearts} 颗方糖 ✓`
        : '已撤回该笔心意单 ✓'
    );
  };

  const handleDeleteOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    setConfig((prev) => ({
      ...prev,
      deletedIds: appendDeletedId(prev.deletedIds, orderId),
    }));
    showToast('已移出该笔心意记录');
  };

  const handleClearCompletedOrders = () => {
    const closedIds = orders
      .filter((o) => isOrderClosedForHistory(o))
      .map((o) => o.id);
    if (closedIds.length === 0) return;
    setOrders((prev) => prev.filter((o) => !closedIds.includes(o.id)));
    setConfig((prev) => {
      let nextDeleted = prev.deletedIds;
      for (const id of closedIds) {
        nextDeleted = appendDeletedId(nextDeleted, id);
      }
      return { ...prev, deletedIds: nextDeleted };
    });
    showToast(`已清理 ${closedIds.length} 条历史兑现记录 ✓`);
  };

  const handleCreateCustomCoupon = (draft: CustomCouponDraft) => {
    const res = createCustomMenuItem(menu, draft);
    setMenu(res.menu);
    const senderName = myRole === 'A' ? config.partnerAName : config.partnerBName;
    queuePartnerNotice(
      `${senderName} · 心意券`,
      `新增了一张定制心意券「${res.created.name}」`,
      `${senderName} 上架了新心意券`
    );
    showToast(
      `已上架专属卡券「${res.created.name}」（${
        res.created.heartCost === 0
          ? '0 方糖免费券'
          : `${res.created.heartCost} 方糖`
      }）✨`
    );
  };

  const handleUpdateCustomCoupon = (
    menuId: string,
    draft: Partial<CustomCouponDraft>
  ) => {
    const res = updateMenuItem(menu, menuId, draft);
    setMenu(res.menu);
    if (res.updated) {
      showToast(`已保存礼券「${res.updated.name}」的定制修改 ✨`);
    }
  };

  const handleDeleteCustomCoupon = (menuId: string) => {
    const res = deleteMenuItem(menu, menuId);
    setMenu(res.menu);
    setCart((prev) => prev.filter((c) => c.menuId !== menuId));
    setConfig((prev) => ({
      ...prev,
      deletedIds: appendDeletedId(prev.deletedIds, menuId),
    }));
    if (secondaryPage?.type === 'menu-detail' && secondaryPage.menuId === menuId) {
      closeSecondaryPage();
    }
    if (res.removed) {
      showToast(`已将礼券「${res.removed.name}」从心意屋下架`);
    }
  };

  // 4. Pet Handlers
  const handleInteractPet = (action: PetActionType) => {
    const check = validatePetInteraction(pet, action, config.heartPoints);
    if (!check.allowed) {
      showToast(check.reason || '当前无法进行该互动');
      return;
    }

    const prevLevel = pet.level;
    const {
      nextPet,
      sugarCost,
      evolved,
      previousStage,
      nextStage,
      dailyLimitReached,
    } = interactWithPet(pet, action);

    setPet(nextPet);
    if (sugarCost > 0) {
      setConfig((prev) => ({
        ...prev,
        heartPoints: Math.max(0, prev.heartPoints - sugarCost),
      }));
    }

    if (dailyLimitReached) {
      showToast(`今日该项经验已领满，${nextPet.name} 向你撒了个娇 ♡`);
    } else if (evolved) {
      setEvolutionEvent({
        fromStage: previousStage,
        toStage: nextStage,
        newLevel: nextPet.level,
        id: Date.now(),
      });
      showToast(
        `🎉 经验值达标！${nextPet.name} 自动触发进化阶段转换（Lv.${nextPet.level}）✨`
      );
    } else if (nextPet.level > prevLevel) {
      showToast(`恭喜！${nextPet.name} 升到了 Lv.${nextPet.level} 🎉`);
    } else if (action === 'feed') {
      showToast(
        `喂食成功！消耗 ${sugarCost} 颗方糖，饱食度提升至 ${nextPet.fullness}% 🍓`
      );
    } else if (action === 'warm_egg') {
      showToast(
        `注入爱意成功！消耗 ${sugarCost} 颗方糖，经验值大幅增加 ✨`
      );
    } else {
      showToast(`与 ${nextPet.name} 互动成功，经验值提升 ♡`);
    }
  };

  const handleFeedPetTreat = (treatId: PetTreatId) => {
    const prevLevel = pet.level;
    const {
      allowed,
      reason,
      nextPet,
      sugarCost,
      evolved,
      previousStage,
      nextStage,
      treatName,
    } = feedPetWithTreat(pet, treatId, config.heartPoints);

    if (!allowed) {
      showToast(reason || '方糖不足，无法投喂该甜品');
      return;
    }

    setPet(nextPet);
    if (sugarCost > 0) {
      setConfig((prev) => ({
        ...prev,
        heartPoints: Math.max(0, prev.heartPoints - sugarCost),
      }));
    }

    if (evolved) {
      setEvolutionEvent({
        fromStage: previousStage,
        toStage: nextStage,
        newLevel: nextPet.level,
        id: Date.now(),
      });
      showToast(
        `🎉 品尝「${treatName}」后经验满额！${nextPet.name} 进化为新形态（Lv.${nextPet.level}）✨`
      );
    } else if (nextPet.level > prevLevel) {
      showToast(`品尝「${treatName}」升到了 Lv.${nextPet.level} 🎉`);
    } else {
      showToast(
        `投喂「${treatName}」成功！消耗 ${sugarCost} 颗方糖，饱食度 ${nextPet.fullness}% 🍓`
      );
    }
  };

  const handleTouchPetBodyZone = (zone: PetBodyZone) => {
    const { nextPet, reactionTitle } = touchPetBodyZone(pet, zone);
    setPet(nextPet);
    showToast(`${reactionTitle} · 心情微升`);
  };

  const handleStartPetTravel = (destinationId: PetDestinationId) => {
    const { nextPet, destinationName } = startPetTravel(pet, destinationId);
    setPet(nextPet);
    showToast(`${nextPet.name} 背上小挎包前往「${destinationName}」散步寻宝啦 🎒`);
  };

  const handleCompletePetTravel = () => {
    const {
      nextPet,
      postcard,
      surpriseCandyNote,
      evolved,
      previousStage,
      nextStage,
    } = completePetTravel(pet);
    if (!postcard) return;
    setPet(nextPet);
    if (surpriseCandyNote) {
      setConfig((prev) => {
        const added = addSweetCandyNote(
          prev.candyNotes,
          prev.candyCount,
          surpriseCandyNote
        );
        return {
          ...prev,
          candyNotes: added.candyNotes,
          candyCount: added.candyCount,
        };
      });
    }
    if (evolved) {
      setEvolutionEvent({
        fromStage: previousStage,
        toStage: nextStage,
        newLevel: nextPet.level,
        id: Date.now(),
      });
    }
    showToast(
      `💌 ${nextPet.name} 归来！带回明信片《${postcard.title}》并捎回 1 张糖果纸条`
    );
  };

  const handleChangeAccessory = (accessory: PetAccessory) => {
    setPet((prev) => ({ ...prev, accessory }));
    showToast(`已为 ${pet.name} 更换新装扮 🎀`);
  };

  const handleChangePetNestTheme = (themeId: PetNestThemeId) => {
    const res = switchPetNestTheme(pet, themeId);
    if (!res.unlocked) {
      showToast(`「${res.themeName}」尚未解锁，继续陪伴升级即可开启 ✨`);
      return;
    }
    setPet(res.nextPet);
    showToast(`小窝已切换为「${res.themeName}」主题 🌸`);
  };

  const handleSelectPetSpecies = (speciesId: PetSpeciesId) => {
    const nextPet = selectPetSpecies(pet, speciesId);
    setPet(nextPet);
    showToast(`已切换萌宠伙伴为「${nextPet.breed} · ${nextPet.name}」 ✨`);
  };

  const handleSwitchPetStage = (targetStage: PetGrowthStage) => {
    const { nextPet, stageLabel, unlocked } = switchPetGrowthStage(
      pet,
      targetStage
    );
    if (!unlocked) {
      showToast(
        `「${stageLabel}」尚未解锁，请先通过喂食与互动攒满经验值自动进化吧 ✨`
      );
      return;
    }
    setPet(nextPet);
    showToast(`已切换至「${stageLabel}」形态 ♡`);
  };

  const handleClaimPetTask = (taskId: string) => {
    const {
      nextPet,
      evolved,
      previousStage,
      nextStage,
      claimedTaskTitle,
    } = claimPetDailyTask(pet, taskId);
    if (!claimedTaskTitle) return;
    setPet(nextPet);
    if (evolved) {
      setEvolutionEvent({
        fromStage: previousStage,
        toStage: nextStage,
        newLevel: nextPet.level,
        id: Date.now(),
      });
      showToast(
        `🎉 领取任务经验后达标！${nextPet.name} 自动进化到了新阶段 ✨`
      );
    } else {
      showToast(`已领取合养成长经验奖励 ✨`);
    }
  };

  const handleRenamePet = (newName: string) => {
    setPet((prev) => ({
      ...prev,
      name: newName,
      statusBubble: `新名字「${newName}」超好听，最喜欢你们啦 ♡`,
    }));
    showToast(`萌宠昵称已更新为「${newName}」 ♡`);
  };

  const handleAddPetDiaryNote = (text: string) => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    setPet((prev) => ({
      ...prev,
      diary: [
        {
          id: `d-${Date.now()}`,
          time: timeStr,
          text,
          intimacyDelta: 10,
        },
        ...prev.diary,
      ],
    }));
    showToast('已记入糯米布丁成长手记 ♡');
  };

  const handleDeletePetDiary = (entryId: string) => {
    setPet((prev) => ({
      ...prev,
      diary: prev.diary.filter((d) => d.id !== entryId),
    }));
    setConfig((prev) => ({
      ...prev,
      deletedIds: appendDeletedId(prev.deletedIds, entryId),
    }));
    showToast('已移出该条成长手记');
  };

  // 5. More View Handlers
  const handleUpdateAnniversaryDate = (
    date: string,
    title?: string,
    customAnniversaries?: CustomAnniversaryItem[],
    silent = false
  ) => {
    if (!date) return;
    const nextTitle = title?.trim() || config.anniversaryTitle || '相恋纪念';
    setConfig((prev) => ({
      ...prev,
      anniversaryDate: date,
      anniversaryTitle: nextTitle,
      ...(customAnniversaries ? { customAnniversaries } : {}),
    }));
    if (!silent) {
      showToast(`「${nextTitle}」已同步为 ${date} ✨`);
    }
  };

  const handleToggleSetting = (key: keyof CoupleSpaceConfig['settings']) => {
    setConfig((prev) => {
      const currentVal =
        key === 'soundAndHaptics'
          ? prev.settings.soundAndHaptics ?? true
          : Boolean(prev.settings[key]);
      const nextVal = !currentVal;
      if (key === 'soundAndHaptics') {
        setSoundAndHapticsEnabled(nextVal);
        if (nextVal) {
          playCandyChimeSound();
        }
      }
      return {
        ...prev,
        settings: {
          ...prev.settings,
          [key]: nextVal,
        },
      };
    });
  };

  const handleAddCandyNote = (newNote: Omit<SweetCandyNote, 'id'>) => {
    playCandyChimeSound();
    setConfig((prev) => {
      const res = addSweetCandyNote(prev.candyNotes, prev.candyCount, {
        ...newNote,
        unlocked: false,
      });
      return {
        ...prev,
        candyNotes: res.candyNotes,
        candyCount: res.candyCount,
      };
    });
    const particleId = Date.now();
    setFallingCandyParticle({
      id: particleId,
      author: newNote.author,
      flavor: newNote.flavor,
      content: newNote.content,
    });
    window.setTimeout(() => {
      setFallingCandyParticle((prev) =>
        prev?.id === particleId ? null : prev
      );
    }, 1350);
    showToast(`已将我们说过的话折成「${newNote.flavor}」小纸条塞进罐子 🍬`);
  };

  const handleQuickDropCandy = () => {
    const myAuthor =
      myRole === 'A' ? config.partnerAName : config.partnerBName;
    const quickPresets: Array<Omit<SweetCandyNote, 'id'>> = [
      {
        author: myAuthor,
        content: '你说“只要有你在身边，连等红灯的六十秒都很甜”。',
        flavor: '草莓粉',
        date: '刚刚封存 · 悄悄话',
        unlocked: false,
      },
      {
        author: myAuthor,
        content: '你说“以后每次路过花店，我都要给你带一束沾着露水的小苍兰”。',
        flavor: '奶油杏',
        date: '刚刚封存 · 晚安语',
        unlocked: false,
      },
    ];
    const picked =
      quickPresets[config.candyNotes.length % quickPresets.length] ||
      quickPresets[0];
    handleAddCandyNote(picked);
  };

  const handleUnlockCandyNote = (noteId: string): SweetCandyNote | null => {
    const res = unlockSweetCandyNote(
      config.candyNotes,
      noteId,
      config.heartPoints
    );
    if (!res.allowed || !res.unlockedNote) {
      showToast(res.reason || '方糖不足，无法拆开小纸条');
      return null;
    }

    playCandyChimeSound();
    setConfig((prev) => ({
      ...prev,
      candyNotes: res.candyNotes,
      heartPoints: Math.max(0, prev.heartPoints - res.sugarCost),
    }));

    if (res.sugarCost > 0) {
      showToast(`已消耗 ${res.sugarCost} 颗方糖，拆开一张情话小纸条 ♡`);
    } else {
      showToast('已展开这张永久解锁的情话小纸条 ♡');
    }
    return res.unlockedNote;
  };

  const handleShakeCandyJar = (excludeId?: string): SweetCandyNote | null => {
    const res = shakeSweetCandyJar(
      config.candyNotes,
      config.heartPoints,
      excludeId
    );
    if (!res.allowed || !res.drawnNote) {
      showToast(res.reason || '方糖不足，无法摇出小纸条');
      return null;
    }

    playCandyChimeSound();
    setConfig((prev) => ({
      ...prev,
      candyNotes: res.candyNotes,
      heartPoints: Math.max(0, prev.heartPoints - res.sugarCost),
    }));

    if (res.newlyUnlocked && res.sugarCost > 0) {
      showToast(`叮铃～消耗 ${res.sugarCost} 颗方糖摇出一张新情话小纸条 ♡`);
    } else {
      showToast('罐中纸条已全部拆封，为你免费重温一张甜蜜语录 ♡');
    }
    return res.drawnNote;
  };

  const handleDeleteCandyNote = (noteId: string) => {
    setConfig((prev) => {
      const nextNotes = prev.candyNotes.filter((n) => n.id !== noteId);
      return {
        ...prev,
        candyNotes: nextNotes,
        candyCount: nextNotes.length,
        deletedIds: appendDeletedId(prev.deletedIds, noteId),
      };
    });
    showToast('已将该纸条移出糖果罐');
  };

  const handleDrawCapsule = (drawn: BlindBoxItem) => {
    showToast(`抽中「${drawn.title}」，快去甜蜜兑现吧 🎲`);
  };

  const handleAddBlindBox = (newBox: Omit<BlindBoxItem, 'id'>) => {
    setConfig((prev) => ({
      ...prev,
      blindBoxes: [
        {
          ...newBox,
          id: `box-${Date.now()}`,
        },
        ...prev.blindBoxes,
      ],
    }));
    showToast('新盲盒已塞入扭蛋机 ✨');
  };

  const handleDeleteBlindBox = (boxId: string) => {
    setConfig((prev) => ({
      ...prev,
      blindBoxes: prev.blindBoxes.filter((b) => b.id !== boxId),
      deletedIds: appendDeletedId(prev.deletedIds, boxId),
    }));
    showToast('已将该盲盒移出扭蛋机');
  };

  const handleAnswerCoupleQA = (qaId: string, answerText: string) => {
    let earned = 0;
    let unlockedNow = false;
    pendingSummaryRef.current = '回答了默契灵魂一问 💞';
    setConfig((prev) => {
      const res = answerCoupleQA(prev.coupleQA, qaId, answerText, myRole);
      earned = res.rewardHearts;
      unlockedNow = res.unlockedNow;
      return {
        ...prev,
        coupleQA: res.coupleQA,
        heartPoints: prev.heartPoints + res.rewardHearts,
      };
    });
    showToast(
      earned > 0
        ? `双人默契答案已同步解锁（方糖 +${earned}）💞`
        : unlockedNow
        ? '双人默契答案已揭晓 💞'
        : '你的回答已加密封存，等待TA作答后揭晓 💌'
    );
  };

  const handleAddCoupleQuestion = (
    questionText: string,
    myAnswerText: string
  ) => {
    pendingSummaryRef.current = '发起了新的灵魂一问 ✨';
    setConfig((prev) => {
      const isCloud = cloudMode === 'ready';
      const aAns = isCloud
        ? myRole === 'A'
          ? myAnswerText
          : ''
        : '和你在一起的每一天，都是我最想珍藏的偏爱瞬间 ♡';
      const bAns = isCloud ? (myRole === 'B' ? myAnswerText : '') : myAnswerText;
      return {
        ...prev,
        coupleQA: [
          {
            id: `qa-${Date.now()}`,
            date: '刚刚发起 · 灵魂提问',
            question: questionText,
            partnerAAnswer: aAns,
            partnerBAnswer: bAns,
            unlocked: !isCloud,
          },
          ...prev.coupleQA,
        ],
      };
    });
    showToast(
      cloudMode === 'ready'
        ? '新灵魂提问已发送给TA，等TA作答即可双人揭晓 ✨'
        : '新灵魂提问已收录并同步 ✨'
    );
  };

  const handleDeleteCoupleQA = (qaId: string) => {
    setConfig((prev) => ({
      ...prev,
      coupleQA: prev.coupleQA.filter((q) => q.id !== qaId),
      deletedIds: appendDeletedId(prev.deletedIds, qaId),
    }));
    showToast('已移出该道默契问答');
  };

  const handleUnlockLetter = (id: string) => {
    playStampPressSound();
    playPageTurnSound();
    setConfig((prev) => ({
      ...prev,
      loveLetters: prev.loveLetters.map((l) =>
        l.id === id
          ? { ...l, opened: true, unlockDate: '刚刚拆封 · 已展信' }
          : l
      ),
    }));
    showToast('火漆已拆封，信笺缓缓展开 💌');
  };

  const handleAddLetter = (letter: {
    from: string;
    title: string;
    preview: string;
    unlockDate: string;
    opened?: boolean;
    waxSeal?: WaxSealStyle;
    paperTheme?: LetterPaperTheme;
    scheduledDate?: string;
  }) => {
    playStampPressSound();
    setConfig((prev) => ({
      ...prev,
      loveLetters: [
        {
          id: `letter-${Date.now()}`,
          from: letter.from,
          title: letter.title,
          preview: letter.preview,
          unlockDate: letter.unlockDate,
          opened: letter.opened ?? false,
          waxSeal: letter.waxSeal ?? 'strawberry',
          paperTheme: letter.paperTheme ?? 'cream_ruled',
          ...(letter.scheduledDate
            ? { scheduledDate: letter.scheduledDate }
            : {}),
        },
        ...prev.loveLetters,
      ],
      heartPoints: prev.heartPoints + 1,
    }));
    showToast('新情书已加盖火漆投递进信箱（方糖 +1）💌');
  };

  const handleDeleteLetter = (id: string) => {
    playPageTurnSound();
    setConfig((prev) => ({
      ...prev,
      loveLetters: prev.loveLetters.filter((l) => l.id !== id),
      deletedIds: appendDeletedId(prev.deletedIds, id),
    }));
    showToast('已将该时光信移出信箱');
  };

  const unreadPlansCount = plans.filter((p) => !p.completed).length;
  const { totalItems: cartCount } = calculateCartTotals(cart, menu);

  const renderSecondaryView = (route: SecondaryPageRoute) => {
    switch (route.type) {
      case 'calendar':
        return (
          <CalendarSecondaryView
            currentAnniversaryDate={config.anniversaryDate}
            currentAnniversaryTitle={config.anniversaryTitle}
            customAnniversaries={config.customAnniversaries}
            plans={plans}
            onSaveDate={handleUpdateAnniversaryDate}
            onClose={closeSecondaryPage}
          />
        );
      case 'plan-overview':
        return (
          <PlanView
            plans={plans}
            onTogglePlan={handleTogglePlan}
            onDeletePlan={handleDeletePlan}
            onOpenCreatePlan={() => {
              setReturnToPlanOverview(true);
              openSecondaryPage({ type: 'plan-create' });
            }}
            onOpenPlanDetail={(planId: string) => {
              setReturnToPlanOverview(true);
              openSecondaryPage({ type: 'plan-detail', planId });
            }}
          />
        );
      case 'memory-create':
        return (
          <MemoryCreateSecondaryView
            myAuthorName={
              myRole === 'A' ? config.partnerAName : config.partnerBName
            }
            onBack={closeSecondaryPage}
            onSaveMemory={handleAddMemory}
          />
        );
      case 'memory-detail': {
        const ordered = flattenOrderedMemories(memories);
        const found =
          ordered.find((m) => m.id === route.memoryId) || ordered[0] || memories[0];
        if (!found) return null;
        const currentIndex = ordered.findIndex((m) => m.id === found.id);
        const prevMemoryId =
          currentIndex > 0 ? ordered[currentIndex - 1].id : undefined;
        const nextMemoryId =
          currentIndex >= 0 && currentIndex < ordered.length - 1
            ? ordered[currentIndex + 1].id
            : undefined;
        return (
          <MemoryDetailSecondaryView
            memory={found}
            prevMemoryId={prevMemoryId}
            nextMemoryId={nextMemoryId}
            currentIndex={Math.max(0, currentIndex)}
            totalCount={ordered.length}
            myRole={myRole}
            partnerAName={config.partnerAName}
            partnerBName={config.partnerBName}
            onBack={closeSecondaryPage}
            onSelectMemory={(nextId) => {
              setSecondaryPage({ type: 'memory-detail', memoryId: nextId });
            }}
            onToggleLike={handleToggleLikeMemory}
            onUpdateMemoryCaption={handleUpdateMemoryCaption}
            onUpdateMemory={handleUpdateMemory}
            onDeleteMemory={handleDeleteMemory}
          />
        );
      }
      case 'plan-create':
        return (
          <PlanCreateSecondaryView
            partnerAName={config.partnerAName}
            partnerBName={config.partnerBName}
            onBack={closeSecondaryPage}
            onSavePlan={handleAddPlan}
          />
        );
      case 'plan-detail': {
        const found = plans.find((p) => p.id === route.planId) || plans[0];
        if (!found) return null;
        return (
          <PlanDetailSecondaryView
            plan={found}
            onBack={closeSecondaryPage}
            onTogglePlan={handleTogglePlan}
            onUpdatePlan={handleUpdatePlan}
            onDeletePlan={handleDeletePlan}
          />
        );
      }
      case 'menu-detail': {
        const found = menu.find((m) => m.id === route.menuId) || menu[0];
        if (!found) return null;
        const qty = cart.find((c) => c.menuId === found.id)?.quantity ?? 0;
        return (
          <MenuDetailSecondaryView
            item={found}
            quantity={qty}
            heartPoints={config.heartPoints}
            onBack={closeSecondaryPage}
            onAdd={handleAddToCart}
            onDecrease={handleDecreaseFromCart}
            onUpdateMenuItem={handleUpdateCustomCoupon}
            onDeleteMenuItem={handleDeleteCustomCoupon}
            onOpenKitchenOrders={() =>
              openSecondaryPage({ type: 'kitchen-orders' })
            }
          />
        );
      }
      case 'coupon-studio':
        return (
          <CouponStudioSecondaryView
            menu={menu}
            heartPoints={config.heartPoints}
            partnerAName={config.partnerAName}
            partnerBName={config.partnerBName}
            initialEditMenuId={route.editMenuId}
            onBack={closeSecondaryPage}
            onCreateCustomCoupon={handleCreateCustomCoupon}
            onUpdateCustomCoupon={handleUpdateCustomCoupon}
            onDeleteCustomCoupon={handleDeleteCustomCoupon}
          />
        );
      case 'kitchen-orders':
        return (
          <KitchenOrdersSecondaryView
            cart={cart}
            menu={menu}
            orders={orders}
            heartPoints={config.heartPoints}
            myRole={myRole}
            partnerAName={config.partnerAName}
            partnerBName={config.partnerBName}
            onBack={closeSecondaryPage}
            onSubmitOrder={handleSubmitOrder}
            onAcceptOrder={handleAcceptOrder}
            onCompleteOrder={handleCompleteOrder}
            onCloseOrder={handleCloseOrder}
            onWithdrawOrder={handleWithdrawOrder}
            onDeleteOrder={handleDeleteOrder}
            onClearCompletedOrders={handleClearCompletedOrders}
          />
        );
      case 'pet-diary':
        return (
          <PetDiarySecondaryView
            pet={pet}
            onBack={closeSecondaryPage}
            onAddPetDiaryNote={handleAddPetDiaryNote}
            onDeletePetDiary={handleDeletePetDiary}
          />
        );
      case 'savings-jar':
        return (
          <SavingsJarSecondaryView
            config={config}
            myRole={myRole}
            fallingCandyParticle={fallingCandyParticle}
            onBack={closeSecondaryPage}
            onAddCandyNote={handleAddCandyNote}
            onUnlockCandyNote={handleUnlockCandyNote}
            onShakeCandyJar={handleShakeCandyJar}
            onDeleteCandyNote={handleDeleteCandyNote}
          />
        );
      case 'blind-box':
        return (
          <BlindBoxSecondaryView
            blindBoxes={config.blindBoxes}
            onBack={closeSecondaryPage}
            onDrawCapsule={handleDrawCapsule}
            onAddBlindBox={handleAddBlindBox}
            onDeleteBlindBox={handleDeleteBlindBox}
          />
        );
      case 'couple-qa':
        return (
          <CoupleQASecondaryView
            qaList={config.coupleQA}
            myRole={myRole}
            partnerAName={config.partnerAName}
            partnerBName={config.partnerBName}
            onBack={closeSecondaryPage}
            onAnswerQA={handleAnswerCoupleQA}
            onAddQuestion={handleAddCoupleQuestion}
            onDeleteQA={handleDeleteCoupleQA}
          />
        );
      case 'love-letters':
        return (
          <LoveLettersSecondaryView
            letters={config.loveLetters}
            senderName={
              myRole === 'A' ? config.partnerAName : config.partnerBName
            }
            onBack={closeSecondaryPage}
            onUnlockLetter={handleUnlockLetter}
            onAddLetter={handleAddLetter}
            onDeleteLetter={handleDeleteLetter}
          />
        );
      case 'memory-starmap':
        return (
          <MemoryStarMapSecondaryView
            partnerAName={config.partnerAName}
            partnerBName={config.partnerBName}
            starMapRefreshTick={starMapRefreshTick}
            onShowToast={showToast}
          />
        );
    }
  };

  // Stable callback & derived prop references so React.memo on all 5 primary views & nav is 100% effective
  const stableSelectTab = useStableCallback(handleSelectTab);
  const stableCloseSecondaryPage = useStableCallback(closeSecondaryPage);
  const stableRenderSecondaryView = useStableCallback(renderSecondaryView);
  const stableOpenAvatarPicker = useStableCallback((r: PartnerRole) =>
    setAvatarModalRole(r)
  );
  const stableOpenCalendar = useStableCallback(() =>
    openSecondaryPage({ type: 'calendar' })
  );
  const stableOpenCreateMemory = useStableCallback(() =>
    openSecondaryPage({ type: 'memory-create' })
  );
  const stableOpenMemoryDetail = useStableCallback((memoryId: string) =>
    openSecondaryPage({ type: 'memory-detail', memoryId })
  );
  const stableOpenStarMap = useStableCallback(() =>
    openSecondaryPage({ type: 'memory-starmap' })
  );
  const stableOpenCouponStudio = useStableCallback((editMenuId?: string) =>
    openSecondaryPage({ type: 'coupon-studio', editMenuId })
  );
  const stableOpenMenuDetail = useStableCallback((menuId: string) =>
    openSecondaryPage({ type: 'menu-detail', menuId })
  );
  const stableOpenKitchenOrders = useStableCallback(() =>
    openSecondaryPage({ type: 'kitchen-orders' })
  );
  const stableDismissEvolution = useStableCallback(() =>
    setEvolutionEvent(null)
  );
  const stableOpenPetDiary = useStableCallback(() =>
    openSecondaryPage({ type: 'pet-diary' })
  );
  const stableOpenPlanOverview = useStableCallback(() => {
    setReturnToPlanOverview(false);
    openSecondaryPage({ type: 'plan-overview' });
  });
  const stableOpenSavingsJar = useStableCallback(() =>
    openSecondaryPage({ type: 'savings-jar' })
  );
  const stableOpenBlindBox = useStableCallback(() =>
    openSecondaryPage({ type: 'blind-box' })
  );
  const stableOpenCoupleQA = useStableCallback(() =>
    openSecondaryPage({ type: 'couple-qa' })
  );
  const stableOpenLoveLetters = useStableCallback(() =>
    openSecondaryPage({ type: 'love-letters' })
  );
  const stableManualSync = useStableCallback(async () => {
    if (cloudMode === 'ready') {
      const remote = await fetchCloudState();
      if (remote?.state) {
        cloudRevRef.current = remote.rev;
        const remoteJson = JSON.stringify(remote.state);
        lastSyncedJsonRef.current = remoteJson;
        applyCloudSnapshot(remote.state, remote.rev, remoteJson);
      }
    }
    triggerBreathingSync(450, true);
  });

  // HomeView stable handlers
  const stableQuickPing = useStableCallback(handleQuickPing);
  const stableDismissQuickPing = useStableCallback(handleDismissQuickPing);
  const stableUpdateMoodSticker = useStableCallback(handleUpdateMoodSticker);
  const stableCreateCustomMoodPreset = useStableCallback(
    handleCreateCustomMoodPreset
  );
  const stableDeleteCustomMoodPreset = useStableCallback(
    handleDeleteCustomMoodPreset
  );
  const stableRespondPartnerMood = useStableCallback(handleRespondPartnerMood);
  const stableToggleLikeMemory = useStableCallback(handleToggleLikeMemory);
  const stableDeleteMemory = useStableCallback(handleDeleteMemory);
  const stableUpdateHeroCover = useStableCallback(handleUpdateHeroCover);

  // ChatView stable handlers
  const stableSendChatMessage = useStableCallback(handleSendChatMessage);
  const stableRefreshChat = useStableCallback(handleRefreshChat);

  // OrderView stable handlers
  const stableAddToCart = useStableCallback(handleAddToCart);
  const stableDecreaseFromCart = useStableCallback(handleDecreaseFromCart);
  const stableSubmitOrder = useStableCallback(handleSubmitOrder);
  const stableAcceptOrder = useStableCallback(handleAcceptOrder);
  const stableCompleteOrder = useStableCallback(handleCompleteOrder);
  const stableCloseOrder = useStableCallback(handleCloseOrder);
  const stableWithdrawOrder = useStableCallback(handleWithdrawOrder);
  const stableDeleteCustomCoupon = useStableCallback(handleDeleteCustomCoupon);

  // PetView stable handlers
  const stableInteractPet = useStableCallback(handleInteractPet);
  const stableFeedPetTreat = useStableCallback(handleFeedPetTreat);
  const stableTouchPetBodyZone = useStableCallback(handleTouchPetBodyZone);
  const stableStartPetTravel = useStableCallback(handleStartPetTravel);
  const stableCompletePetTravel = useStableCallback(handleCompletePetTravel);
  const stableChangeAccessory = useStableCallback(handleChangeAccessory);
  const stableChangePetNestTheme = useStableCallback(handleChangePetNestTheme);
  const stableSelectPetSpecies = useStableCallback(handleSelectPetSpecies);
  const stableSwitchPetStage = useStableCallback(handleSwitchPetStage);
  const stableClaimPetTask = useStableCallback(handleClaimPetTask);
  const stableRenamePet = useStableCallback(handleRenamePet);

  // MoreView stable handlers
  const stableResetDeviceBinding = useStableCallback(handleResetDeviceBinding);
  const stableShowToast = useStableCallback(showToast);
  const stableUpdatePartnerNames = useStableCallback(handleUpdatePartnerNames);
  const stableChangePasscode = useStableCallback(handleChangePasscode);
  const stableLockSpace = useStableCallback(handleLockSpace);
  const stableToggleSetting = useStableCallback(handleToggleSetting);
  const stableQuickDropCandy = useStableCallback(handleQuickDropCandy);
  const stableCheckAppVersion = useStableCallback(handleCheckAppVersion);

  // Site-wide Festival & Anniversary Celebration System (Automatic date-only activation)
  const [festivalTodayStr, setFestivalTodayStr] = useState<string>(() =>
    getTodayDateString()
  );
  const [festivalBurstTick, setFestivalBurstTick] = useState<number>(0);

  useEffect(() => {
    // Clean up any legacy preview override saved in localStorage
    try {
      window.localStorage.removeItem(FESTIVAL_OVERRIDE_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    const syncDate = () => {
      const latest = getTodayDateString();
      setFestivalTodayStr((prev) => (prev === latest ? prev : latest));
    };
    const iv = window.setInterval(syncDate, 30_000);
    window.addEventListener('visibilitychange', syncDate);
    window.addEventListener('focus', syncDate);
    return () => {
      window.clearInterval(iv);
      window.removeEventListener('visibilitychange', syncDate);
      window.removeEventListener('focus', syncDate);
    };
  }, []);

  const activeFestival = useMemo(
    () =>
      resolveActiveFestivalState({
        anniversaryDate: config.anniversaryDate,
        nowDateStr: festivalTodayStr,
        customAnniversaries: config.customAnniversaries,
        overrideMode: 'auto',
        partnerAName: config.partnerAName,
        partnerBName: config.partnerBName,
      }),
    [
      config.anniversaryDate,
      festivalTodayStr,
      config.customAnniversaries,
      config.partnerAName,
      config.partnerBName,
    ]
  );

  const stableTriggerFestivalBurst = useStableCallback(() => {
    setFestivalBurstTick((n) => n + 1);
  });

  const homeOnlineRoles = useMemo(
    () => (cloudMode === 'ready' ? onlineRoles : undefined),
    [cloudMode, onlineRoles]
  );
  const pendingOrdersCount = useMemo(
    () => orders.filter((o) => isOrderAwaitingMyFulfillment(o, myRole)).length,
    [orders, myRole]
  );

  if (cloudMode === 'locked') {
    return (
      <CoupleUnlockGate
        defaultRole={myRole}
        partnerAName={config.partnerAName}
        partnerBName={config.partnerBName}
        onUnlock={handleUnlockSpace}
      />
    );
  }

  const secondaryPageKey = getSecondaryShellKey(secondaryPage);

  return (
    <div
      data-festival={activeFestival.theme || undefined}
      className="mobile-stage-backdrop"
    >
      <div
        data-festival={activeFestival.theme || undefined}
        className="mobile-app-frame creamy-canvas"
      >
        {/* Bespoke Top Atmospheric Scenery Layer (Starry Sky + Lanterns / Gold Arch / Bunting / Sakura Bough) */}
        <FestivalStageBackdrop theme={activeFestival.theme} />

        {/* Site-Wide Transient Firework/Petal Burst & Opening Keepsake Card */}
        <FestivalOverlay
          festival={activeFestival}
          burstTick={festivalBurstTick}
          cardTick={0}
        />

        {/* Subtle Floating Toast (Above Secondary Sheet & Modals) */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              key="floating-toast"
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="fixed left-1/2 -translate-x-1/2 z-[60] px-4 py-2 rounded-full bg-[#FFFDF8]/95 hairline-frame text-[#9E3E51] typo-label-md flex items-center gap-1.5 whitespace-nowrap"
              style={{
                top: 'calc(var(--safe-top, 0px) + 16px)',
                boxShadow: 'var(--shadow-floating)',
              }}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FF6584]" />
              <span>{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Base Primary Stage: Static class & zero aria-hidden churn so opening/closing sheets triggers 0ms layout/a11y rebuild */}
        <div
          ref={baseStageRef}
          className="relative w-full h-full z-[2]"
        >
          {isLoadingView && (
            <div
              className="absolute inset-0 z-10 overflow-y-auto px-5 pb-32"
              style={{
                paddingTop: 'calc(var(--safe-top, 0px) + 20px)',
              }}
            >
              <CreamyBreathingLoader tab={activeTab} />
            </div>
          )}

          <main className={isLoadingView ? 'hidden' : 'relative w-full h-full'}>
            <div
              ref={(el) => {
                tabPaneRefs.current.home = el;
              }}
              data-tab-scroller="true"
              data-tab-dir={activeTab === 'home' ? tabDirection : undefined}
              className={`creamy-tab-panel creamy-scrollbar ${
                activeTab === 'home' ? 'is-active' : ''
              }`}
            >
              <div data-tab-stage-inner="true">
                <HomeView
                  config={config}
                  memories={memories}
                  myRole={myRole}
                  onlineRoles={homeOnlineRoles}
                  onQuickPing={stableQuickPing}
                  onDismissQuickPing={stableDismissQuickPing}
                  onUpdateMoodSticker={stableUpdateMoodSticker}
                  onCreateCustomMoodPreset={stableCreateCustomMoodPreset}
                  onDeleteCustomMoodPreset={stableDeleteCustomMoodPreset}
                  onRespondPartnerMood={stableRespondPartnerMood}
                  onToggleLikeMemory={stableToggleLikeMemory}
                  onDeleteMemory={stableDeleteMemory}
                  onOpenCalendar={stableOpenCalendar}
                  onOpenCreateMemory={stableOpenCreateMemory}
                  onOpenMemoryDetail={stableOpenMemoryDetail}
                  onOpenAvatarPicker={stableOpenAvatarPicker}
                  onUpdateHeroCover={stableUpdateHeroCover}
                  festival={activeFestival}
                  onTriggerFestivalBurst={stableTriggerFestivalBurst}
                />
              </div>
            </div>

            {visitedTabs.has('chat') && (
              <div
                ref={(el) => {
                  tabPaneRefs.current.chat = el;
                }}
                data-tab-scroller="true"
                data-tab-dir={activeTab === 'chat' ? tabDirection : undefined}
                className={`creamy-tab-panel creamy-scrollbar ${
                  activeTab === 'chat' ? 'is-active' : ''
                }`}
              >
                <ChatView
                  config={config}
                  myRole={myRole}
                  isActive={
                    activeTab === 'chat' &&
                    !secondaryPage &&
                    !isLoadingView
                  }
                  cloudConnected={cloudMode === 'ready'}
                  onlineRoles={onlineRoles}
                  aiConfigured={chatAiConfigured}
                  aiOnline={chatAiOnline}
                  aiTyping={chatAiTyping}
                  aiMode={chatAiMode}
                  messages={chatMessages}
                  onSendMessage={stableSendChatMessage}
                  isLoadingHistory={isLoadingChat}
                  onRefreshHistory={stableRefreshChat}
                  onOpenAvatarPicker={stableOpenAvatarPicker}
                  onOpenStarMap={stableOpenStarMap}
                  festival={activeFestival}
                  onTriggerFestivalBurst={stableTriggerFestivalBurst}
                />
              </div>
            )}

            {visitedTabs.has('order') && (
              <div
                ref={(el) => {
                  tabPaneRefs.current.order = el;
                }}
                data-tab-scroller="true"
                data-tab-dir={activeTab === 'order' ? tabDirection : undefined}
                className={`creamy-tab-panel creamy-scrollbar ${
                  activeTab === 'order' ? 'is-active' : ''
                }`}
              >
                <div data-tab-stage-inner="true">
                  <OrderView
                    menu={menu}
                    cart={cart}
                    orders={orders}
                    heartPoints={config.heartPoints}
                    myRole={myRole}
                    partnerAName={config.partnerAName}
                    partnerBName={config.partnerBName}
                    onAddToCart={stableAddToCart}
                    onDecreaseFromCart={stableDecreaseFromCart}
                    onSubmitOrder={stableSubmitOrder}
                    onAcceptOrder={stableAcceptOrder}
                    onCompleteOrder={stableCompleteOrder}
                    onCloseOrder={stableCloseOrder}
                    onWithdrawOrder={stableWithdrawOrder}
                    onDeleteCoupon={stableDeleteCustomCoupon}
                    onOpenCouponStudio={stableOpenCouponStudio}
                    onOpenMenuDetail={stableOpenMenuDetail}
                    onOpenKitchenOrders={stableOpenKitchenOrders}
                    festival={activeFestival}
                  />
                </div>
              </div>
            )}

            {visitedTabs.has('pet') && (
              <div
                ref={(el) => {
                  tabPaneRefs.current.pet = el;
                }}
                data-tab-scroller="true"
                data-tab-dir={activeTab === 'pet' ? tabDirection : undefined}
                className={`creamy-tab-panel creamy-scrollbar ${
                  activeTab === 'pet' ? 'is-active' : ''
                }`}
              >
                <div data-tab-stage-inner="true">
                  <PetView
                    pet={pet}
                    heartPoints={config.heartPoints}
                    evolutionEvent={evolutionEvent}
                    onDismissEvolution={stableDismissEvolution}
                    onInteractPet={stableInteractPet}
                    onFeedTreat={stableFeedPetTreat}
                    onTouchBodyZone={stableTouchPetBodyZone}
                    onStartTravel={stableStartPetTravel}
                    onCompleteTravel={stableCompletePetTravel}
                    onChangeAccessory={stableChangeAccessory}
                    onChangeNestTheme={stableChangePetNestTheme}
                    onSelectSpecies={stableSelectPetSpecies}
                    onSwitchStage={stableSwitchPetStage}
                    onClaimTask={stableClaimPetTask}
                    onRenamePet={stableRenamePet}
                    onOpenPetDiary={stableOpenPetDiary}
                    festival={activeFestival}
                  />
                </div>
              </div>
            )}

            {visitedTabs.has('more') && (
              <div
                ref={(el) => {
                  tabPaneRefs.current.more = el;
                }}
                data-tab-scroller="true"
                data-tab-dir={activeTab === 'more' ? tabDirection : undefined}
                className={`creamy-tab-panel creamy-scrollbar ${
                  activeTab === 'more' ? 'is-active' : ''
                }`}
              >
                <div data-tab-stage-inner="true">
                  <MoreView
                    config={config}
                    myRole={myRole}
                    cloudConnected={cloudMode === 'ready'}
                    onlineRoles={onlineRoles}
                    isSyncing={isLoadingView}
                    onSync={stableManualSync}
                    onResetDeviceBinding={stableResetDeviceBinding}
                    onShowToast={stableShowToast}
                    onUpdatePartnerNames={stableUpdatePartnerNames}
                    onOpenAvatarPicker={stableOpenAvatarPicker}
                    onChangePasscode={
                      cloudMode === 'ready'
                        ? stableChangePasscode
                        : undefined
                    }
                    onLockSpace={
                      cloudMode === 'ready' ? stableLockSpace : undefined
                    }
                    onOpenCalendar={stableOpenCalendar}
                    onOpenPlanOverview={stableOpenPlanOverview}
                    plansCount={plans.length}
                    pendingPlansCount={unreadPlansCount}
                    onOpenSavingsJar={stableOpenSavingsJar}
                    onOpenBlindBox={stableOpenBlindBox}
                    onOpenCoupleQA={stableOpenCoupleQA}
                    onOpenLoveLetters={stableOpenLoveLetters}
                    onToggleSetting={stableToggleSetting}
                    onQuickDropCandy={stableQuickDropCandy}
                    onCheckAppVersion={stableCheckAppVersion}
                    currentVersionName={CURRENT_APP_VERSION}
                    activeFestival={activeFestival}
                    isActive={activeTab === 'more' && !secondaryPage}
                  />
                </div>
              </div>
            )}
          </main>
        </div>

        {/* Bottom Liquid Glass Navigation Bar (Naturally underneath z-[45] SecondarySheetLayer) */}
        <LiquidGlassNav
          activeTab={activeTab}
          onSelectTab={stableSelectTab}
          unreadChatCount={unreadChatCount}
          pendingOrdersCount={pendingOrdersCount}
          cartCount={cartCount}
          petMood={pet.mood}
          festivalCrest={activeFestival.navCrest}
          festivalTheme={activeFestival.theme}
        />

        {/* 120Hz Native Push/Pop & Edge-Swipe-Back Secondary Sheet Stack */}
        <SecondarySheetLayer
          route={isLoadingView ? null : secondaryPage}
          routeKey={secondaryPageKey}
          activeTab={activeTab}
          baseStageRef={baseStageRef}
          onClose={stableCloseSecondaryPage}
          renderContent={stableRenderSecondaryView}
          festivalTheme={activeFestival.theme}
        />

        {/* Change Avatar Modal */}
        {(hasOpenedAvatarModal || Boolean(avatarModalRole)) && (
          <Suspense fallback={null}>
            <AvatarPickerModal
              isOpen={Boolean(avatarModalRole)}
              role={avatarModalRole || 'A'}
              partnerName={
                avatarModalRole === 'A'
                  ? config.partnerAName
                  : config.partnerBName
              }
              currentAvatar={
                avatarModalRole === 'A'
                  ? config.partnerAAvatar
                  : config.partnerBAvatar
              }
              onClose={() => setAvatarModalRole(null)}
              onSaveAvatar={(newUrl) => {
                if (avatarModalRole) {
                  handleUpdatePartnerAvatar(avatarModalRole, newUrl);
                }
              }}
            />
          </Suspense>
        )}

        {/* In-App Latest Version / Update Modal */}
        {(hasOpenedVersionModal || Boolean(versionModalData)) && (
          <Suspense fallback={null}>
            <VersionUpdateModal
              isOpen={Boolean(versionModalData)}
              info={versionModalData}
              onClose={() => setVersionModalData(null)}
              onShowToast={stableShowToast}
            />
          </Suspense>
        )}
      </div>
    </div>
  );
}
