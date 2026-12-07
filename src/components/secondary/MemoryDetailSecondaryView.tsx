import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  Heart,
  Image as ImageIcon,
  Loader2,
  MapPin,
  Plus,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  MAX_POLAROID_PHOTOS,
  MemoryCardRatio,
  MemoryCategory,
  MemoryFilterStyle,
  MemoryItem,
  MemoryStickyNote,
  PolaroidFrameStyle,
} from '../../types/creamy';
import {
  applySerializedPhotosToMemory,
  MEMORY_FILTER_CATALOG,
  resolveMemoryFilterMeta,
  resolveMemoryLikeState,
  resolveMemoryPhotos,
} from '../../utils/creamyLogic';
import {
  POLAROID_FRAME_CATALOG,
  PolaroidFilterLayers,
  PolaroidFilterSwatchThumb,
  PolaroidFrameOverlay,
  PolaroidFrameSwatchIcon,
  PolaroidSceneIllustration,
} from '../CreamyIllustrations';
import {
  playStampPressSound,
  processPolaroidPhotoFile,
  triggerHaptic,
} from '../../utils/creamySoundAndPhoto';
import {
  resolveMediaUrl,
  resolveThumbnailUrl,
  uploadPhotoApi,
  uploadVideoApi,
} from '../../utils/cloudSync';
import {
  detectAndExtractMotionPhoto,
  extractCoverFromVideoFile,
  isVideoFile,
  validateAndProbeLiveVideoFile,
} from '../../utils/livePhotoParser';
import {
  exportLiveVideoUrl,
  exportPolaroidKeepsakeImage,
  exportRawPhotoUrl,
} from '../../utils/imageExport';
import { LivePhotoIcon, PolaroidLiveMedia } from '../PolaroidLiveMedia';
import { PolaroidVoiceStickerWidget } from '../PolaroidVoiceStickerWidget';
import { SecondaryHeaderBar } from './SecondaryHeaderBar';
import { isNearScreenEdge } from '../../utils/motionTokens';

/* ============================================================================
 * 2. 拍立得手账详情二级页 (MemoryDetailSecondaryView)
 * ========================================================================== */
interface DetailEditSlide {
  id: string;
  photoDataUrl: string;
  photoPosition: { x: number; y: number };
  liveVideoUrl?: string;
  localLiveVideoUrl?: string;
  liveDurationMs?: number;
  isUploadingLive?: boolean;
}

function toDetailEditSlides(memory: MemoryItem): DetailEditSlide[] {
  return resolveMemoryPhotos(memory).map((frame, i) => ({
    id: `eslide-${memory.id}-${i}-${frame.photoDataUrl.slice(-12)}`,
    photoDataUrl: frame.photoDataUrl,
    photoPosition: frame.photoPosition || { x: 50, y: 50 },
    ...(frame.liveVideoUrl ? { liveVideoUrl: frame.liveVideoUrl } : {}),
    ...(frame.liveDurationMs !== undefined
      ? { liveDurationMs: frame.liveDurationMs }
      : {}),
  }));
}

export const MemoryDetailSecondaryView: React.FC<{
  memory: MemoryItem;
  prevMemoryId?: string;
  nextMemoryId?: string;
  currentIndex?: number;
  totalCount?: number;
  myRole?: 'A' | 'B';
  partnerAName?: string;
  partnerBName?: string;
  onBack: () => void;
  onSelectMemory?: (id: string) => void;
  onToggleLike?: (id: string) => void;
  onUpdateMemoryCaption: (id: string, newCaption: string) => void;
  onUpdateMemory?: (
    memory: MemoryItem,
    actionMeta?: { type: 'sticky_note'; text: string }
  ) => void;
  onDeleteMemory?: (id: string) => void;
}> = ({
  memory,
  prevMemoryId,
  nextMemoryId,
  currentIndex = 0,
  totalCount = 1,
  myRole = 'B',
  partnerAName = '阿泽',
  partnerBName = '小糯',
  onBack,
  onSelectMemory,
  onToggleLike,
  onUpdateMemoryCaption,
  onUpdateMemory,
  onDeleteMemory,
}) => {
  const myAuthor = myRole === 'A' ? partnerAName : partnerBName;
  const { likedByMe: isLikedByMe, likeCount } = resolveMemoryLikeState(
    memory,
    myRole
  );
  const [extraNote, setExtraNote] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [photoErrorMap, setPhotoErrorMap] = useState<Record<string, boolean>>({});
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [slideDir, setSlideDir] = useState<-1 | 0 | 1>(0);

  // Edit Form States
  const [editTitle, setEditTitle] = useState(memory.title);
  const [editCaption, setEditCaption] = useState(memory.caption);
  const [editLocation, setEditLocation] = useState(memory.location);
  const [editDate, setEditDate] = useState(memory.date);
  const [editCategory, setEditCategory] = useState<
    Exclude<MemoryCategory, '全部回忆'>
  >(memory.category);
  const [editFrameStyle, setEditFrameStyle] = useState<PolaroidFrameStyle>(
    memory.frameStyle || 'washi_tape'
  );
  const [editFilterStyle, setEditFilterStyle] = useState<MemoryFilterStyle>(
    memory.filterStyle || 'original'
  );
  const [editCardRatio, setEditCardRatio] = useState<MemoryCardRatio>(
    memory.cardRatio || 'short'
  );
  const [editSlides, setEditSlides] = useState<DetailEditSlide[]>(() =>
    toDetailEditSlides(memory)
  );
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const liveVideoInputRef = useRef<HTMLInputElement | null>(null);
  const createdBlobUrlsRef = useRef<Set<string>>(new Set());

  const trackBlobUrl = (blob: Blob): string => {
    const url = URL.createObjectURL(blob);
    createdBlobUrlsRef.current.add(url);
    return url;
  };

  const releaseBlobUrl = (url?: string) => {
    if (!url || !url.startsWith('blob:')) return;
    if (createdBlobUrlsRef.current.has(url)) {
      createdBlobUrlsRef.current.delete(url);
    }
    try {
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  };

  const releaseAllBlobUrls = () => {
    for (const u of createdBlobUrlsRef.current) {
      try {
        URL.revokeObjectURL(u);
      } catch {
        // ignore
      }
    }
    createdBlobUrlsRef.current.clear();
  };

  useEffect(() => {
    return () => {
      releaseAllBlobUrls();
    };
  }, []);

  const hasUploadingEditLive = editSlides.some((s) => Boolean(s.isUploadingLive));

  const [notes, setNotes] = useState<MemoryStickyNote[]>(
    () => memory.backNotes || []
  );
  const [navDir, setNavDir] = useState<-1 | 0 | 1>(0);
  const [heartBursts, setHeartBursts] = useState<
    Array<{ id: number; x: number; y: number }>
  >([]);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const viewportTouchStartRef = useRef<{ x: number; y: number } | null>(null);
  const recentSwipeAtRef = useRef<number>(0);
  const recentLiveGestureAtRef = useRef<number>(0);
  const lastTapRef = useRef<number>(0);
  const mediaViewportRef = useRef<HTMLDivElement | null>(null);
  const [showSaveMenu, setShowSaveMenu] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // Reset local form/transient states cleanly when flipping between memories
  useEffect(() => {
    releaseAllBlobUrls();
    setEditTitle(memory.title);
    setEditCaption(memory.caption);
    setEditLocation(memory.location);
    setEditDate(memory.date);
    setEditCategory(memory.category);
    setEditFrameStyle(memory.frameStyle || 'washi_tape');
    setEditFilterStyle(memory.filterStyle || 'original');
    setEditCardRatio(memory.cardRatio || 'short');
    setEditSlides(toDetailEditSlides(memory));
    setActiveSlideIndex(0);
    setSlideDir(0);
    setNotes(memory.backNotes || []);
    setIsEditing(false);
    setPhotoErrorMap({});
    setConfirmDelete(false);
    setShowSaveMenu(false);
    setHeartBursts([]);
  }, [memory.id]);

  useEffect(() => {
    const clearFailed = () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setPhotoErrorMap((prev) =>
        Object.keys(prev).length === 0 ? prev : {}
      );
    };
    window.addEventListener('online', clearFailed);
    document.addEventListener('visibilitychange', clearFailed);
    return () => {
      window.removeEventListener('online', clearFailed);
      document.removeEventListener('visibilitychange', clearFailed);
    };
  }, []);

  useEffect(() => {
    setNotes(memory.backNotes || []);
  }, [memory.backNotes]);

  useEffect(() => {
    if (!isEditing) {
      releaseAllBlobUrls();
      setEditSlides(toDetailEditSlides(memory));
    }
  }, [
    memory.photoDataUrl,
    memory.photoPosition,
    memory.liveVideoUrl,
    memory.liveDurationMs,
    memory.extraPhotos,
    isEditing,
  ]);

  useEffect(() => {
    setEditCardRatio(memory.cardRatio || 'short');
  }, [memory.cardRatio]);

  useEffect(() => {
    setEditFilterStyle(memory.filterStyle || 'original');
  }, [memory.filterStyle]);

  const navigateSibling = (targetId: string | undefined, dir: -1 | 1) => {
    if (!targetId || !onSelectMemory || isEditing) return;
    triggerHaptic(8);
    setNavDir(dir);
    onSelectMemory(targetId);
  };

  const notifyToast = (msg: string) => {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(new CustomEvent('creamy-toast', { detail: msg }));
  };

  const handleExportPolaroid = async () => {
    if (isExporting) return;
    setShowSaveMenu(false);
    setIsExporting(true);
    triggerHaptic(10);
    playStampPressSound();
    try {
      const outcome = await exportPolaroidKeepsakeImage({
        memory: {
          id: memory.id,
          title: displayTitle,
          caption: displayCaption,
          location: displayLocation,
          date: displayDate,
        },
        resolvedPhotoUrl:
          displayPhoto && !photoError ? resolveMediaUrl(displayPhoto) : undefined,
        photoPosition: displayPhotoPosition,
        frameStyle: displayFrame,
        filterStyle: displayFilterStyle,
        cardRatio: displayCardRatio,
        viewportEl: mediaViewportRef.current,
      });
      if (!outcome.cancelled) {
        notifyToast(outcome.message);
      }
    } catch (err) {
      notifyToast(
        err instanceof Error ? err.message : '制作拍立得图片失败，请重试'
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportRawPhoto = async () => {
    if (isExporting || !displayPhoto || photoError) return;
    setShowSaveMenu(false);
    setIsExporting(true);
    triggerHaptic(10);
    playStampPressSound();
    try {
      const outcome = await exportRawPhotoUrl({
        resolvedUrl: resolveMediaUrl(displayPhoto),
        title: displayTitle,
        dateText: displayDate,
      });
      if (!outcome.cancelled) {
        notifyToast(outcome.message);
      }
    } catch (err) {
      notifyToast(
        err instanceof Error ? err.message : '保存原照片失败，请重试'
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportLiveVideo = async () => {
    const rawLiveUrl = activeSlide?.liveVideoUrl;
    if (isExporting || !rawLiveUrl) return;
    setShowSaveMenu(false);
    setIsExporting(true);
    triggerHaptic(10);
    playStampPressSound();
    try {
      const outcome = await exportLiveVideoUrl({
        resolvedUrl: resolveMediaUrl(rawLiveUrl),
        title: displayTitle,
        dateText: displayDate,
      });
      if (!outcome.cancelled) {
        notifyToast(outcome.message);
      }
    } catch (err) {
      notifyToast(
        err instanceof Error ? err.message : '保存实况视频失败，请重试'
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleMediaTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isEditing) return;
    if (Date.now() - recentSwipeAtRef.current < 280) return;
    if (Date.now() - recentLiveGestureAtRef.current < 360) return;
    const now = Date.now();
    if (now - lastTapRef.current < 320) {
      lastTapRef.current = 0;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = Math.max(24, Math.min(rect.width - 24, e.clientX - rect.left));
      const y = Math.max(24, Math.min(rect.height - 24, e.clientY - rect.top));
      const burstId = now + Math.random();
      setHeartBursts((prev) => [...prev.slice(-4), { id: burstId, x, y }]);
      window.setTimeout(() => {
        setHeartBursts((prev) => prev.filter((item) => item.id !== burstId));
      }, 680);
      triggerHaptic(14);
      playStampPressSound();
      if (!isLikedByMe) {
        onToggleLike?.(memory.id);
      }
    } else {
      lastTapRef.current = now;
    }
  };

  const uploadLiveVideoForEditSlide = (slideId: string, videoBlob: Blob) => {
    void uploadVideoApi(videoBlob).then((res) => {
      if (res.ok) {
        setEditSlides((prev) =>
          prev.map((item) =>
            item.id === slideId
              ? { ...item, liveVideoUrl: res.url, isUploadingLive: false }
              : item
          )
        );
      } else {
        setEditSlides((prev) =>
          prev.map((item) => {
            if (item.id !== slideId) return item;
            releaseBlobUrl(item.localLiveVideoUrl);
            return {
              ...item,
              localLiveVideoUrl: undefined,
              liveVideoUrl: undefined,
              liveDurationMs: undefined,
              isUploadingLive: false,
            };
          })
        );
        notifyToast(res.error);
      }
    });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    e.target.value = '';
    if (selectedFiles.length === 0) return;

    const remainingSlots = MAX_POLAROID_PHOTOS - editSlides.length;
    if (remainingSlots <= 0) {
      notifyToast(`每张拍立得最多放 ${MAX_POLAROID_PHOTOS} 张照片哦 ♡`);
      return;
    }
    if (selectedFiles.length > remainingSlots) {
      notifyToast(
        `单张拍立得上限 ${MAX_POLAROID_PHOTOS} 张，已为你自动选取前 ${remainingSlots} 张 ♡`
      );
    }

    const batch = selectedFiles.slice(0, remainingSlots);
    try {
      const addedEntries: Array<{
        slide: DetailEditSlide;
        pendingVideoBlob?: Blob;
      }> = [];
      let detectedMotionCount = 0;
      let anyLongVideo = false;

      for (let i = 0; i < batch.length; i++) {
        const file = batch[i];
        const slideId = `eslide-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`;

        if (isVideoFile(file)) {
          const videoRes = await extractCoverFromVideoFile(file);
          if (videoRes.exceededRecommendedDuration) {
            anyLongVideo = true;
          }
          const localLiveUrl = trackBlobUrl(videoRes.videoBlob);
          addedEntries.push({
            slide: {
              id: slideId,
              photoDataUrl: videoRes.coverDataUrl,
              photoPosition: { x: 50, y: 50 },
              localLiveVideoUrl: localLiveUrl,
              liveDurationMs: videoRes.durationMs,
              isUploadingLive: true,
            },
            pendingVideoBlob: videoRes.videoBlob,
          });
          continue;
        }

        const motionPhoto = await detectAndExtractMotionPhoto(file);
        if (motionPhoto) {
          detectedMotionCount += 1;
          const dataUrl = await processPolaroidPhotoFile(motionPhoto.stillImageFile);
          const localLiveUrl = trackBlobUrl(motionPhoto.videoBlob);
          addedEntries.push({
            slide: {
              id: slideId,
              photoDataUrl: dataUrl,
              photoPosition: { x: 50, y: 50 },
              localLiveVideoUrl: localLiveUrl,
              liveDurationMs: motionPhoto.durationMs,
              isUploadingLive: true,
            },
            pendingVideoBlob: motionPhoto.videoBlob,
          });
        } else {
          const dataUrl = await processPolaroidPhotoFile(file);
          addedEntries.push({
            slide: {
              id: slideId,
              photoDataUrl: dataUrl,
              photoPosition: { x: 50, y: 50 },
            },
          });
        }
      }
      if (addedEntries.length === 0) return;

      const firstNewIndex = editSlides.length;
      const addedSlides = addedEntries.map((entry) => entry.slide);
      setEditSlides((prev) =>
        [...prev, ...addedSlides].slice(0, MAX_POLAROID_PHOTOS)
      );
      setActiveSlideIndex(firstNewIndex);

      if (detectedMotionCount > 0) {
        notifyToast(
          detectedMotionCount > 1
            ? `已自动识别 ${detectedMotionCount} 张实况照片 ✨`
            : '已自动识别实况照片 ✨'
        );
      } else if (anyLongVideo) {
        notifyToast('视频超过 8 秒，实况播放将自动取前 8 秒精彩瞬间 ✨');
      }

      for (const entry of addedEntries) {
        void uploadPhotoApi(entry.slide.photoDataUrl).then((remoteUrl) => {
          if (!remoteUrl) return;
          setEditSlides((prev) =>
            prev.map((item) =>
              item.id === entry.slide.id
                ? { ...item, photoDataUrl: remoteUrl }
                : item
            )
          );
        });
        if (entry.pendingVideoBlob) {
          uploadLiveVideoForEditSlide(entry.slide.id, entry.pendingVideoBlob);
        }
      }
    } catch (err) {
      notifyToast(
        err instanceof Error ? err.message : '读取相册照片失败，请重试'
      );
    }
  };

  const handleAttachEditLiveVideo = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    const targetSlide = editSlides[safeSlideIndex];
    if (!file || !targetSlide) return;

    const targetSlideId = targetSlide.id;
    try {
      const { videoBlob, durationMs, exceededRecommendedDuration } =
        await validateAndProbeLiveVideoFile(file);
      const localLiveUrl = trackBlobUrl(videoBlob);

      setEditSlides((prev) =>
        prev.map((item) => {
          if (item.id !== targetSlideId) return item;
          releaseBlobUrl(item.localLiveVideoUrl);
          return {
            ...item,
            localLiveVideoUrl: localLiveUrl,
            liveVideoUrl: undefined,
            liveDurationMs: durationMs,
            isUploadingLive: true,
          };
        })
      );

      playStampPressSound();
      if (exceededRecommendedDuration) {
        notifyToast('已绑为实况 ✨ 超过 8 秒将自动取前 8 秒播放');
      }
      uploadLiveVideoForEditSlide(targetSlideId, videoBlob);
    } catch (err) {
      notifyToast(
        err instanceof Error ? err.message : '读取实况视频失败，请重试'
      );
    }
  };

  const handleRemoveEditSlideLive = () => {
    const targetSlide = editSlides[safeSlideIndex];
    if (!targetSlide) return;
    const targetId = targetSlide.id;
    setEditSlides((prev) =>
      prev.map((item) => {
        if (item.id !== targetId) return item;
        releaseBlobUrl(item.localLiveVideoUrl);
        return {
          ...item,
          localLiveVideoUrl: undefined,
          liveVideoUrl: undefined,
          liveDurationMs: undefined,
          isUploadingLive: false,
        };
      })
    );
  };

  const handleRemoveEditSlide = (idx: number) => {
    setEditSlides((prev) => {
      const removed = prev[idx];
      if (removed?.localLiveVideoUrl) {
        releaseBlobUrl(removed.localLiveVideoUrl);
      }
      const next = prev.filter((_, i) => i !== idx);
      setActiveSlideIndex((cur) => {
        if (next.length === 0) return 0;
        if (cur >= next.length) return next.length - 1;
        if (cur > idx) return cur - 1;
        return cur;
      });
      return next;
    });
  };

  const handleMoveEditSlide = (idx: number, targetIdx: number) => {
    setEditSlides((prev) => {
      if (targetIdx < 0 || targetIdx >= prev.length || idx === targetIdx) {
        return prev;
      }
      const next = [...prev];
      const [picked] = next.splice(idx, 1);
      next.splice(targetIdx, 0, picked);
      setActiveSlideIndex(targetIdx);
      return next;
    });
  };

  const updateActiveEditSlidePosition = (
    updater: (prev: { x: number; y: number }) => { x: number; y: number }
  ) => {
    setEditSlides((prev) => {
      if (prev.length === 0) return prev;
      const idx = Math.min(activeSlideIndex, prev.length - 1);
      return prev.map((slide, i) =>
        i === idx
          ? { ...slide, photoPosition: updater(slide.photoPosition) }
          : slide
      );
    });
  };

  const handleSaveMemoryEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTitle.trim()) return;
    if (hasUploadingEditLive) {
      notifyToast('实况视频正在上传中，稍等几秒完成再保存哦～');
      return;
    }
    playStampPressSound();
    const withPhotos = applySerializedPhotosToMemory(memory, editSlides);
    onUpdateMemory?.({
      ...withPhotos,
      title: editTitle.trim(),
      caption: editCaption.trim() || memory.caption,
      location: editLocation.trim() || memory.location,
      date: editDate.trim() || memory.date,
      category: editCategory,
      frameStyle: editFrameStyle,
      filterStyle: editFilterStyle,
      cardRatio: editCardRatio,
      backNotes: notes,
    });
    setIsEditing(false);
  };

  const handleDeleteSelf = () => {
    onDeleteMemory?.(memory.id);
  };

  const handleAddSweetNote = (e: React.FormEvent) => {
    e.preventDefault();
    const content = extraNote.trim();
    if (!content) return;
    playStampPressSound();
    const newNote: MemoryStickyNote = {
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      author: myAuthor,
      text: content,
      createdAt: '刚刚',
    };
    const nextNotes = [...notes, newNote];
    setNotes(nextNotes);
    setExtraNote('');
    onUpdateMemory?.(
      {
        ...memory,
        backNotes: nextNotes,
      },
      { type: 'sticky_note', text: content }
    );
  };

  const handleDeleteStickyNote = (idx: number) => {
    const nextNotes = notes.filter((_, i) => i !== idx);
    setNotes(nextNotes);
    onUpdateMemory?.({
      ...memory,
      backNotes: nextNotes,
    });
  };

  const viewSlides = useMemo(
    () => resolveMemoryPhotos(memory),
    [
      memory.photoDataUrl,
      memory.photoPosition,
      memory.liveVideoUrl,
      memory.liveDurationMs,
      memory.extraPhotos,
    ]
  );
  const currentSlides = isEditing ? editSlides : viewSlides;
  const safeSlideIndex =
    currentSlides.length === 0
      ? 0
      : Math.min(activeSlideIndex, currentSlides.length - 1);
  const activeSlide = currentSlides[safeSlideIndex];
  const activeEditSlide = isEditing ? editSlides[safeSlideIndex] : undefined;
  const activeLiveVideoSrc = isEditing
    ? activeEditSlide?.localLiveVideoUrl ||
      (activeEditSlide?.liveVideoUrl
        ? resolveMediaUrl(activeEditSlide.liveVideoUrl)
        : undefined)
    : activeSlide?.liveVideoUrl
      ? resolveMediaUrl(activeSlide.liveVideoUrl)
      : undefined;

  const displayPhoto = activeSlide?.photoDataUrl;
  const photoError = Boolean(displayPhoto && photoErrorMap[displayPhoto]);
  const displayPhotoPosition = activeSlide?.photoPosition || { x: 50, y: 50 };
  const displayFrame = isEditing
    ? editFrameStyle
    : memory.frameStyle || 'washi_tape';
  const displayFilterStyle: MemoryFilterStyle = isEditing
    ? editFilterStyle
    : memory.filterStyle || 'original';
  const displayFilterMeta = resolveMemoryFilterMeta(displayFilterStyle);
  const displayCardRatio: MemoryCardRatio = isEditing
    ? editCardRatio
    : memory.cardRatio || 'short';
  const displayAspectClass =
    displayCardRatio === 'tall' ? 'aspect-[3/4]' : 'aspect-[4/3]';
  const displayTitle = isEditing ? editTitle : memory.title;
  const displayCaption = isEditing ? editCaption : memory.caption;
  const displayLocation = isEditing ? editLocation : memory.location;
  const displayDate = isEditing ? editDate : memory.date;

  return (
    <div aria-label="拍立得手账详情二级页面" className="space-y-4 pb-6">
      <div data-morph-detail-chrome="true">
        <SecondaryHeaderBar
          subtitle={memory.category}
          onBack={onBack}
          rightBadge={
            totalCount > 1 && onSelectMemory ? (
              <div className="flex items-center gap-1.5">
                <span className="text-[0.6875rem] text-[#B39B9D]">左右滑动连翻</span>
                <button
                  type="button"
                  disabled={!prevMemoryId}
                  onClick={() => navigateSibling(prevMemoryId, -1)}
                  aria-label="上一张拍立得"
                  className="w-7 h-7 rounded-full bg-[#FFFDF8] border border-[#F2DCE2] text-[#9E3E51] disabled:opacity-35 flex items-center justify-center cursor-pointer active:scale-92 transition-transform"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="text-[0.6875rem] text-[#8E6A70] tabular-nums min-w-[34px] text-center">
                  {currentIndex + 1}/{totalCount}
                </span>
                <button
                  type="button"
                  disabled={!nextMemoryId}
                  onClick={() => navigateSibling(nextMemoryId, 1)}
                  aria-label="下一张拍立得"
                  className="w-7 h-7 rounded-full bg-[#FFFDF8] border border-[#F2DCE2] text-[#9E3E51] disabled:opacity-35 flex items-center justify-center cursor-pointer active:scale-92 transition-transform"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : undefined
          }
        />
      </div>

      {/* Full Polaroid Keepsake Frame (dedicated GSAP morph wrapper isolates transform from motion.article sibling flip) */}
      <div data-morph-hero-card="true">
      <motion.article
        key={memory.id}
        data-no-swipe-back="true"
        data-no-pull-dismiss={isEditing ? 'true' : undefined}
        initial={navDir !== 0 ? { opacity: 0.72, x: navDir * 22 } : false}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        onTouchStart={(e) => {
          if (isEditing || e.touches.length !== 1) return;
          const startX = e.touches[0].clientX;
          // Ignore Android system left/right edge-back swipes so they NEVER accidentally flip sibling Polaroids!
          if (isNearScreenEdge(startX)) {
            touchStartRef.current = null;
            return;
          }
          touchStartRef.current = {
            x: startX,
            y: e.touches[0].clientY,
          };
        }}
        onTouchCancel={() => {
          touchStartRef.current = null;
        }}
        onTouchEnd={(e) => {
          const start = touchStartRef.current;
          touchStartRef.current = null;
          if (!start || isEditing || e.changedTouches.length !== 1) return;
          const dx = e.changedTouches[0].clientX - start.x;
          const dy = e.changedTouches[0].clientY - start.y;
          if (Math.abs(dx) > 68 && Math.abs(dx) > Math.abs(dy) * 1.6) {
            if (dx < 0) navigateSibling(nextMemoryId, 1);
            else navigateSibling(prevMemoryId, -1);
          }
        }}
        className="creamy-polaroid space-y-5"
      >
        <div
          ref={mediaViewportRef}
          onClick={handleMediaTap}
          onTouchStart={(e) => {
            if (
              isEditing ||
              currentSlides.length <= 1 ||
              e.touches.length !== 1 ||
              isNearScreenEdge(e.touches[0].clientX)
            ) {
              viewportTouchStartRef.current = null;
              return;
            }
            viewportTouchStartRef.current = {
              x: e.touches[0].clientX,
              y: e.touches[0].clientY,
            };
          }}
          onTouchCancel={() => {
            viewportTouchStartRef.current = null;
          }}
          onTouchEnd={(e) => {
            const start = viewportTouchStartRef.current;
            viewportTouchStartRef.current = null;
            if (!start || isEditing || currentSlides.length <= 1 || e.changedTouches.length !== 1) {
              return;
            }
            const dx = e.changedTouches[0].clientX - start.x;
            const dy = e.changedTouches[0].clientY - start.y;
            if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.25) {
              recentSwipeAtRef.current = Date.now();
              e.stopPropagation();
              if (dx < 0 && safeSlideIndex < currentSlides.length - 1) {
                setSlideDir(1);
                setActiveSlideIndex(safeSlideIndex + 1);
                triggerHaptic(6);
              } else if (dx > 0 && safeSlideIndex > 0) {
                setSlideDir(-1);
                setActiveSlideIndex(safeSlideIndex - 1);
                triggerHaptic(6);
              }
            }
          }}
          data-testid="memory-detail-media-viewport"
          data-morph-hero-media="true"
          className={`relative ${displayAspectClass} w-full rounded-xl overflow-hidden hairline-frame bg-[#FFF5F7] select-none`}
        >
          <motion.div
            key={`develop-${memory.id}-${safeSlideIndex}`}
            initial={
              slideDir !== 0
                ? { opacity: 0.55, x: slideDir * 28 }
                : false
            }
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full h-full overflow-hidden"
          >
            {displayPhoto && !photoError ? (
              <PolaroidLiveMedia
                slideKey={`${memory.id}-${safeSlideIndex}`}
                photoSrc={resolveMediaUrl(displayPhoto)}
                placeholderSrc={resolveThumbnailUrl(displayPhoto)}
                deferHdMs={280}
                photoAlt={
                  currentSlides.length > 1
                    ? `${displayTitle} (${safeSlideIndex + 1}/${currentSlides.length})`
                    : displayTitle
                }
                liveVideoSrc={activeLiveVideoSrc}
                photoPosition={displayPhotoPosition}
                cssFilter={displayFilterMeta.cssFilter}
                autoPlayMutedOnce={!isEditing}
                allowLongPress={!isEditing}
                isUploadingLive={Boolean(activeEditSlide?.isUploadingLive)}
                imgTestId="memory-detail-real-photo"
                onPhotoError={() => {
                  if (displayPhoto) {
                    setPhotoErrorMap((prev) => ({ ...prev, [displayPhoto]: true }));
                  }
                }}
                onLongPressActivated={() => {
                  recentLiveGestureAtRef.current = Date.now();
                }}
                filterOverlay={
                  <PolaroidFilterLayers filterStyle={displayFilterStyle} />
                }
              />
            ) : (
              <div className="relative w-full h-full isolate overflow-hidden">
                <div
                  className="w-full h-full"
                  style={
                    displayFilterMeta.cssFilter !== 'none'
                      ? { filter: displayFilterMeta.cssFilter }
                      : undefined
                  }
                >
                  <PolaroidSceneIllustration scene={memory.scene} />
                </div>
                <PolaroidFilterLayers filterStyle={displayFilterStyle} />
              </div>
            )}
          </motion.div>

          <PolaroidFrameOverlay
            frameStyle={displayFrame}
            dateText={displayDate.split(' · ')[0]}
          />

          {/* Multi-Photo Overlay Controls */}
          {currentSlides.length > 1 && (
            <>
              <span className="pointer-events-none absolute top-2.5 right-2.5 z-25 px-2 py-0.5 rounded-full bg-[#3D3030]/72 text-white text-[0.625rem] font-medium tabular-nums shadow-2xs">
                {safeSlideIndex + 1} / {currentSlides.length}
              </span>

              {safeSlideIndex > 0 && (
                <button
                  type="button"
                  aria-label="上一张照片"
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerHaptic(6);
                    setSlideDir(-1);
                    setActiveSlideIndex((i) => Math.max(0, i - 1));
                  }}
                  className="absolute left-2 top-1/2 -translate-y-1/2 z-25 w-7 h-7 rounded-full bg-[#FFFDF8]/86 border border-[#F2DCE2] text-[#4A3E3D] flex items-center justify-center shadow-xs cursor-pointer active:scale-92"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              )}

              {safeSlideIndex < currentSlides.length - 1 && (
                <button
                  type="button"
                  aria-label="下一张照片"
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerHaptic(6);
                    setSlideDir(1);
                    setActiveSlideIndex((i) =>
                      Math.min(currentSlides.length - 1, i + 1)
                    );
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 z-25 w-7 h-7 rounded-full bg-[#FFFDF8]/86 border border-[#F2DCE2] text-[#4A3E3D] flex items-center justify-center shadow-xs cursor-pointer active:scale-92"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}

              <div className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 z-25 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#3D3030]/52">
                {currentSlides.map((s, idx) => (
                  <span
                    key={`dot-${s.photoDataUrl.slice(-10)}-${idx}`}
                    className={`rounded-full transition-all ${
                      idx === safeSlideIndex
                        ? 'w-3 h-1.5 bg-white'
                        : 'w-1.5 h-1.5 bg-white/55'
                    }`}
                  />
                ))}
              </div>
            </>
          )}

          {/* Double-Tap Floating Heart Bursts */}
          <AnimatePresence>
            {heartBursts.map((burst) => (
              <motion.span
                key={burst.id}
                aria-hidden="true"
                initial={{ opacity: 0.95, scale: 0.45, y: 0 }}
                animate={{ opacity: 0, scale: 1.35, y: -38 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.62, ease: 'easeOut' }}
                style={{ left: burst.x - 18, top: burst.y - 18 }}
                className="pointer-events-none absolute z-30 w-9 h-9 flex items-center justify-center"
              >
                <Heart className="w-8 h-8 fill-[#FF5E7E] text-[#FFFDF8] drop-shadow-sm" />
              </motion.span>
            ))}
          </AnimatePresence>
        </div>

        {/* Multi-Photo Thumbnail Switcher Strip */}
        {currentSlides.length > 1 && (
          <div
            aria-label="多图切换缩略条"
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar px-1 pt-1"
          >
            {currentSlides.map((s, idx) => {
              const isSelected = idx === safeSlideIndex;
              return (
                <button
                  key={`view-thumb-${idx}-${s.photoDataUrl.slice(-10)}`}
                  type="button"
                  onClick={() => {
                    if (idx === safeSlideIndex) return;
                    triggerHaptic(6);
                    setSlideDir(idx > safeSlideIndex ? 1 : -1);
                    setActiveSlideIndex(idx);
                  }}
                  aria-label={`查看第 ${idx + 1} 张照片`}
                  className={`relative w-11 h-11 rounded-lg overflow-hidden shrink-0 border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#FF6584] ring-2 ring-[#FF8A9E]/35 scale-[1.03]'
                      : 'border-[#F2DCE2] opacity-72 hover:opacity-100'
                  }`}
                >
                  <img
                    src={resolveThumbnailUrl(s.photoDataUrl)}
                    alt={`第 ${idx + 1} 张`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                  {idx === 0 && (
                    <span className="pointer-events-none absolute bottom-0.5 left-0.5 px-1 rounded bg-[#FF6584]/85 text-white text-[0.5rem] font-semibold leading-tight">
                      封面
                    </span>
                  )}
                  {(s.liveVideoUrl ||
                    (isEditing &&
                      Boolean((s as DetailEditSlide).localLiveVideoUrl))) && (
                    <span className="pointer-events-none absolute top-0.5 right-0.5 px-1 rounded bg-[#FFFDF8]/92 border border-[#F4CED8] text-[#9E3E51] text-[0.46875rem] font-bold leading-tight">
                      LIVE
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        <div className="space-y-3.5 px-2 pt-2 pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="typo-headline-md text-[#4A3E3D] tracking-wide min-w-0">
              {displayTitle}
            </h2>

            <div
              data-morph-detail-chrome="true"
              className="flex flex-wrap items-center gap-1.5 shrink-0"
            >
              {onToggleLike && (
                <button
                  type="button"
                  data-testid="detail-like-btn"
                  onClick={() => {
                    triggerHaptic(10);
                    playStampPressSound();
                    onToggleLike(memory.id);
                  }}
                  aria-label={isLikedByMe ? '取消点赞' : '点赞相纸'}
                  className={`px-2.5 py-1 rounded-full border text-xs font-medium inline-flex items-center gap-1 cursor-pointer transition-colors ${
                    isLikedByMe
                      ? 'bg-[#FFF0F4] border-[#F6B4C4] text-[#D94D6C]'
                      : 'bg-[#FFFDF8] border-[#F2DCE2] text-[#8E6A70]'
                  }`}
                >
                  <Heart
                    className={`w-3 h-3 ${
                      isLikedByMe ? 'fill-[#FF5E7E] text-[#FF5E7E]' : ''
                    }`}
                  />
                  <span className="tabular-nums">{likeCount}</span>
                </button>
              )}

              {onUpdateMemory && (
                <button
                  type="button"
                  data-testid="detail-pin-btn"
                  onClick={() => {
                    triggerHaptic(10);
                    playStampPressSound();
                    onUpdateMemory({
                      ...memory,
                      isPinned: !memory.isPinned,
                    });
                  }}
                  aria-label={memory.isPinned ? '取消本月星标置顶' : '设为本月星标封面'}
                  className={`px-2.5 py-1 rounded-full border text-xs font-medium inline-flex items-center gap-1 cursor-pointer transition-colors ${
                    memory.isPinned
                      ? 'bg-[#FFF9EC] border-[#F2D28B] text-[#B7771C]'
                      : 'bg-[#FFFDF8] border-[#F2DCE2] text-[#8E6A70]'
                  }`}
                >
                  <Star
                    className={`w-3 h-3 ${
                      memory.isPinned ? 'fill-[#F5B041] text-[#E59838]' : ''
                    }`}
                  />
                  <span>{memory.isPinned ? '已置顶' : '置顶'}</span>
                </button>
              )}

              <button
                type="button"
                data-testid="detail-save-btn"
                disabled={isExporting}
                onClick={() => {
                  if (displayPhoto && !photoError) {
                    triggerHaptic(8);
                    setShowSaveMenu((prev) => !prev);
                  } else {
                    void handleExportPolaroid();
                  }
                }}
                aria-label="保存拍立得或照片到设备"
                aria-expanded={displayPhoto && !photoError ? showSaveMenu : undefined}
                className={`px-2.5 py-1 rounded-full border text-xs font-medium inline-flex items-center gap-1 cursor-pointer transition-colors disabled:opacity-55 ${
                  showSaveMenu
                    ? 'bg-[#FFF0F4] border-[#FF9EB0] text-[#9E3E51]'
                    : 'bg-[#FFFDF8] border-[#F2DCE2] text-[#8E4356]'
                }`}
              >
                {isExporting ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Download className="w-3 h-3" />
                )}
                <span>{isExporting ? '保存中' : '保存'}</span>
              </button>

              {onUpdateMemory && (
                <button
                  type="button"
                  onClick={() => setIsEditing((prev) => !prev)}
                  className="px-2.5 py-1 rounded-full bg-[#FFFDF8] border border-[#F2DCE2] text-xs font-medium text-[#8E4356] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>{isEditing ? '收起' : '编辑'}</span>
                </button>
              )}
            </div>
          </div>

          <AnimatePresence>
            {showSaveMenu && displayPhoto && !photoError && (
              <motion.div
                key="save-choice-strip"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="flex flex-wrap items-center gap-2 p-2 rounded-2xl bg-[#FFF6F8] border border-[#F5DCE4]"
              >
                <button
                  type="button"
                  data-testid="detail-save-polaroid-btn"
                  disabled={isExporting}
                  onClick={() => void handleExportPolaroid()}
                  className="flex-1 min-w-[140px] py-1.5 px-3 rounded-xl bg-[#FFFDF9] border border-[#F2D5DF] text-xs font-semibold text-[#9E3E51] inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-97 transition-transform"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#FF6584]" />
                  <span>
                    保存拍立得相纸
                    {currentSlides.length > 1
                      ? ` (${safeSlideIndex + 1}/${currentSlides.length})`
                      : ''}
                  </span>
                </button>
                <button
                  type="button"
                  data-testid="detail-save-raw-btn"
                  disabled={isExporting}
                  onClick={() => void handleExportRawPhoto()}
                  className="py-1.5 px-3 rounded-xl bg-white border border-[#F0DCE2] text-xs font-medium text-[#7A5D63] inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-97 transition-transform"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#FF8A9E]" />
                  <span>
                    {currentSlides.length > 1 ? '保存此张原图' : '仅保存原照片'}
                  </span>
                </button>
                {activeSlide?.liveVideoUrl && (
                  <button
                    type="button"
                    data-testid="detail-save-live-btn"
                    disabled={isExporting}
                    onClick={() => void handleExportLiveVideo()}
                    className="py-1.5 px-3 rounded-xl bg-white border border-[#F0DCE2] text-xs font-medium text-[#9E3E51] inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-97 transition-transform"
                  >
                    <LivePhotoIcon className="w-3.5 h-3.5 text-[#FF6584]" />
                    <span>保存实况视频</span>
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <p className="typo-body-lg text-[#6B5456] leading-relaxed">
            {displayCaption}
          </p>

          <PolaroidVoiceStickerWidget
            resetKey={memory.id}
            voiceUrl={memory.voiceStickerUrl}
            durationSec={memory.voiceStickerDurationSec}
            authorName={memory.voiceStickerAuthor}
            myAuthorName={myAuthor}
            editable={Boolean(onUpdateMemory) && !isEditing}
            compactEmptyPrompt
            onChangeVoiceSticker={(next) =>
              onUpdateMemory?.({
                ...memory,
                voiceStickerUrl: next.voiceStickerUrl,
                voiceStickerDurationSec: next.voiceStickerDurationSec,
                voiceStickerAuthor: next.voiceStickerAuthor,
              })
            }
          />

          <div className="pt-3 border-t border-[#F5E8E0]/80 flex items-center justify-between typo-body-sm text-[#9A8987]">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#FF8A9E]" />
              {displayLocation}
            </span>
            <span className="tabular-nums">{displayDate}</span>
          </div>
        </div>
      </motion.article>
      </div>

      {/* Inline Polaroid Edit Panel */}
      <AnimatePresence>
        {isEditing && (
          <motion.form
            key="polaroid-editor"
            data-morph-detail-chrome="true"
            onSubmit={handleSaveMemoryEdit}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="creamy-card p-5 space-y-4 bg-[#FFFDF9]"
          >
            <div className="flex items-center justify-between">
              <h3 className="typo-label-lg text-[#4A3E3D]">修改拍立得相纸内容</h3>
              <span className="text-xs text-[#8C7B7A]">实时保存同步</span>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-[#8E4356] block">
                相纸标题
              </label>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="相纸标题"
                className="creamy-input w-full px-3.5 py-2 text-xs"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-[#8E4356] block">
                心动随笔与配文
              </label>
              <textarea
                rows={3}
                value={editCaption}
                onChange={(e) => setEditCaption(e.target.value)}
                placeholder="记录当时的心情与悄悄话..."
                className="creamy-input w-full px-3.5 py-2 text-xs resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#8E4356] block">
                  拍摄地点
                </label>
                <input
                  type="text"
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  placeholder="例如：奶油木屋咖啡馆"
                  className="creamy-input w-full px-3 py-2 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#8E4356] block">
                  记录时间
                </label>
                <input
                  type="text"
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  placeholder="例如：2026.10.20 · 15:42"
                  className="creamy-input w-full px-3 py-2 text-xs"
                />
              </div>
            </div>

            {/* Category Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#8E4356] block">
                相册分类
              </label>
              <div className="flex gap-2">
                {(
                  ['甜蜜日常', '旅行足迹', '纪念日'] as Array<
                    Exclude<MemoryCategory, '全部回忆'>
                  >
                ).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setEditCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                      editCategory === cat
                        ? 'bg-[#FF8A9E] text-white shadow-2xs'
                        : 'bg-[#FFF5F7] text-[#8C7B7A] border border-[#F5E2E8]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Card Ratio Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#8E4356] block">
                相纸画幅比例
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditCardRatio('short');
                    playStampPressSound();
                  }}
                  className={`py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                    editCardRatio === 'short'
                      ? 'border-[#FF8A9E] bg-[#FFF5F7] text-[#9E3E51] font-semibold'
                      : 'border-[#F0DCE2] bg-white text-[#7A6867]'
                  }`}
                >
                  短图 4:3
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditCardRatio('tall');
                    playStampPressSound();
                  }}
                  className={`py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                    editCardRatio === 'tall'
                      ? 'border-[#FF8A9E] bg-[#FFF5F7] text-[#9E3E51] font-semibold'
                      : 'border-[#F0DCE2] bg-white text-[#7A6867]'
                  }`}
                >
                  长图 3:4
                </button>
              </div>
            </div>

            {/* Frame Style Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#8E4356] block">
                相纸边框风格（{POLAROID_FRAME_CATALOG.length}款）
              </label>
              <div className="grid grid-cols-3 gap-2">
                {POLAROID_FRAME_CATALOG.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setEditFrameStyle(item.id);
                      playStampPressSound();
                    }}
                    className={`p-2 rounded-xl border text-xs flex flex-col items-center gap-1 transition-all cursor-pointer ${
                      editFrameStyle === item.id
                        ? 'border-[#FF8A9E] bg-[#FFF5F7] text-[#9E3E51] font-semibold'
                        : 'border-[#F0DCE2] bg-white text-[#7A6867]'
                    }`}
                  >
                    <PolaroidFrameSwatchIcon frameStyle={item.id} />
                    <span>{item.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Filter Preset Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#8E4356] block">
                杂志感滤镜（{MEMORY_FILTER_CATALOG.length}款）
              </label>
              <div className="grid grid-cols-4 gap-2">
                {MEMORY_FILTER_CATALOG.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setEditFilterStyle(item.id);
                      playStampPressSound();
                    }}
                    className={`py-2 px-1 rounded-xl border text-xs flex flex-col items-center gap-1 transition-all cursor-pointer ${
                      editFilterStyle === item.id
                        ? 'border-[#FF8A9E] bg-[#FFF5F7] text-[#9E3E51] font-semibold'
                        : 'border-[#F0DCE2] bg-white text-[#7A6867]'
                    }`}
                  >
                    <PolaroidFilterSwatchThumb
                      filterStyle={item.id}
                      previewSrc={
                        displayPhoto && !photoError
                          ? resolveMediaUrl(displayPhoto)
                          : undefined
                      }
                      sizeClass="w-8 h-8"
                    />
                    <span className="text-[0.6875rem] whitespace-nowrap">
                      {item.shortLabel}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Multi-Photo Upload & Order Management */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-[#8E4356]">
                  管理相纸照片（{editSlides.length}/{MAX_POLAROID_PHOTOS} 张）
                </label>
                {editSlides.length > 0 && (
                  <span className="text-[0.6875rem] text-[#A68890]">
                    当前第 {safeSlideIndex + 1} 张
                  </span>
                )}
              </div>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*,video/mp4,video/quicktime,video/webm"
                multiple
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <input
                ref={liveVideoInputRef}
                type="file"
                accept="video/mp4,video/quicktime,video/webm"
                onChange={handleAttachEditLiveVideo}
                className="hidden"
              />

              {editSlides.length > 0 && (
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 px-0.5">
                  {editSlides.map((slide, idx) => {
                    const isCurrent = idx === safeSlideIndex;
                    return (
                      <div key={slide.id} className="relative shrink-0">
                        <button
                          type="button"
                          onClick={() => setActiveSlideIndex(idx)}
                          aria-label={`编辑第 ${idx + 1} 张照片`}
                          className={`w-13 h-13 rounded-xl overflow-hidden border transition-all cursor-pointer block ${
                            isCurrent
                              ? 'border-[#FF6584] ring-2 ring-[#FF8A9E]/35 scale-[1.03]'
                              : 'border-[#F2DCE2] opacity-80 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={resolveThumbnailUrl(slide.photoDataUrl)}
                            alt={`编辑缩略图 ${idx + 1}`}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover"
                          />
                        </button>
                        {idx === 0 && (
                          <span className="pointer-events-none absolute -top-1 left-1 px-1 rounded-full bg-[#FF6584] text-white text-[0.5625rem] font-semibold leading-tight shadow-2xs">
                            封面
                          </span>
                        )}
                        {(slide.liveVideoUrl ||
                          slide.localLiveVideoUrl ||
                          slide.isUploadingLive) && (
                          <span className="pointer-events-none absolute bottom-0.5 right-0.5 px-1 rounded bg-[#FFFDF8]/92 border border-[#F4CED8] text-[#9E3E51] text-[0.5rem] font-bold leading-tight shadow-2xs">
                            LIVE
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveEditSlide(idx)}
                          aria-label={`删除第 ${idx + 1} 张照片`}
                          className="absolute -top-1 -right-1 w-4.5 h-4.5 rounded-full bg-[#4A3E3D]/85 text-white flex items-center justify-center shadow-2xs cursor-pointer hover:bg-[#BA1A1A]"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    );
                  })}

                  {editSlides.length < MAX_POLAROID_PHOTOS && (
                    <button
                      type="button"
                      onClick={() => photoInputRef.current?.click()}
                      aria-label="继续添加相册照片"
                      className="w-13 h-13 rounded-xl border border-dashed border-[#FF8A9E] bg-[#FFF7F9] text-[#9E3E51] flex flex-col items-center justify-center gap-0.5 shrink-0 cursor-pointer hover:bg-[#FFEBF0]"
                    >
                      <Plus className="w-4 h-4" />
                      <span className="text-[0.5625rem] tabular-nums">加图</span>
                    </button>
                  )}
                </div>
              )}

              {editSlides.length < MAX_POLAROID_PHOTOS && (
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="w-full py-2.5 rounded-xl border border-dashed border-[#FF8A9E] bg-[#FFF7F9] text-xs text-[#9E3E51] flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#FFEBF0]"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>
                    {editSlides.length > 0
                      ? `继续添加照片或实况（还可加 ${MAX_POLAROID_PHOTOS - editSlides.length} 张）`
                      : '从相册上传照片或实况视频（最多 9 张）'}
                  </span>
                </button>
              )}

              {editSlides.length > 1 && (
                <div className="flex items-center justify-between gap-2 text-[0.6875rem] pt-0.5">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={safeSlideIndex === 0}
                      onClick={() =>
                        handleMoveEditSlide(safeSlideIndex, safeSlideIndex - 1)
                      }
                      className="px-2 py-1 rounded-lg bg-white border border-[#F2E4DC] text-[#7A6968] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      ← 前移
                    </button>
                    <button
                      type="button"
                      disabled={safeSlideIndex >= editSlides.length - 1}
                      onClick={() =>
                        handleMoveEditSlide(safeSlideIndex, safeSlideIndex + 1)
                      }
                      className="px-2 py-1 rounded-lg bg-white border border-[#F2E4DC] text-[#7A6968] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      后移 →
                    </button>
                  </div>
                  {safeSlideIndex > 0 && (
                    <button
                      type="button"
                      onClick={() => handleMoveEditSlide(safeSlideIndex, 0)}
                      className="px-2.5 py-1 rounded-lg bg-[#FFF0F4] border border-[#F4C4D0] text-[#9E3E51] font-medium inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Star className="w-3 h-3 fill-[#FF8A9E] text-[#FF8A9E]" />
                      <span>设为封面</span>
                    </button>
                  )}
                </div>
              )}

              {activeEditSlide && (
                <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-[#FFF7F9] border border-[#F5DCE4] text-[0.6875rem]">
                  <div className="flex items-center gap-1.5 min-w-0 text-[#8E4356]">
                    {activeEditSlide.isUploadingLive ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FF6584] shrink-0" />
                        <span className="truncate font-medium">
                          正在上传第 {safeSlideIndex + 1} 张的实况视频…
                        </span>
                      </>
                    ) : activeEditSlide.liveVideoUrl ||
                      activeEditSlide.localLiveVideoUrl ? (
                      <>
                        <LivePhotoIcon className="w-3.5 h-3.5 text-[#FF6584] shrink-0" />
                        <span className="truncate font-medium">
                          第 {safeSlideIndex + 1} 张已开启实况
                          {activeEditSlide.liveDurationMs
                            ? ` · ${(
                                Math.min(activeEditSlide.liveDurationMs, 8000) /
                                1000
                              ).toFixed(1)}s`
                            : ''}
                        </span>
                      </>
                    ) : (
                      <>
                        <LivePhotoIcon className="w-3.5 h-3.5 text-[#C89AA6] shrink-0" />
                        <span className="truncate text-[#8C7B7A]">
                          为第 {safeSlideIndex + 1} 张照片添加实况视频（≤12MB）
                        </span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={Boolean(activeEditSlide.isUploadingLive)}
                      onClick={() => liveVideoInputRef.current?.click()}
                      className="px-2.5 py-1 rounded-lg bg-[#FFFDF8] border border-[#F2C6D0] text-[#9E3E51] font-medium cursor-pointer disabled:opacity-50 hover:bg-[#FFF0F4]"
                    >
                      {activeEditSlide.liveVideoUrl ||
                      activeEditSlide.localLiveVideoUrl
                        ? '换实况'
                        : '+ 配实况'}
                    </button>
                    {(activeEditSlide.liveVideoUrl ||
                      activeEditSlide.localLiveVideoUrl) &&
                      !activeEditSlide.isUploadingLive && (
                        <button
                          type="button"
                          onClick={handleRemoveEditSlideLive}
                          aria-label="移除当前照片的实况视频"
                          className="w-6.5 h-6.5 rounded-lg bg-white border border-[#F2DCE2] text-[#9A8987] hover:text-[#BA1A1A] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                  </div>
                </div>
              )}

              {activeSlide && (
                <div className="space-y-1.5 pt-1.5">
                  <div className="flex items-center justify-between text-xs text-[#8E4356]">
                    <span className="font-medium">
                      第 {safeSlideIndex + 1} 张取景垂直偏置
                    </span>
                    <span className="text-[0.6875rem] text-[#A68890] tabular-nums">
                      {displayPhotoPosition.y}%
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateActiveEditSlidePosition((prev) => ({ ...prev, y: 15 }))
                      }
                      className={`flex-1 py-1.5 rounded-xl text-xs transition-colors cursor-pointer border ${
                        displayPhotoPosition.y <= 25
                          ? 'bg-[#FFEFF2] border-[#F2B6C5] text-[#9E3E51] font-semibold'
                          : 'bg-[#FFFDF8] border-[#F2E4DC] text-[#7A6968]'
                      }`}
                    >
                      居上
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateActiveEditSlidePosition((prev) => ({ ...prev, y: 50 }))
                      }
                      className={`flex-1 py-1.5 rounded-xl text-xs transition-colors cursor-pointer border ${
                        displayPhotoPosition.y > 25 && displayPhotoPosition.y < 75
                          ? 'bg-[#FFEFF2] border-[#F2B6C5] text-[#9E3E51] font-semibold'
                          : 'bg-[#FFFDF8] border-[#F2E4DC] text-[#7A6968]'
                      }`}
                    >
                      居中
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateActiveEditSlidePosition((prev) => ({ ...prev, y: 85 }))
                      }
                      className={`flex-1 py-1.5 rounded-xl text-xs transition-colors cursor-pointer border ${
                        displayPhotoPosition.y >= 75
                          ? 'bg-[#FFEFF2] border-[#F2B6C5] text-[#9E3E51] font-semibold'
                          : 'bg-[#FFFDF8] border-[#F2E4DC] text-[#7A6968]'
                      }`}
                    >
                      居下
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-2 flex items-center justify-between gap-3 border-t border-[#F5E8E0]">
              {onDeleteMemory && (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="px-3 py-2 rounded-xl border border-[#F5C2CE] text-xs text-[#BA1A1A] hover:bg-[#FFF0F3] cursor-pointer inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>删除相纸</span>
                </button>
              )}

              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => {
                    releaseAllBlobUrls();
                    setEditCardRatio(memory.cardRatio || 'short');
                    setEditFilterStyle(memory.filterStyle || 'original');
                    setEditFrameStyle(memory.frameStyle || 'washi_tape');
                    setEditSlides(toDetailEditSlides(memory));
                    setActiveSlideIndex(0);
                    setIsEditing(false);
                  }}
                  className="px-4 py-2 rounded-xl text-xs text-[#8C7B7A] cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={hasUploadingEditLive}
                  className="btn-love-primary px-5 py-2 text-xs min-h-[36px] cursor-pointer disabled:opacity-60 inline-flex items-center gap-1.5"
                >
                  {hasUploadingEditLive && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                  <span>{hasUploadingEditLive ? '实况上传中…' : '保存修改'}</span>
                </button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            key="delete-memory-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setConfirmDelete(false)}
            className="fixed inset-0 z-50 bg-[#3B282D]/48 flex items-center justify-center p-5"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[320px] rounded-3xl bg-[#FFFDF9] border border-[#F3DCE2] p-5 text-center space-y-4 shadow-xl"
            >
              <div className="space-y-1">
                <h3 className="typo-headline-sm text-[#4A3439]">
                  移出时光相册？
                </h3>
                <p className="text-xs text-[#8C7B7A] leading-relaxed">
                  确定要将这张《{memory.title}》拍立得从相册手账中删除吗？
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="py-2.5 rounded-full border border-[#ECD8DF] text-xs text-[#7A5C61] cursor-pointer"
                >
                  保留
                </button>
                <button
                  type="button"
                  onClick={handleDeleteSelf}
                  className="py-2.5 rounded-full bg-[#BA1A1A] text-white text-xs font-semibold cursor-pointer"
                >
                  确认删除
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Couple Sticky Notes Section */}
      <section
        data-morph-detail-chrome="true"
        className="creamy-card p-5 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="typo-label-lg text-[#4A3E3D]">双人相纸背面批注</h3>
          {notes.length > 0 && (
            <span className="text-[0.6875rem] text-[#A0888C]">
              共 {notes.length} 条便签
            </span>
          )}
        </div>

        {notes.length === 0 ? (
          <div className="py-6 px-4 rounded-2xl bg-[#FFFDF8] hairline-frame text-center space-y-1">
            <p className="typo-label-sm text-[#A89496]">还没有背面批注 ♡</p>
            <p className="text-[0.6875rem] text-[#B8A6A8]">
              在下方写下第一张属于你们的悄悄话便签吧～
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            <AnimatePresence initial={false}>
              {notes.map((n, idx) => (
                <motion.div
                  key={n.id || idx}
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96, y: -4 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-2xl bg-[#FFFDF8] hairline-frame p-3.5 space-y-1 relative"
                >
                  <div className="flex items-center justify-between">
                    <span className="typo-label-sm text-[#9E3E51]">
                      {n.author} 的手写便签
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteStickyNote(idx)}
                      aria-label="删除便签"
                      className="text-[#C5A8B0] hover:text-[#BA1A1A] active:text-[#BA1A1A] p-1 -mr-1 cursor-pointer transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="typo-body-md text-[#4A3E3D] break-words">{n.text}</p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        <form onSubmit={handleAddSweetNote} className="flex items-center gap-2">
          <input
            type="text"
            aria-label="追加相纸背面便签"
            value={extraNote}
            onChange={(e) => setExtraNote(e.target.value)}
            placeholder={`以「${myAuthor}」身份在相纸背面补一句悄悄话...`}
            className="creamy-input flex-1 px-4 py-2"
          />
          <button
            type="submit"
            className="btn-love-primary px-4 py-2 min-h-[40px] cursor-pointer shrink-0"
          >
            贴上便签
          </button>
        </form>
      </section>
    </div>
  );
};
