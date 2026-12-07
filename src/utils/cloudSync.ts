import {
  ChatMessageItem,
  ChatReplyQuote,
  CoupleCloudSnapshot,
  FishDiariesResponse,
  FishDiaryItem,
  PartnerRole,
  StarLayer,
  StarMapSnapshot,
  StarNodeItem,
} from '../types/creamy';
import { idbGet, idbSet, idbClearOutbox } from './idbStorage';

export interface AuthStatusResponse {
  cloudEnabled: boolean;
  authenticated: boolean;
  role?: PartnerRole;
  onlineRoles?: PartnerRole[];
}

export interface UnlockResponse {
  ok: boolean;
  error?: string;
  role?: PartnerRole;
  token?: string;
  state?: CoupleCloudSnapshot | null;
  rev?: number;
  onlineRoles?: PartnerRole[];
}

export interface CloudStateResponse {
  ok: boolean;
  notModified?: boolean;
  state?: CoupleCloudSnapshot | null;
  rev: number;
  updatedAt?: string | null;
  updatedBy?: string | null;
  noticeTitle?: string | null;
  noticeBody?: string | null;
  noticeRev?: number;
  noticeBy?: string | null;
  onlineRoles?: PartnerRole[];
}

export interface CloudStateMetaResponse {
  ok: boolean;
  rev: number;
  updatedAt?: string | null;
  updatedBy?: string | null;
  noticeTitle?: string | null;
  noticeBody?: string | null;
  noticeRev?: number;
  noticeBy?: string | null;
  onlineRoles?: PartnerRole[];
}

export interface SendChatMessageOptions {
  mentionAi?: boolean;
  audioDurationSec?: number;
  replyTo?: ChatReplyQuote;
}

const LOCAL_STATE_KEY = 'creamy_preview_state_v2';
const LOCAL_CHAT_KEY = 'creamy_preview_chat_v1';
const LOCAL_STARS_KEY = 'creamy_preview_stars_v1';
const LOCAL_DIARIES_KEY = 'creamy_preview_diaries_v1';

const NOW_MS = Date.now();
const TODAY_KEY = new Date(NOW_MS).toISOString().slice(0, 10);

const DEMO_CHAT_MESSAGES: ChatMessageItem[] = [
  {
    id: 'demo-msg-1',
    senderRole: 'A',
    type: 'text',
    content: '今天烤了草莓司康，下班回来刚好热乎乎的 🍓',
    createdAt: new Date(NOW_MS - 1000 * 60 * 35).toISOString(),
  },
  {
    id: 'demo-msg-2',
    senderRole: 'B',
    type: 'text',
    content: '耶！我要配焦糖布丁厚牛乳，已经在回家的路上了 ♡',
    createdAt: new Date(NOW_MS - 1000 * 60 * 28).toISOString(),
  },
  {
    id: 'demo-msg-3',
    senderRole: 'AI',
    type: 'text',
    content:
      '闻到香甜的奶油味啦 ✨ 记得留一块边角料给糯米布丁哟～（当前为纯前端界面预览模式）',
    createdAt: new Date(NOW_MS - 1000 * 60 * 22).toISOString(),
  },
];

const DEMO_STAR_NODES: StarNodeItem[] = [
  {
    id: 1,
    fact: '第一次一起去植物园温室拍胶片合照，午后的阳光像蜂蜜一样软',
    rawUserMsg: '今天去植物园温室拍了好多胶片合照！',
    rawAiReply: '听起来像电影里的温暖午后 ✨',
    speakerRole: 'both',
    layer: 'core',
    emotion: '心动',
    arousal: 0.92,
    tags: ['胶片', '约会'],
    stability: 0.96,
    recallCount: 6,
    pinned: true,
    brightness: 0.98,
    clarityPct: 98,
    dayKey: TODAY_KEY,
    dayLabel: '近期回忆',
    createdAt: NOW_MS - 1000 * 60 * 60 * 24 * 12,
    lastRecalledAt: NOW_MS - 1000 * 60 * 60 * 2,
  },
  {
    id: 2,
    fact: '约定好初冬一起去海边看橘子海日落，顺便吃热乎乎的烤红薯',
    rawUserMsg: '初冬我们去看海边日落吧！',
    rawAiReply: '橘子海与烤红薯太般配啦 🌅',
    speakerRole: 'both',
    layer: 'core',
    emotion: '开心',
    arousal: 0.88,
    tags: ['海边', '约定'],
    stability: 0.94,
    recallCount: 4,
    pinned: true,
    brightness: 0.94,
    clarityPct: 95,
    dayKey: TODAY_KEY,
    dayLabel: '近期回忆',
    createdAt: NOW_MS - 1000 * 60 * 60 * 24 * 6,
    lastRecalledAt: NOW_MS - 1000 * 60 * 60 * 5,
  },
  {
    id: 3,
    fact: '周末窝在沙发上烤了一盘焦糖可露丽与草莓司康，满屋都是黄油香',
    rawUserMsg: '刚刚烤好了草莓司康和可露丽！',
    rawAiReply: '香喷喷的周末下午茶 🍓',
    speakerRole: 'A',
    layer: 'episodic',
    emotion: '心动',
    arousal: 0.85,
    tags: ['烘焙', '日常'],
    stability: 0.86,
    recallCount: 3,
    pinned: false,
    brightness: 0.88,
    clarityPct: 90,
    dayKey: TODAY_KEY,
    dayLabel: '周末碎片',
    createdAt: NOW_MS - 1000 * 60 * 60 * 24 * 3,
    lastRecalledAt: NOW_MS - 1000 * 60 * 60 * 8,
  },
  {
    id: 4,
    fact: '小糯最喜欢三分糖焦糖布丁厚牛乳，阿泽每次都会悄悄多加一份布丁',
    rawUserMsg: '三分糖加双份布丁最幸福啦',
    rawAiReply: '悄悄偏爱的小细节已经记下来咯 ♡',
    speakerRole: 'B',
    layer: 'episodic',
    emotion: '撒娇',
    arousal: 0.82,
    tags: ['奶茶', '偏爱'],
    stability: 0.84,
    recallCount: 2,
    pinned: false,
    brightness: 0.85,
    clarityPct: 88,
    dayKey: TODAY_KEY,
    dayLabel: '甜蜜日常',
    createdAt: NOW_MS - 1000 * 60 * 60 * 24 * 1,
    lastRecalledAt: NOW_MS - 1000 * 60 * 60 * 1,
  },
];

const DEMO_DIARIES: FishDiaryItem[] = [
  {
    id: 1,
    dayKey: TODAY_KEY,
    title: '奶油香气与第 520 天的约定',
    content:
      '今天小屋里飘着草莓司康的香味，阿泽和小糯又在计划周末的胶片拍照之旅。每一件琐碎又温柔的小事，都被我悄悄收进了记忆星海里。',
    mood: '开心',
    createdAt: NOW_MS,
  },
];

function readDemoStars(): StarNodeItem[] {
  if (typeof window === 'undefined') return DEMO_STAR_NODES;
  try {
    const raw = window.localStorage.getItem(LOCAL_STARS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return DEMO_STAR_NODES;
}

function writeDemoStars(nodes: StarNodeItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_STARS_KEY, JSON.stringify(nodes));
  } catch {
    // ignore
  }
}

export function isCapacitorNative(): boolean {
  return false;
}

export function getServerBaseUrl(): string {
  return '';
}

export function setServerBaseUrl(_url: string): void {
  // Pure frontend preview mode
}

export function getAuthToken(): string {
  return '';
}

export function setAuthToken(_token?: string): void {
  // Pure frontend preview mode
}

export function getApiUrl(path: string): string {
  return path.startsWith('/') ? path : `/${path}`;
}

export function resolveMediaUrl(url?: string): string {
  return url || '';
}

export function resolveThumbnailUrl(url?: string): string {
  return url || '';
}

export function getAuthHeaders(
  customHeaders: Record<string, string> = {}
): Record<string, string> {
  return { ...customHeaders };
}

export async function fetchAuthStatus(): Promise<AuthStatusResponse> {
  return {
    cloudEnabled: false,
    authenticated: true,
    role: 'A',
    onlineRoles: ['A', 'B'],
  };
}

export async function unlockSpaceApi(
  _passcode: string,
  role: PartnerRole
): Promise<UnlockResponse> {
  return { ok: true, role, rev: 1, onlineRoles: ['A', 'B'] };
}

export async function switchRoleApi(_role: PartnerRole): Promise<boolean> {
  return true;
}

export async function changePasscodeApi(
  _currentPasscode: string,
  _newPasscode: string
): Promise<{ ok: boolean; error?: string }> {
  return { ok: false, error: '当前为纯前端演示预览版，不支持修改云端暗号' };
}

export async function logoutSpaceApi(): Promise<void> {
  // no-op in preview mode
}

export async function fetchCloudState(
  _ifNoneMatchRev?: number
): Promise<CloudStateResponse | null> {
  return null;
}

export async function fetchCloudStateMeta(): Promise<CloudStateMetaResponse | null> {
  return null;
}

export function isLocalSnapshotDirty(): boolean {
  return false;
}

export function getLocalCachedStateRev(): number {
  return 0;
}

export function setLocalCachedStateRev(_rev: number): void {
  // no-op
}

export function clearLocalCachedStateRev(): void {
  // no-op
}

export function getLocalCachedState(): CoupleCloudSnapshot | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LOCAL_STATE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CoupleCloudSnapshot;
  } catch {
    return null;
  }
}

export async function getOfflineCachedState(): Promise<CoupleCloudSnapshot | null> {
  const fromLs = getLocalCachedState();
  if (fromLs) return fromLs;
  try {
    const fromIdb = await idbGet<CoupleCloudSnapshot>(LOCAL_STATE_KEY);
    return fromIdb || null;
  } catch {
    return null;
  }
}

export function persistDirtyLocalSnapshot(state: CoupleCloudSnapshot): void {
  setLocalCachedState(state);
}

export function setLocalCachedState(
  state: CoupleCloudSnapshot,
  _rev?: number
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_STATE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
  void idbSet(LOCAL_STATE_KEY, state).catch(() => {});
}

export function getLocalCachedChatMessages(): ChatMessageItem[] {
  if (typeof window === 'undefined') return DEMO_CHAT_MESSAGES;
  try {
    const raw = window.localStorage.getItem(LOCAL_CHAT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return DEMO_CHAT_MESSAGES;
}

export async function getOfflineCachedChat(): Promise<ChatMessageItem[]> {
  return getLocalCachedChatMessages();
}

export function setLocalCachedChatMessages(messages: ChatMessageItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_CHAT_KEY, JSON.stringify(messages));
  } catch {
    // ignore
  }
}

export function clearLocalCachedChatMessages(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LOCAL_CHAT_KEY);
  } catch {
    // ignore
  }
}

export async function fetchChatMessages(
  _limit = 80,
  _before?: string
): Promise<{
  ok: boolean;
  aiConfigured?: boolean;
  aiOnline?: boolean;
  messages: ChatMessageItem[];
}> {
  return {
    ok: true,
    aiConfigured: true,
    aiOnline: true,
    messages: getLocalCachedChatMessages(),
  };
}

export async function sendChatMessage(
  content: string,
  type: 'text' | 'image' | 'poke' | 'audio' = 'text',
  mentionAiOrOptions: boolean | SendChatMessageOptions = false
): Promise<{ ok: boolean; message?: ChatMessageItem; error?: string }> {
  const opts: SendChatMessageOptions =
    typeof mentionAiOrOptions === 'boolean'
      ? { mentionAi: mentionAiOrOptions }
      : mentionAiOrOptions || {};
  const msg: ChatMessageItem = {
    id: `preview-msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    senderRole: 'A',
    type,
    content,
    mentionAi: opts.mentionAi,
    audioDurationSec: opts.audioDurationSec,
    replyTo: opts.replyTo,
    createdAt: new Date().toISOString(),
  };
  const next = [...getLocalCachedChatMessages(), msg];
  setLocalCachedChatMessages(next);
  return { ok: true, message: msg };
}

export async function uploadPhotoApi(dataUrl: string): Promise<string | null> {
  return dataUrl;
}

export async function uploadAudioApi(dataUrl: string): Promise<string | null> {
  return dataUrl;
}

export async function uploadVideoApi(
  blob: Blob
): Promise<{ ok: true; url: string; id: string } | { ok: false; error: string }> {
  if (!blob || blob.size < 16) {
    return { ok: false, error: '实况视频数据为空' };
  }
  const url = URL.createObjectURL(blob);
  return { ok: true, url, id: `preview-video-${Date.now()}` };
}

export async function sanitizeStatePhotos(
  state: CoupleCloudSnapshot
): Promise<CoupleCloudSnapshot> {
  return state;
}

export async function saveCloudState(
  state: CoupleCloudSnapshot,
  _clientId: string,
  _role: PartnerRole,
  _summary = '',
  _noticeTitle = '',
  _noticeBody = '',
  _baseRev?: number
): Promise<{
  ok: boolean;
  rev?: number;
  state?: CoupleCloudSnapshot;
  unauthorized?: boolean;
  conflict?: boolean;
  offlineQueued?: boolean;
  serverState?: CoupleCloudSnapshot;
}> {
  setLocalCachedState(state);
  return { ok: true, rev: 1, state };
}

export async function hasOfflineOutboxPending(): Promise<boolean> {
  return false;
}

export async function flushOfflineOutbox(
  _clientId: string,
  _role: PartnerRole
): Promise<{
  flushed: boolean;
  conflict?: boolean;
  rev?: number;
  serverState?: CoupleCloudSnapshot;
  state?: CoupleCloudSnapshot;
}> {
  await idbClearOutbox().catch(() => {});
  return { flushed: false };
}

export async function fetchStarMapApi(): Promise<StarMapSnapshot | null> {
  const nodes = readDemoStars();
  return {
    nodes,
    edges: [
      { source: 1, target: 2, weight: 0.9, relation: 'topic' },
      { source: 3, target: 4, weight: 0.85, relation: 'date' },
    ],
    stats: {
      totalStars: nodes.length,
      coreStars: nodes.filter((n) => n.pinned || n.layer === 'core').length,
      brightStars: nodes.filter((n) => !n.pinned && n.layer !== 'core').length,
      totalEdges: 2,
      avgClarity: 93,
    },
  };
}

export async function togglePinStarApi(
  id: number,
  pinned?: boolean
): Promise<{ ok: boolean; node?: StarNodeItem }> {
  const nodes = readDemoStars();
  const target = nodes.find((n) => n.id === id);
  if (!target) return { ok: false };
  const updated: StarNodeItem = {
    ...target,
    pinned: typeof pinned === 'boolean' ? pinned : !target.pinned,
  };
  writeDemoStars(nodes.map((n) => (n.id === id ? updated : n)));
  return { ok: true, node: updated };
}

export async function deleteStarApi(id: number): Promise<{ ok: boolean }> {
  const nodes = readDemoStars().filter((n) => n.id !== id);
  writeDemoStars(nodes);
  return { ok: true };
}

export async function createStarApi(payload: {
  fact: string;
  emotion?: string;
  pinned?: boolean;
  layer?: string;
  speakerRole?: string;
}): Promise<{ ok: boolean; node?: StarNodeItem; error?: string }> {
  const nodes = readDemoStars();
  const nextId = nodes.reduce((max, n) => Math.max(max, n.id), 0) + 1;
  const now = Date.now();
  const layer: StarLayer =
    payload.layer === 'core' ||
    payload.layer === 'episodic' ||
    payload.layer === 'fleeting'
      ? payload.layer
      : payload.pinned
      ? 'core'
      : 'episodic';
  const node: StarNodeItem = {
    id: nextId,
    fact: payload.fact,
    rawUserMsg: payload.fact,
    rawAiReply: '已为你点亮这颗星辰 ✨',
    speakerRole: (payload.speakerRole as StarNodeItem['speakerRole']) || 'both',
    layer,
    emotion: payload.emotion || '心动',
    arousal: 0.88,
    tags: ['演示星辰'],
    stability: 0.9,
    recallCount: 1,
    pinned: Boolean(payload.pinned),
    brightness: 0.95,
    clarityPct: 96,
    dayKey: new Date(now).toISOString().slice(0, 10),
    dayLabel: '今天',
    createdAt: now,
    lastRecalledAt: now,
  };
  writeDemoStars([node, ...nodes]);
  return { ok: true, node };
}

export async function updateStarApi(
  id: number,
  payload: {
    fact?: string;
    emotion?: string;
    pinned?: boolean;
    layer?: string;
    speakerRole?: string;
  }
): Promise<{ ok: boolean; node?: StarNodeItem; error?: string }> {
  const nodes = readDemoStars();
  const target = nodes.find((n) => n.id === id);
  if (!target) return { ok: false, error: '未找到该星辰' };
  const updated: StarNodeItem = {
    ...target,
    ...(payload.fact !== undefined ? { fact: payload.fact } : {}),
    ...(payload.emotion !== undefined ? { emotion: payload.emotion } : {}),
    ...(payload.pinned !== undefined ? { pinned: payload.pinned } : {}),
    ...(payload.layer === 'core' ||
    payload.layer === 'episodic' ||
    payload.layer === 'fleeting'
      ? { layer: payload.layer }
      : {}),
    ...(payload.speakerRole !== undefined
      ? { speakerRole: payload.speakerRole as StarNodeItem['speakerRole'] }
      : {}),
  };
  writeDemoStars(nodes.map((n) => (n.id === id ? updated : n)));
  return { ok: true, node: updated };
}

export async function fetchFishDiariesDataApi(): Promise<FishDiariesResponse> {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(LOCAL_DIARIES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return { diaries: parsed };
        }
      }
    } catch {
      // ignore
    }
  }
  return { diaries: DEMO_DIARIES };
}

export async function generateFishDiaryApi(): Promise<{
  ok: boolean;
  diary?: FishDiaryItem;
  error?: string;
}> {
  const current = (await fetchFishDiariesDataApi()).diaries;
  const now = Date.now();
  const diary: FishDiaryItem = {
    id: now,
    dayKey: new Date(now).toISOString().slice(0, 10),
    title: '今日份甜度记录 ✨',
    content:
      '演示预览模式下生成的一篇小日记：微风轻拂窗台，今日份奶油手账依旧元气满满！',
    mood: '开心',
    createdAt: now,
  };
  const next = [diary, ...current];
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(LOCAL_DIARIES_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  return { ok: true, diary };
}

export async function fetchFishDiariesApi(): Promise<FishDiaryItem[]> {
  const data = await fetchFishDiariesDataApi();
  return data.diaries;
}

export function subscribeCloudEvents(
  _role: PartnerRole,
  _handlers: {
    onConnected?: (info: {
      clientId: string;
      rev: number;
      noticeRev?: number;
      noticeBy?: string | null;
      noticeTitle?: string | null;
      noticeBody?: string | null;
      onlineRoles: PartnerRole[];
    }) => void;
    onSync: (payload: {
      rev: number;
      state: CoupleCloudSnapshot;
      clientId: string;
      role: PartnerRole;
      summary: string;
      noticeTitle?: string;
      noticeBody?: string;
      noticeRev?: number;
      updatedAt: string;
    }) => void;
    onPresence?: (onlineRoles: PartnerRole[]) => void;
    onChatMessage?: (message: ChatMessageItem) => void;
    onChatCleared?: () => void;
    onAiTyping?: (typing: boolean, mode?: 'typing' | 'speaking') => void;
    onStarMapUpdated?: () => void;
    onDisconnect?: () => void;
  }
): () => void {
  return () => {};
}
