import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Compass,
  Lock,
  MessageCircleHeart,
  RefreshCw,
  Sparkles,
  Star,
  Trash2,
  Unlock,
  BookOpen,
  Plus,
  Edit3,
  Shuffle,
  X,
  Check,
  PenLine,
} from 'lucide-react';
import {
  CoupleProfileData,
  FishDiaryItem,
  RollingSummaryData,
  StarEdgeItem,
  StarMapSnapshot,
  StarNodeItem,
} from '../../types/creamy';
import {
  createStarApi,
  deleteStarApi,
  fetchFishDiariesDataApi,
  fetchStarMapApi,
  generateFishDiaryApi,
  togglePinStarApi,
  updateStarApi,
} from '../../utils/cloudSync';
import {
  playCandyChimeSound,
  playStampPressSound,
  triggerHaptic,
} from '../../utils/creamySoundAndPhoto';

interface MemoryStarMapSecondaryViewProps {
  partnerAName: string;
  partnerBName: string;
  starMapRefreshTick?: number;
  onShowToast?: (msg: string) => void;
}

interface PositionedStar extends StarNodeItem {
  x: number;
  y: number;
}

const EMOTIONS_LIST = ['心动', '开心', '撒娇', '日常', '担心', '委屈'] as const;

const EMOTION_STYLES: Record<
  string,
  { core: string; glow: string; text: string; bg: string; border: string; emoji: string }
> = {
  心动: {
    core: '#FF8EB2',
    glow: 'rgba(255, 142, 178, 0.72)',
    text: 'text-[#D64572]',
    bg: 'bg-[#FFF0F5]',
    border: 'border-[#FFC7D8]',
    emoji: '💗',
  },
  开心: {
    core: '#FFD166',
    glow: 'rgba(255, 209, 102, 0.72)',
    text: 'text-[#B87314]',
    bg: 'bg-[#FFF9EB]',
    border: 'border-[#FFE2A8]',
    emoji: '✨',
  },
  撒娇: {
    core: '#FFB3D9',
    glow: 'rgba(255, 179, 217, 0.70)',
    text: 'text-[#C24B8C]',
    bg: 'bg-[#FFF3FA]',
    border: 'border-[#FFD1EA]',
    emoji: '🌸',
  },
  担心: {
    core: '#8EC9FF',
    glow: 'rgba(142, 201, 255, 0.70)',
    text: 'text-[#2E6DA4]',
    bg: 'bg-[#EFF7FF]',
    border: 'border-[#C4E1FF]',
    emoji: '🫧',
  },
  委屈: {
    core: '#CEAAFF',
    glow: 'rgba(206, 170, 255, 0.68)',
    text: 'text-[#6E44B5]',
    bg: 'bg-[#F6F0FF]',
    border: 'border-[#DFC9FF]',
    emoji: '🥺',
  },
  日常: {
    core: '#FFE3A8',
    glow: 'rgba(255, 227, 168, 0.64)',
    text: 'text-[#85664C]',
    bg: 'bg-[#FFFDF6]',
    border: 'border-[#F2E5CE]',
    emoji: '🌙',
  },
};

function getEmotionMeta(emotion: string) {
  return EMOTION_STYLES[emotion] || EMOTION_STYLES['日常'];
}

function cleanFactPrefix(text: string): string {
  return String(text || '')
    .replace(/^【[^】]+】\s*/, '')
    .replace(/^(?:牢大|哥哥|姐姐|对方|小美|雷霆|筱婷|小宇)\s*[:：]?\s*/, '')
    .trim();
}

function formatStarDate(ms: number): string {
  if (!ms) return '';
  try {
    const d = new Date(ms);
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mi = String(d.getMinutes()).padStart(2, '0');
    return `${mm}-${dd} ${hh}:${mi}`;
  } catch {
    return '';
  }
}

const STAGE_W = 680;
const STAGE_H = 500;

function computeConstellationLayout(
  nodes: StarNodeItem[],
  edges: StarEdgeItem[]
): PositionedStar[] {
  if (nodes.length === 0) return [];

  const cx = STAGE_W / 2;
  const cy = STAGE_H / 2;

  const sorted = [...nodes].sort((a, b) => {
    const rank = (n: StarNodeItem) => (n.pinned || n.layer === 'core' ? 0 : 1);
    return rank(a) - rank(b) || a.id - b.id;
  });

  const pos = sorted.map((n, idx) => {
    const goldenAngle = 2.39996323 * idx + (n.id % 7) * 0.23;
    const baseRadius = n.pinned || n.layer === 'core'
      ? 50 + (idx % 3) * 32
      : 110 + Math.sqrt(idx + 1) * 36;
    const r = Math.min(205, baseRadius);
    return {
      ...n,
      fact: cleanFactPrefix(n.fact),
      x: cx + Math.cos(goldenAngle) * r * 1.15,
      y: cy + Math.sin(goldenAngle) * r * 0.95,
    };
  });

  const idxById = new Map<number, number>();
  pos.forEach((p, i) => idxById.set(p.id, i));

  const iters = Math.min(36, Math.max(16, nodes.length * 2));
  for (let step = 0; step < iters; step++) {
    const dx = new Float64Array(pos.length);
    const dy = new Float64Array(pos.length);

    for (let i = 0; i < pos.length; i++) {
      for (let j = i + 1; j < pos.length; j++) {
        let vx = pos[i].x - pos[j].x;
        let vy = pos[i].y - pos[j].y;
        const distSq = vx * vx + vy * vy + 0.1;
        const minDist = 80;
        if (distSq < minDist * minDist) {
          const dist = Math.sqrt(distSq);
          const push = ((minDist - dist) / minDist) * 3.4;
          vx /= dist;
          vy /= dist;
          dx[i] += vx * push;
          dy[i] += vy * push;
          dx[j] -= vx * push;
          dy[j] -= vy * push;
        }
      }
    }

    for (const e of edges) {
      const ia = idxById.get(e.source);
      const ib = idxById.get(e.target);
      if (ia === undefined || ib === undefined) continue;
      const vx = pos[ib].x - pos[ia].x;
      const vy = pos[ib].y - pos[ia].y;
      const dist = Math.sqrt(vx * vx + vy * vy) + 0.1;
      const ideal = 120;
      if (dist > ideal) {
        const pull = ((dist - ideal) / dist) * 0.08 * Math.max(0.3, e.weight);
        dx[ia] += vx * pull;
        dy[ia] += vy * pull;
        dx[ib] -= vx * pull;
        dy[ib] -= vy * pull;
      }
    }

    for (let i = 0; i < pos.length; i++) {
      const grav = pos[i].pinned || pos[i].layer === 'core' ? 0.02 : 0.008;
      dx[i] += (cx - pos[i].x) * grav;
      dy[i] += (cy - pos[i].y) * grav;
      pos[i].x = Math.max(55, Math.min(STAGE_W - 55, pos[i].x + dx[i]));
      pos[i].y = Math.max(50, Math.min(STAGE_H - 50, pos[i].y + dy[i]));
    }
  }

  return pos;
}

const AMBIENT_DUST = Array.from({ length: 32 }, (_, i) => ({
  id: i,
  x: ((i * 179 + 37) % (STAGE_W - 40)) + 20,
  y: ((i * 131 + 23) % (STAGE_H - 40)) + 20,
  r: (i % 3) * 0.5 + 0.6,
  opacity: ((i * 31) % 40) / 100 + 0.12,
}));

export const MemoryStarMapSecondaryView: React.FC<
  MemoryStarMapSecondaryViewProps
> = ({ partnerAName, partnerBName, starMapRefreshTick = 0, onShowToast }) => {
  const [snapshot, setSnapshot] = useState<StarMapSnapshot>({
    nodes: [],
    edges: [],
    stats: { totalStars: 0, coreStars: 0, brightStars: 0, totalEdges: 0, avgClarity: 100 },
  });
  const [isLoading, setIsLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [isMutating, setIsMutating] = useState(false);
  const [activeTab, setActiveTab] = useState<'starmap' | 'diary'>('starmap');
  const [diaries, setDiaries] = useState<FishDiaryItem[]>([]);
  const [coupleProfile, setCoupleProfile] = useState<CoupleProfileData | null>(null);
  const [rollingSummary, setRollingSummary] = useState<RollingSummaryData | null>(null);
  const [isLoadingDiaries, setIsLoadingDiaries] = useState(false);
  const [isGeneratingDiary, setIsGeneratingDiary] = useState(false);

  // Modals for Manual Star CRUD
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newFact, setNewFact] = useState('');
  const [newEmotion, setNewEmotion] = useState('日常');
  const [newSpeakerRole, setNewSpeakerRole] = useState<'A' | 'B' | 'both'>('both');
  const [newIsCore, setNewIsCore] = useState(false);
  const [isSubmittingCreate, setIsSubmittingCreate] = useState(false);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editFact, setEditFact] = useState('');
  const [editEmotion, setEditEmotion] = useState('日常');
  const [editSpeakerRole, setEditSpeakerRole] = useState<'A' | 'B' | 'both'>('both');
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);

  const loadDiaries = useCallback(async () => {
    setIsLoadingDiaries(true);
    const data = await fetchFishDiariesDataApi();
    setDiaries(data.diaries);
    if (data.coupleProfile) setCoupleProfile(data.coupleProfile);
    if (data.rollingSummary) setRollingSummary(data.rollingSummary);
    setIsLoadingDiaries(false);
  }, []);

  useEffect(() => {
    void loadDiaries();
  }, [loadDiaries]);

  // Pan & Zoom
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  // Multi-touch tracking
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{
    dist: number;
    zoom: number;
    midX: number;
    midY: number;
    panX: number;
    panY: number;
  } | null>(null);
  const dragStartRef = useRef<{
    startX: number;
    startY: number;
    panX: number;
    panY: number;
    moved: boolean;
  }>({ startX: 0, startY: 0, panX: 0, panY: 0, moved: false });
  const lastTapRef = useRef<{ time: number; x: number; y: number }>({ time: 0, x: 0, y: 0 });

  const loadStarMap = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    const data = await fetchStarMapApi();
    if (data) {
      setSnapshot(data);
      setSelectedId((prev) => {
        if (prev !== null && data.nodes.some((n) => n.id === prev)) {
          return prev;
        }
        if (data.nodes.length > 0) {
          const sorted = [...data.nodes].sort((a, b) => b.createdAt - a.createdAt);
          return sorted[0].id;
        }
        return null;
      });
    }
    if (!silent) setIsLoading(false);
  }, []);

  useEffect(() => {
    void loadStarMap(false);
  }, [loadStarMap]);

  useEffect(() => {
    if (starMapRefreshTick > 0) {
      void loadStarMap(true);
    }
  }, [starMapRefreshTick, loadStarMap]);

  const positionedNodes = useMemo(
    () => computeConstellationLayout(snapshot.nodes, snapshot.edges),
    [snapshot.nodes, snapshot.edges]
  );

  const selectedStar = useMemo(
    () => positionedNodes.find((n) => n.id === selectedId) || null,
    [positionedNodes, selectedId]
  );

  const connectedNeighbors = useMemo(() => {
    if (!selectedStar) return [];
    const list: Array<{ star: PositionedStar; isTemporalOnly: boolean }> = [];
    for (const e of snapshot.edges) {
      const otherId =
        e.source === selectedStar.id
          ? e.target
          : e.target === selectedStar.id
          ? e.source
          : null;
      if (otherId === null) continue;
      const other = positionedNodes.find((p) => p.id === otherId);
      if (other && !list.some((x) => x.star.id === other.id)) {
        const rel = String(e.relation || '');
        const isTemporalOnly = rel.includes('同日星轨') || rel.includes('相近时刻');
        list.push({ star: other, isTemporalOnly });
      }
    }
    return list;
  }, [selectedStar, snapshot.edges, positionedNodes]);

  const connectedIdSet = useMemo(
    () => new Set(connectedNeighbors.map((x) => x.star.id)),
    [connectedNeighbors]
  );

  const focusOnStar = (star: PositionedStar) => {
    triggerHaptic(8);
    setSelectedId(star.id);
    setConfirmDeleteId(null);
    const dx = STAGE_W / 2 - star.x;
    const dy = STAGE_H / 2 - star.y;
    setPan({
      x: Math.max(-200, Math.min(200, dx * 0.75)),
      y: Math.max(-160, Math.min(160, dy * 0.75)),
    });
  };

  const handleRoamStar = () => {
    if (positionedNodes.length === 0) return;
    triggerHaptic(12);
    playCandyChimeSound();
    const candidateStars = positionedNodes.filter((n) => n.id !== selectedId);
    const pool = candidateStars.length > 0 ? candidateStars : positionedNodes;
    const randomStar = pool[Math.floor(Math.random() * pool.length)];
    focusOnStar(randomStar);
    onShowToast?.(`漫游至回忆：${cleanFactPrefix(randomStar.fact).slice(0, 10)}…`);
  };

  // Pointer event handlers with multi-touch pinch to zoom & double-tap to zoom
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const pointers = Array.from(activePointersRef.current.values());

    if (pointers.length === 2) {
      const dx = pointers[0].x - pointers[1].x;
      const dy = pointers[0].y - pointers[1].y;
      const dist = Math.hypot(dx, dy) || 1;
      pinchStartRef.current = {
        dist,
        zoom,
        midX: (pointers[0].x + pointers[1].x) / 2,
        midY: (pointers[0].y + pointers[1].y) / 2,
        panX: pan.x,
        panY: pan.y,
      };
    } else if (pointers.length === 1) {
      pinchStartRef.current = null;
      dragStartRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        panX: pan.x,
        panY: pan.y,
        moved: false,
      };

      const now = Date.now();
      const last = lastTapRef.current;
      if (now - last.time < 300 && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 24) {
        triggerHaptic(10);
        if (zoom > 1.25) {
          setZoom(1);
          setPan({ x: 0, y: 0 });
        } else {
          setZoom(1.6);
        }
        lastTapRef.current = { time: 0, x: 0, y: 0 };
        return;
      }
      lastTapRef.current = { time: now, x: e.clientX, y: e.clientY };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!activePointersRef.current.has(e.pointerId)) return;
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const pointers = Array.from(activePointersRef.current.values());

    if (pointers.length === 2 && pinchStartRef.current) {
      const dx = pointers[0].x - pointers[1].x;
      const dy = pointers[0].y - pointers[1].y;
      const dist = Math.hypot(dx, dy) || 1;
      const scale = dist / pinchStartRef.current.dist;
      const nextZoom = Math.max(0.7, Math.min(2.8, pinchStartRef.current.zoom * scale));
      setZoom(nextZoom);
      dragStartRef.current.moved = true;
    } else if (pointers.length === 1) {
      const dx = e.clientX - dragStartRef.current.startX;
      const dy = e.clientY - dragStartRef.current.startY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        dragStartRef.current.moved = true;
      }
      setPan({
        x: Math.max(-260, Math.min(260, dragStartRef.current.panX + dx)),
        y: Math.max(-200, Math.min(200, dragStartRef.current.panY + dy)),
      });
    }
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (activePointersRef.current.size === 1) {
      const [remaining] = Array.from(activePointersRef.current.values());
      dragStartRef.current = {
        startX: remaining.x,
        startY: remaining.y,
        panX: pan.x,
        panY: pan.y,
        moved: false,
      };
    }
  };

  const handleTogglePin = async (star: PositionedStar) => {
    if (isMutating) return;
    setIsMutating(true);
    triggerHaptic(12);
    const targetPin = !star.pinned;
    const res = await togglePinStarApi(star.id, targetPin);
    if (res.ok) {
      playStampPressSound();
      setSnapshot((prev) => ({
        ...prev,
        nodes: prev.nodes.map((n) =>
          n.id === star.id
            ? {
                ...n,
                pinned: targetPin,
                layer: targetPin ? 'core' : 'episodic',
                clarityPct: targetPin ? 100 : n.clarityPct,
              }
            : n
        ),
      }));
      onShowToast?.(targetPin ? '已设为永久恒星，记忆永不褪色 ♡' : '已解除恒星锁定');
    } else {
      onShowToast?.('锁定状态更新失败，请重试');
    }
    setIsMutating(false);
  };

  const handleDeleteStar = async (star: PositionedStar) => {
    if (isMutating) return;
    if (confirmDeleteId !== star.id) {
      triggerHaptic(10);
      setConfirmDeleteId(star.id);
      return;
    }
    setIsMutating(true);
    triggerHaptic(15);
    const res = await deleteStarApi(star.id);
    if (res.ok) {
      playStampPressSound();
      setSnapshot((prev) => {
        const nextNodes = prev.nodes.filter((n) => n.id !== star.id);
        const nextEdges = prev.edges.filter(
          (e) => e.source !== star.id && e.target !== star.id
        );
        return {
          ...prev,
          nodes: nextNodes,
          edges: nextEdges,
          stats: {
            ...prev.stats,
            totalStars: nextNodes.length,
          },
        };
      });
      setSelectedId(null);
      setConfirmDeleteId(null);
      onShowToast?.('该星辰已化作星尘散去');
    } else {
      onShowToast?.('抹去星辰失败，请重试');
    }
    setIsMutating(false);
  };

  const handleCreateStarSubmit = async () => {
    const trimmed = newFact.trim();
    if (!trimmed) {
      onShowToast?.('请输入要点亮的记忆内容哦');
      return;
    }
    setIsSubmittingCreate(true);
    triggerHaptic(10);
    const res = await createStarApi({
      fact: trimmed,
      emotion: newEmotion,
      speakerRole: newSpeakerRole,
      pinned: newIsCore,
    });
    if (res.ok && res.node) {
      playCandyChimeSound();
      setShowCreateModal(false);
      setNewFact('');
      setNewIsCore(false);
      onShowToast?.('✨ 新星辰已在星海中悄然点亮 ♡');
      void loadStarMap(true);
    } else {
      onShowToast?.(res.error || '点亮星辰失败，请稍后重试');
    }
    setIsSubmittingCreate(false);
  };

  const handleEditStarSubmit = async () => {
    if (!selectedStar) return;
    const trimmed = editFact.trim();
    if (!trimmed) {
      onShowToast?.('记忆内容不能为空哦');
      return;
    }
    setIsSubmittingEdit(true);
    triggerHaptic(10);
    const res = await updateStarApi(selectedStar.id, {
      fact: trimmed,
      emotion: editEmotion,
      speakerRole: editSpeakerRole,
    });
    if (res.ok && res.node) {
      playStampPressSound();
      setShowEditModal(false);
      onShowToast?.('记忆星辰已更新修改 ♡');
      void loadStarMap(true);
    } else {
      onShowToast?.(res.error || '修改记忆失败，请稍后重试');
    }
    setIsSubmittingEdit(false);
  };

  const handleGenerateDiary = async () => {
    if (isGeneratingDiary) return;
    setIsGeneratingDiary(true);
    triggerHaptic(10);
    const res = await generateFishDiaryApi();
    if (res.ok && res.diary) {
      playCandyChimeSound();
      setDiaries((prev) => [res.diary!, ...prev.filter((d) => d.id !== res.diary!.id)]);
      onShowToast?.('小鱼为你写好了一篇随笔手账 ♡');
      void loadStarMap(true);
    } else {
      onShowToast?.(res.error || '小鱼正在打瞌睡，稍后再试哦');
    }
    setIsGeneratingDiary(false);
  };

  const speakerLabel = (role: 'A' | 'B' | 'both') => {
    if (role === 'A') return partnerAName || '哥哥';
    if (role === 'B') return partnerBName || '姐姐';
    return '共同记忆';
  };

  return (
    <div className="space-y-3.5 select-none pb-8 animate-fadeIn">
      {/* 1. Top Header Bar: Title, Stats Pill, Action Buttons */}
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#FF7395] to-[#FFAAB8] flex items-center justify-center text-white shadow-xs shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-sm text-[#4A3E3D] truncate">
              小鱼记忆星图
            </h3>
            <p className="text-[0.6875rem] text-[#8C747B]">
              星辉凝聚 {snapshot.stats.totalStars} 颗 · 恒星 {snapshot.stats.coreStars} 颗
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Create Star Button */}
          {activeTab === 'starmap' && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic(8);
                setShowCreateModal(true);
              }}
              aria-label="点亮新星辰"
              className="h-8 px-3 rounded-full bg-gradient-to-r from-[#FF8EA3] to-[#FF6E8F] text-white text-xs font-semibold flex items-center gap-1 shadow-[0_4px_12px_rgba(255,110,143,0.32)] active:scale-95 transition-transform cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>点亮新星</span>
            </button>
          )}

          {/* Refresh Button */}
          <button
            type="button"
            onClick={() => {
              triggerHaptic(8);
              void loadStarMap(false);
              void loadDiaries();
            }}
            aria-label="刷新记忆"
            className="w-8 h-8 rounded-full bg-[#FFFDF9] border border-[#F0E0E6] text-[#9E3E51] flex items-center justify-center shrink-0 active:scale-90 transition-transform cursor-pointer shadow-2xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading || isLoadingDiaries ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Tab Switcher: StarMap vs Diary (120Hz Sliding Pill) */}
      <div className="relative grid grid-cols-2 p-1 bg-[#F5EBEF] rounded-2xl border border-[#EDD5DE] shadow-inner">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-1 inset-x-1"
        >
          <div
            style={{
              transform: `translate3d(${activeTab === 'diary' ? 100 : 0}%, 0, 0)`,
            }}
            className="h-full w-1/2 px-0.5 transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)]"
          >
            <div className="w-full h-full rounded-xl bg-white shadow-xs" />
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            triggerHaptic(6);
            setActiveTab('starmap');
          }}
          className={`relative z-10 py-1.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
            activeTab === 'starmap'
              ? 'text-[#9E3E51]'
              : 'text-[#8C747B] hover:text-[#5E474F]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-[#FF7395]" />
          <span>记忆星海</span>
          <span className="text-[0.625rem] px-1.5 py-0.2 rounded-full bg-[#FFF0F5] text-[#D64572]">
            {snapshot.nodes.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            triggerHaptic(6);
            setActiveTab('diary');
            void loadDiaries();
          }}
          className={`relative z-10 py-1.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
            activeTab === 'diary'
              ? 'text-[#9E3E51]'
              : 'text-[#8C747B] hover:text-[#5E474F]'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 text-[#6366F1]" />
          <span>小鱼日记</span>
          {diaries.length > 0 && (
            <span className="text-[0.625rem] px-1.5 py-0.2 rounded-full bg-[#EEF2FF] text-[#4F46E5]">
              {diaries.length}篇
            </span>
          )}
        </button>
      </div>

      {/* 2. Interactive Twilight Galaxy Canvas (StarMap Mode — instant zero-wait switch) */}
      {activeTab === 'starmap' && (
        <motion.div
          key="starmap-tab-pane"
          initial={false}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-4"
        >
          <section
            aria-label="小鱼记忆星海画布"
            data-no-swipe-back="true"
            className="relative rounded-[26px] overflow-hidden border border-[#DED1E8] shadow-[0_16px_36px_-12px_rgba(28,18,52,0.45)] select-none touch-none"
            style={{
              height: '370px',
              background: 'radial-gradient(circle at 50% 40%, #302256 0%, #1E1639 58%, #130E26 100%)',
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
          >
            {/* Top Right Reset View Button */}
            <button
              type="button"
              onClick={() => {
                triggerHaptic(6);
                setZoom(1);
                setPan({ x: 0, y: 0 });
              }}
              aria-label="复位星空视角"
              title="复位视角"
              className="absolute top-3 right-3 z-10 w-7 h-7 rounded-full bg-[#1F1A36]/78 hover:bg-[#2A2348]/88 border border-white/20 text-white flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
            >
              <Compass className="w-3.5 h-3.5" />
            </button>

            {/* Bottom Left Roam Memory Button */}
            <button
              type="button"
              onClick={handleRoamStar}
              aria-label="随机漫游回忆"
              title="随机漫游回忆"
              className="absolute bottom-3 left-3 z-10 px-2.5 py-1.5 rounded-full bg-[#1F1A36]/82 hover:bg-[#2A2348]/90 border border-white/25 text-white text-[0.6875rem] font-semibold flex items-center gap-1.5 cursor-pointer active:scale-95 transition-transform shadow-sm"
            >
              <Shuffle className="w-3 h-3 text-[#FFE29A]" />
              <span>漫游回忆</span>
            </button>

            {/* Bottom Right Minimalist Legend */}
            <div className="absolute bottom-3 right-3 z-10 pointer-events-none px-2.5 py-1 rounded-full bg-[#120E24]/78 text-[0.625rem] text-white/75 flex items-center gap-2 border border-white/12">
              <span className="flex items-center gap-1">🌸 同日星轨</span>
              <span className="text-white/35">•</span>
              <span className="flex items-center gap-1">✨ 话题共鸣</span>
            </div>

            {positionedNodes.length === 0 && !isLoading ? (
              <div className="w-full h-full flex flex-col items-center justify-center text-center px-6 text-white/80 space-y-2">
                <Sparkles className="w-6 h-6 text-[#FFE29A]" />
                <p className="text-sm font-medium">星海初醒，正在等待点亮第一颗星</p>
                <p className="text-xs text-white/55">
                  点击右上角「点亮新星」，或和小鱼聊天说「@小鱼 记住：xxx」即可点亮星辰 ♡
                </p>
              </div>
            ) : (
              <svg
                viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
                className="w-full h-full"
                preserveAspectRatio="xMidYMid meet"
              >
                <defs>
                  <radialGradient id="halo-pulse" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FFE8A3" stopOpacity="0.55" />
                    <stop offset="60%" stopColor="#FF9EB8" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#FF9EB8" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Orbit rings */}
                <g opacity="0.12" pointerEvents="none">
                  <ellipse cx={STAGE_W / 2} cy={STAGE_H / 2} rx={115} ry={88} fill="none" stroke="#E6D6FF" strokeDasharray="3 5" />
                  <ellipse cx={STAGE_W / 2} cy={STAGE_H / 2} rx={210} ry={160} fill="none" stroke="#E6D6FF" strokeDasharray="2 7" />
                </g>

                <g
                  transform={`translate(${STAGE_W / 2 + pan.x}, ${STAGE_H / 2 + pan.y}) scale(${zoom}) translate(${-STAGE_W / 2}, ${-STAGE_H / 2})`}
                  style={{
                    transition: dragStartRef.current.moved ? 'none' : 'transform 0.45s cubic-bezier(0.25, 1, 0.5, 1)',
                  }}
                >
                  {/* Stardust */}
                  {AMBIENT_DUST.map((d) => (
                    <circle key={`d-${d.id}`} cx={d.x} cy={d.y} r={d.r} fill="#FFF9EB" opacity={d.opacity} />
                  ))}

                  {/* Constellation Lines (Temporal trails + Topic trails) */}
                  {snapshot.edges.map((edge, idx) => {
                    const src = positionedNodes.find((n) => n.id === edge.source);
                    const dst = positionedNodes.find((n) => n.id === edge.target);
                    if (!src || !dst) return null;

                    const isLit = selectedId !== null && (edge.source === selectedId || edge.target === selectedId);
                    const rel = String(edge.relation || '');
                    const isTemporalTrail = rel.includes('同日星轨') || rel.includes('相近时刻');

                    return (
                      <line
                        key={`e-${idx}`}
                        x1={src.x}
                        y1={src.y}
                        x2={dst.x}
                        y2={dst.y}
                        stroke={
                          isLit
                            ? isTemporalTrail
                              ? '#FFB8D2'
                              : '#FFE29A'
                            : isTemporalTrail
                            ? '#E5A8C8'
                            : '#B8A6E6'
                        }
                        strokeWidth={isLit ? 1.8 : 0.9}
                        strokeDasharray={isLit ? (isTemporalTrail ? '4 3' : undefined) : '3 4'}
                        opacity={isLit ? 0.92 : selectedId !== null ? 0.14 : 0.34}
                      />
                    );
                  })}

                  {/* Star Nodes */}
                  {positionedNodes.map((star) => {
                    const isSelected = star.id === selectedId;
                    const isAssoc = connectedIdSet.has(star.id);
                    const isCore = star.pinned || star.layer === 'core';
                    const emo = getEmotionMeta(star.emotion);

                    const b = Math.max(0.12, Math.min(1, star.brightness));
                    const coreR = isCore ? 7.6 : 3.6 + b * 3.8;
                    const haloR = coreR * (isSelected ? 3.4 : isAssoc ? 2.6 : 2.0);
                    const opacity = isSelected ? 1 : isAssoc ? Math.max(0.85, b) : Math.max(0.25, 0.2 + b * 0.8);

                    const shortLabel = star.fact.slice(0, 8);

                    return (
                      <g
                        key={star.id}
                        transform={`translate(${star.x}, ${star.y})`}
                        style={{ cursor: 'pointer' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (dragStartRef.current.moved) return;
                          focusOnStar(star);
                        }}
                      >
                        <circle r={24} fill="transparent" />

                        {isSelected && (
                          <>
                            <circle r={haloR * 1.3} fill="url(#halo-pulse)" />
                            <circle r={coreR + 7} fill="none" stroke="#FFE5A3" strokeWidth={1.2} strokeDasharray="3 3" opacity={0.9} />
                          </>
                        )}

                        {isAssoc && !isSelected && (
                          <circle r={coreR + 5} fill="none" stroke="#FFD8E8" strokeWidth={0.9} opacity={0.7} />
                        )}

                        <circle r={haloR} fill={isCore ? '#FFE29A' : emo.core} opacity={opacity * (isCore ? 0.32 : 0.22 * b)} />

                        {isCore && (
                          <g opacity={0.9}>
                            <line x1={-coreR * 2} y1={0} x2={coreR * 2} y2={0} stroke="#FFF2C2" strokeWidth={1.2} />
                            <line x1={0} y1={-coreR * 2} x2={0} y2={coreR * 2} stroke="#FFF2C2" strokeWidth={1.2} />
                          </g>
                        )}

                        <circle r={coreR} fill={isCore ? '#FFE8A3' : emo.core} opacity={opacity} />
                        <circle r={Math.max(1.4, coreR * 0.46)} fill="#FFFFFF" opacity={Math.min(1, opacity + 0.15)} />

                        {/* Subtle glowing label for Core, Selected, or High-clarity stars */}
                        {(isSelected || isCore || star.clarityPct >= 75 || star.brightness >= 0.72) && (
                          <g pointerEvents="none" opacity={isSelected ? 1 : isCore ? 0.88 : 0.62}>
                            <text
                              x={0}
                              y={coreR + 13}
                              textAnchor="middle"
                              fill={isSelected ? '#FFF8E8' : isCore ? '#FFE8A3' : '#E6D6FF'}
                              fontSize={isSelected ? '11' : '9.5'}
                              fontWeight={isSelected ? '700' : '500'}
                              style={{
                                textShadow: isSelected
                                  ? '0 1px 6px rgba(10, 6, 24, 0.95), 0 0 10px rgba(255,200,220,0.5)'
                                  : '0 1px 4px rgba(10, 6, 24, 0.9)',
                              }}
                            >
                              {shortLabel}{star.fact.length > (isSelected ? 8 : 6) ? '…' : ''}
                            </text>
                          </g>
                        )}
                      </g>
                    );
                  })}
                </g>
              </svg>
            )}
          </section>

          {/* 3. Streamlined Clean Detail Card */}
          {selectedStar && (
            <section
              aria-label="记忆星辰详情"
              className="rounded-3xl bg-[#FFFDF9] border border-[#F3DEE5] p-4.5 shadow-[0_10px_26px_-8px_rgba(158,62,81,0.12)] space-y-3"
            >
              {/* Header Row: Subject Badge + Status/Emotion Tag + Date & Brightness */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-[#FFF2F5] text-[#C44A72] border border-[#FADCE5] shrink-0">
                    {speakerLabel(selectedStar.speakerRole)}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-semibold border shrink-0 ${
                      selectedStar.pinned
                        ? 'bg-[#FFF6DB] text-[#9A6412] border-[#F4D386]'
                        : `${getEmotionMeta(selectedStar.emotion).bg} ${getEmotionMeta(selectedStar.emotion).text} ${getEmotionMeta(selectedStar.emotion).border}`
                    }`}
                  >
                    {selectedStar.pinned ? '🌟 永久恒星' : `${getEmotionMeta(selectedStar.emotion).emoji} ${selectedStar.emotion}`}
                  </span>
                </div>
                <span className="text-[0.6875rem] text-[#9B898D] shrink-0">
                  光度 {selectedStar.clarityPct}% · {formatStarDate(selectedStar.createdAt)}
                </span>
              </div>

              {/* Distilled Memory Text */}
              <div className="py-0.5">
                <p className="text-[0.9375rem] font-semibold text-[#4A3E3D] leading-relaxed">
                  {cleanFactPrefix(selectedStar.fact)}
                </p>
              </div>

              {/* Original Dialogue */}
              {(selectedStar.rawUserMsg || selectedStar.rawAiReply) && (
                <div className="rounded-2xl bg-[#FFF9FA] border border-[#F5E2E8] p-3 space-y-2 text-xs">
                  <div className="flex items-center gap-1 text-[0.6875rem] font-semibold text-[#9E3E51] mb-1">
                    <MessageCircleHeart className="w-3.5 h-3.5 text-[#FF7395]" />
                    <span>那时的对话</span>
                  </div>
                  {selectedStar.rawUserMsg && (
                    <div className="rounded-xl bg-white border border-[#F3E2E7] px-2.5 py-1.5 text-[#4A3E3D] leading-relaxed">
                      <span className="font-semibold text-[#C44A72] mr-1">
                        {speakerLabel(selectedStar.speakerRole)}：
                      </span>
                      <span>{selectedStar.rawUserMsg}</span>
                    </div>
                  )}
                  {selectedStar.rawAiReply && (
                    <div className="rounded-xl bg-[#F4F9FF] border border-[#DCE9FA] px-2.5 py-1.5 text-[#3E5266] leading-relaxed">
                      <span className="font-semibold text-[#3C72A8] mr-1">
                        小鱼：
                      </span>
                      <span>{selectedStar.rawAiReply}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Connected Associative Stars */}
              {connectedNeighbors.length > 0 && (
                <div className="space-y-1.5 pt-0.5">
                  <div className="text-xs font-semibold text-[#7352C7] flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#8764E0]" />
                    <span>时空联想：</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {connectedNeighbors.map(({ star: nb, isTemporalOnly }) => (
                      <button
                        key={nb.id}
                        type="button"
                        onClick={() => focusOnStar(nb)}
                        className={`px-2.5 py-1 rounded-xl border text-xs active:scale-95 transition-transform cursor-pointer truncate max-w-[235px] ${
                          isTemporalOnly
                            ? 'bg-[#FFF4F8] hover:bg-[#FFE9F1] border-[#FAD5E3] text-[#9E3E62]'
                            : 'bg-[#F6F2FF] hover:bg-[#EDE5FF] border-[#DED2FF] text-[#523B8E]'
                        }`}
                      >
                        <span>
                          {isTemporalOnly ? '🌙 ' : '✨ '}
                          {cleanFactPrefix(nb.fact)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons: Pin / Edit / Delete */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() => void handleTogglePin(selectedStar)}
                  className={`flex-1 py-2.5 px-3 rounded-2xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition-all active:scale-97 cursor-pointer ${
                    selectedStar.pinned
                      ? 'bg-[#FFF8E6] border-[#F2D184] text-[#9A6412]'
                      : 'bg-gradient-to-r from-[#FF8A9E] to-[#FF6B8B] border-transparent text-white shadow-[0_6px_16px_-4px_rgba(255,107,139,0.4)]'
                  }`}
                >
                  {selectedStar.pinned ? (
                    <>
                      <Unlock className="w-3.5 h-3.5" />
                      <span>解除恒星锁定</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>设为永久恒星</span>
                    </>
                  )}
                </button>

                {/* Edit Button */}
                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() => {
                    triggerHaptic(8);
                    setEditFact(selectedStar.fact);
                    setEditEmotion(selectedStar.emotion);
                    setEditSpeakerRole(selectedStar.speakerRole);
                    setShowEditModal(true);
                  }}
                  className="py-2.5 px-3.5 rounded-2xl text-xs font-semibold flex items-center justify-center gap-1 border border-[#F0D5DE] bg-[#FFF5F8] text-[#9E3E51] transition-all active:scale-95 cursor-pointer shrink-0"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>编辑</span>
                </button>

                {/* Delete Button */}
                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() => void handleDeleteStar(selectedStar)}
                  className={`py-2.5 px-3.5 rounded-2xl text-xs font-semibold flex items-center justify-center gap-1 border transition-all active:scale-95 cursor-pointer shrink-0 ${
                    confirmDeleteId === selectedStar.id
                      ? 'bg-[#FF4D6D] border-[#FF4D6D] text-white'
                      : 'bg-[#FFF5F7] border-[#F4D8E0] text-[#B05C70]'
                  }`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{confirmDeleteId === selectedStar.id ? '确认抹去' : '抹去'}</span>
                </button>
              </div>
            </section>
          )}

          {/* 4. 星辰时光清单 (Timeline Stream, no capsule filter clutter) */}
          <section aria-label="星辰时光清单" className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#8C747B]">
                <Star className="w-3.5 h-3.5 text-[#FFB356]" />
                <span>星辰时光清单</span>
                <span className="text-[0.625rem] text-[#B09DA3]">({snapshot.nodes.length}颗记忆)</span>
              </div>
              <span className="text-[0.65625rem] text-[#A69399]">轻点卡片可聚焦星辰</span>
            </div>

            <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
              {positionedNodes.map((star) => {
                const isSel = star.id === selectedId;
                const emo = getEmotionMeta(star.emotion);
                const isCore = star.pinned || star.layer === 'core';
                return (
                  <div
                    key={star.id}
                    onClick={() => focusOnStar(star)}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer active:scale-98 ${
                      isSel
                        ? 'bg-[#FFF0F4] border-[#FFAEC4] shadow-xs'
                        : 'bg-[#FFFDF9] border-[#F2DEE4] hover:border-[#E8CBD4]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="px-1.5 py-0.2 rounded-md text-[0.625rem] font-semibold bg-[#FFF0F4] text-[#C44A72] border border-[#FADCE5] shrink-0">
                          {speakerLabel(star.speakerRole)}
                        </span>
                        <span className={`px-1.5 py-0.2 rounded-md text-[0.625rem] font-semibold border shrink-0 ${emo.bg} ${emo.text} ${emo.border}`}>
                          {isCore ? '🌟 永久' : `${emo.emoji} ${star.emotion}`}
                        </span>
                        <span className="text-[0.71875rem] font-semibold text-[#4A3E3D] truncate">
                          {cleanFactPrefix(star.fact)}
                        </span>
                      </div>
                      <span className="text-[0.625rem] text-[#A69399] shrink-0">
                        {formatStarDate(star.createdAt).slice(0, 5)}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B5A5F] line-clamp-2 leading-relaxed">
                      {cleanFactPrefix(star.fact)}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </motion.div>
      )}

      {/* 5. Xiao Yu Observation Diaries & Profile Hand札 (Diary Mode) */}
      {activeTab === 'diary' && (
        <motion.section
          key="starmap-diary-pane"
          initial={{ opacity: 0.86, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          aria-label="小鱼观察日记与印象档案"
          className="space-y-3.5"
        >
          {/* Header Row with Generate Button */}
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-semibold text-[#8C747B] flex items-center gap-1.5">
              <PenLine className="w-3.5 h-3.5 text-[#FF7395]" />
              <span>小鱼的陪伴日记本</span>
            </span>

            <button
              type="button"
              disabled={isGeneratingDiary}
              onClick={handleGenerateDiary}
              className="h-7.5 px-3 rounded-full bg-gradient-to-r from-[#FF8EA3] to-[#FF6E8F] text-white text-[0.6875rem] font-semibold flex items-center gap-1 shadow-xs active:scale-95 transition-transform cursor-pointer disabled:opacity-60"
            >
              <Sparkles className={`w-3 h-3 ${isGeneratingDiary ? 'animate-spin' : ''}`} />
              <span>{isGeneratingDiary ? '小鱼提笔中...' : '让小鱼写今日日记'}</span>
            </button>
          </div>

          {/* Scheme C: 小鱼印象手札 (Couple Profile & Rolling Summary) */}
          {(coupleProfile || rollingSummary) && (
            <article className="rounded-3xl bg-gradient-to-br from-[#FFF9FA] to-[#FFF4F7] border border-[#F3D5DE] p-4 shadow-[0_8px_20px_-6px_rgba(158,62,81,0.08)] space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9E3E51]">
                <span className="text-sm">🪪</span>
                <span>小鱼印象手札（长期画像与剧情脉络）</span>
              </div>

              {/* Profiles */}
              {coupleProfile && (
                <div className="space-y-1.5 text-xs">
                  {coupleProfile.partnerAProfile && (
                    <div className="p-2.5 rounded-xl bg-white/80 border border-[#F2D7DF] text-[#4A3E3D]">
                      <span className="font-semibold text-[#C44A72] mr-1">👦 哥哥画像：</span>
                      <span>{coupleProfile.partnerAProfile}</span>
                    </div>
                  )}
                  {coupleProfile.partnerBProfile && (
                    <div className="p-2.5 rounded-xl bg-white/80 border border-[#F2D7DF] text-[#4A3E3D]">
                      <span className="font-semibold text-[#C44A72] mr-1">👧 姐姐画像：</span>
                      <span>{coupleProfile.partnerBProfile}</span>
                    </div>
                  )}
                  {coupleProfile.relationshipDynamic && (
                    <div className="p-2.5 rounded-xl bg-white/80 border border-[#F2D7DF] text-[#4A3E3D]">
                      <span className="font-semibold text-[#8B4863] mr-1">💑 相处模式：</span>
                      <span>{coupleProfile.relationshipDynamic}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Rolling Summary */}
              {rollingSummary?.summaryText && (
                <div className="p-2.5 rounded-xl bg-[#FFFDF5] border border-[#EFE2C5] text-xs text-[#6B5738] leading-relaxed">
                  <div className="font-semibold text-[#9A6412] mb-1 flex items-center gap-1">
                    <span>📖 近期剧情前情提要：</span>
                  </div>
                  <p>{rollingSummary.summaryText}</p>
                </div>
              )}
            </article>
          )}

          {/* Diaries List */}
          {isLoadingDiaries ? (
            <div className="py-12 text-center text-xs text-[#8C747B] flex items-center justify-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin text-[#FF7395]" />
              <span>正在翻开小鱼的日记本...</span>
            </div>
          ) : diaries.length === 0 ? (
            <div className="rounded-3xl bg-[#FFFDF9] border border-[#F3DEE5] p-8 text-center space-y-2 shadow-xs">
              <div className="w-12 h-12 rounded-full bg-[#FFF0F5] text-[#D64572] flex items-center justify-center mx-auto text-xl">
                🐟
              </div>
              <p className="text-sm font-semibold text-[#4A3E3D]">小鱼还没有动笔写过日记呢～</p>
              <p className="text-xs text-[#8C7B7A] leading-relaxed max-w-xs mx-auto">
                点击上方「让小鱼写今日日记」，小鱼会立刻根据你们的聊天与手账动态写一篇日记哦 ♡
              </p>
            </div>
          ) : (
            diaries.map((diary) => (
              <article
                key={diary.id}
                className="rounded-3xl bg-[#FFFDF9] border border-[#F3DEE5] p-4.5 shadow-[0_10px_26px_-8px_rgba(158,62,81,0.08)] space-y-3 relative overflow-hidden"
              >
                {/* Header: Date + Mood Badge */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-base">🐟</span>
                    <span className="font-semibold text-sm text-[#4A3E3D]">
                      {diary.title || diary.dayKey}
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#FFF0F5] text-[#D64572] border border-[#FFD6E3]">
                    💗 {diary.mood || '陪伴'}
                  </span>
                </div>

                {/* Diary Content */}
                <div className="rounded-2xl bg-[#FFF9FA] border border-[#F6E3E9] p-3.5 text-[0.84375rem] leading-relaxed text-[#4A3E3D] font-normal whitespace-pre-wrap">
                  {diary.content}
                </div>

                {/* Footer Stamp */}
                <div className="flex items-center justify-between text-[0.6875rem] text-[#A8989C] pt-0.5">
                  <span>小鱼悄悄记录于方糖小馆</span>
                  <span>
                    {new Intl.DateTimeFormat('zh-CN', {
                      month: '2-digit',
                      day: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: false,
                    }).format(new Date(diary.createdAt || Date.now()))}
                  </span>
                </div>
              </article>
            ))
          )}
        </motion.section>
      )}

      {/* Modal 1: 手动点亮新星辰 */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            key="starmap-create-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.17, ease: 'easeOut' }}
            onClick={() => setShowCreateModal(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.93, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl bg-[#FFFDF9] border border-[#F3DEE5] p-5 shadow-2xl space-y-4"
            >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-semibold text-sm text-[#4A3E3D]">
                <Sparkles className="w-4 h-4 text-[#FF7395]" />
                <span>亲手点亮一颗星辰</span>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="w-7 h-7 rounded-full bg-[#F5EBEF] text-[#8C747B] flex items-center justify-center cursor-pointer active:scale-90"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Input textarea */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#7A686D]">记忆内容</label>
              <textarea
                value={newFact}
                onChange={(e) => setNewFact(e.target.value)}
                placeholder="例如：哥哥答应下周末带姐姐去海边看日出；姐姐最爱喝芝芝草莓三分糖..."
                rows={3}
                className="w-full rounded-2xl bg-[#FFF8FA] border border-[#F5DCE4] p-3 text-xs text-[#4A3E3D] focus:outline-none focus:border-[#FF7395] resize-none"
              />
            </div>

            {/* Emotion Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#7A686D]">情绪光辉</label>
              <div className="flex flex-wrap gap-1.5">
                {EMOTIONS_LIST.map((emo) => {
                  const meta = getEmotionMeta(emo);
                  const isSel = newEmotion === emo;
                  return (
                    <button
                      key={emo}
                      type="button"
                      onClick={() => setNewEmotion(emo)}
                      className={`px-2.5 py-1 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        isSel
                          ? `${meta.bg} ${meta.text} border-[#FF7395] shadow-xs scale-102`
                          : 'bg-[#FFFDF9] border-[#EED7DE] text-[#7A686D]'
                      }`}
                    >
                      {meta.emoji} {emo}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Speaker Role Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#7A686D]">所属主体</label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['both', 'A', 'B'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setNewSpeakerRole(r)}
                    className={`py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      newSpeakerRole === r
                        ? 'bg-[#FFF0F5] text-[#D64572] border-[#FFC7D8] shadow-xs'
                        : 'bg-[#FFFDF9] border-[#EED7DE] text-[#7A686D]'
                    }`}
                  >
                    {r === 'both' ? '共同回忆' : r === 'A' ? (partnerAName || '哥哥') : (partnerBName || '姐姐')}
                  </button>
                ))}
              </div>
            </div>

            {/* Permanent Star Toggle */}
            <label className="flex items-center gap-2 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={newIsCore}
                onChange={(e) => setNewIsCore(e.target.checked)}
                className="w-4 h-4 rounded text-[#FF7395] accent-[#FF7395]"
              />
              <span className="text-xs text-[#523F46]">设为永久恒星（永不褪色，常驻微光）</span>
            </label>

            {/* Submit */}
            <button
              type="button"
              disabled={isSubmittingCreate}
              onClick={handleCreateStarSubmit}
              className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FF8EA3] to-[#FF6E8F] text-white text-xs font-semibold shadow-[0_6px_16px_rgba(255,110,143,0.32)] active:scale-98 transition-transform cursor-pointer disabled:opacity-50"
            >
              {isSubmittingCreate ? '正在点亮星辰...' : '确认点亮星辰 ♡'}
            </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal 2: 编辑已有星辰 */}
      <AnimatePresence>
        {showEditModal && selectedStar && (
          <motion.div
            key="starmap-edit-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.17, ease: 'easeOut' }}
            onClick={() => setShowEditModal(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.93, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl bg-[#FFFDF9] border border-[#F3DEE5] p-5 shadow-2xl space-y-4"
            >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-semibold text-sm text-[#4A3E3D]">
                <Edit3 className="w-4 h-4 text-[#FF7395]" />
                <span>编辑记忆星辰</span>
              </div>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="w-7 h-7 rounded-full bg-[#F5EBEF] text-[#8C747B] flex items-center justify-center cursor-pointer active:scale-90"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Input textarea */}
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#7A686D]">记忆文本</label>
              <textarea
                value={editFact}
                onChange={(e) => setEditFact(e.target.value)}
                rows={3}
                className="w-full rounded-2xl bg-[#FFF8FA] border border-[#F5DCE4] p-3 text-xs text-[#4A3E3D] focus:outline-none focus:border-[#FF7395] resize-none"
              />
            </div>

            {/* Emotion Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#7A686D]">情绪光辉</label>
              <div className="flex flex-wrap gap-1.5">
                {EMOTIONS_LIST.map((emo) => {
                  const meta = getEmotionMeta(emo);
                  const isSel = editEmotion === emo;
                  return (
                    <button
                      key={emo}
                      type="button"
                      onClick={() => setEditEmotion(emo)}
                      className={`px-2.5 py-1 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        isSel
                          ? `${meta.bg} ${meta.text} border-[#FF7395] shadow-xs scale-102`
                          : 'bg-[#FFFDF9] border-[#EED7DE] text-[#7A686D]'
                      }`}
                    >
                      {meta.emoji} {emo}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Speaker Role Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#7A686D]">所属主体</label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['both', 'A', 'B'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setEditSpeakerRole(r)}
                    className={`py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      editSpeakerRole === r
                        ? 'bg-[#FFF0F5] text-[#D64572] border-[#FFC7D8] shadow-xs'
                        : 'bg-[#FFFDF9] border-[#EED7DE] text-[#7A686D]'
                    }`}
                  >
                    {r === 'both' ? '共同回忆' : r === 'A' ? (partnerAName || '哥哥') : (partnerBName || '姐姐')}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit */}
            <button
              type="button"
              disabled={isSubmittingEdit}
              onClick={handleEditStarSubmit}
              className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FF8EA3] to-[#FF6E8F] text-white text-xs font-semibold shadow-[0_6px_16px_rgba(255,110,143,0.32)] active:scale-98 transition-transform cursor-pointer disabled:opacity-50"
            >
              {isSubmittingEdit ? '正在保存修改...' : '保存修改 ♡'}
            </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
