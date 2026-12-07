import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Loader2,
  Palette,
  Plus,
  Send,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  IllustrationScene,
  MAX_POLAROID_PHOTOS,
  MemoryCardRatio,
  MemoryFilterStyle,
  MemoryItem,
  PolaroidFrameStyle,
} from '../../types/creamy';
import {
  MEMORY_FILTER_CATALOG,
  resolveMemoryFilterMeta,
  serializeMemoryPhotos,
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
  playShutterSound,
  playStampPressSound,
  processPolaroidPhotoFile,
} from '../../utils/creamySoundAndPhoto';
import {
  resolveMediaUrl,
  uploadPhotoApi,
  uploadVideoApi,
} from '../../utils/cloudSync';
import {
  detectAndExtractMotionPhoto,
  extractCoverFromVideoFile,
  isVideoFile,
  validateAndProbeLiveVideoFile,
} from '../../utils/livePhotoParser';
import { LivePhotoIcon, PolaroidLiveMedia } from '../PolaroidLiveMedia';
import { PolaroidVoiceStickerWidget } from '../PolaroidVoiceStickerWidget';
import { SecondaryHeaderBar } from './SecondaryHeaderBar';

/* ============================================================================
 * 1. 冲印拍立得二级页 (MemoryCreateSecondaryView - 极简拍立得直写体验)
 * ========================================================================== */
const SCENE_LIST: Array<{
  id: IllustrationScene;
  label: string;
}> = [
  { id: 'cafe_date', label: '草莓拿铁' },
  { id: 'sunset_beach', label: '橘子海日落' },
  { id: 'picnic_cake', label: '纪念日蛋糕' },
  { id: 'pottery_studio', label: '手作对杯' },
  { id: 'cinema_night', label: '露天电影' },
  { id: 'snow_fireworks', label: '初雪烟花' },
  { id: 'sakura_train', label: '樱花电车' },
  { id: 'camping_starlight', label: '星野露营' },
  { id: 'bookshop_rain', label: '听雨书屋' },
  { id: 'ferris_wheel', label: '暮色摩天轮' },
];

interface CreateSlideItem {
  id: string;
  localPreviewUrl: string;
  photoDataUrl: string;
  photoPosition: { x: number; y: number };
  liveVideoUrl?: string;
  localLiveVideoUrl?: string;
  liveDurationMs?: number;
  isUploadingLive?: boolean;
}

export const MemoryCreateSecondaryView: React.FC<{
  myAuthorName?: string;
  onBack: () => void;
  onSaveMemory: (
    memory: Omit<MemoryItem, 'id' | 'likes' | 'likedByMe' | 'rotationDeg'>
  ) => void;
}> = ({ myAuthorName, onBack, onSaveMemory }) => {
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [sceneIndex, setSceneIndex] = useState(0);
  const [photoMode, setPhotoMode] = useState<'illustration' | 'photo'>(
    'illustration'
  );
  const [frameStyle, setFrameStyle] =
    useState<PolaroidFrameStyle>('washi_tape');
  const [filterStyle, setFilterStyle] = useState<MemoryFilterStyle>('original');
  const activeFilterMeta = resolveMemoryFilterMeta(filterStyle);
  const [cardRatio, setCardRatio] = useState<MemoryCardRatio>('short');
  const previewAspectClass =
    cardRatio === 'tall' ? 'aspect-[3/4]' : 'aspect-[4/3]';
  const [photoSlides, setPhotoSlides] = useState<CreateSlideItem[]>([]);
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [isDeveloping, setIsDeveloping] = useState<boolean>(false);
  const [voiceSticker, setVoiceSticker] = useState<{
    voiceStickerUrl?: string;
    voiceStickerDurationSec?: number;
    voiceStickerAuthor?: string;
  }>({});
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const liveVideoInputRef = useRef<HTMLInputElement | null>(null);
  const developTimerRef = useRef<number | null>(null);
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

  useEffect(() => {
    return () => {
      if (developTimerRef.current !== null) {
        window.clearTimeout(developTimerRef.current);
      }
      for (const u of createdBlobUrlsRef.current) {
        try {
          URL.revokeObjectURL(u);
        } catch {
          // ignore
        }
      }
      createdBlobUrlsRef.current.clear();
    };
  }, []);

  const hasUploadingLive = photoSlides.some((s) => Boolean(s.isUploadingLive));

  const safeActiveIndex =
    photoSlides.length === 0
      ? 0
      : Math.min(activeSlideIndex, photoSlides.length - 1);
  const activeSlide = photoSlides[safeActiveIndex];
  const photoPosition = activeSlide?.photoPosition || { x: 50, y: 50 };

  const updateActiveSlidePosition = (
    updater:
      | { x: number; y: number }
      | ((prev: { x: number; y: number }) => { x: number; y: number })
  ) => {
    setPhotoSlides((prev) => {
      if (prev.length === 0) return prev;
      const idx = Math.min(safeActiveIndex, prev.length - 1);
      return prev.map((slide, i) => {
        if (i !== idx) return slide;
        const nextPos =
          typeof updater === 'function' ? updater(slide.photoPosition) : updater;
        return { ...slide, photoPosition: nextPos };
      });
    });
  };

  const isDraggingRef = useRef(false);
  const dragStartRef = useRef<{ clientX: number; clientY: number; posX: number; posY: number }>({
    clientX: 0,
    clientY: 0,
    posX: 50,
    posY: 50,
  });

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!activeSlide) return;
    isDraggingRef.current = true;
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      posX: photoPosition.x,
      posY: photoPosition.y,
    };
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const deltaX = e.clientX - dragStartRef.current.clientX;
    const deltaY = e.clientY - dragStartRef.current.clientY;
    const newX = Math.min(100, Math.max(0, dragStartRef.current.posX - (deltaX / rect.width) * 100));
    const newY = Math.min(100, Math.max(0, dragStartRef.current.posY - (deltaY / rect.height) * 100));
    updateActiveSlidePosition({ x: Math.round(newX), y: Math.round(newY) });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = false;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
    } catch {
      // ignore
    }
  };

  const currentScene = SCENE_LIST[sceneIndex];
  const nowDate = new Date();
  const previewDateText = `${nowDate.getFullYear()}.${String(
    nowDate.getMonth() + 1
  ).padStart(2, '0')}.${String(nowDate.getDate()).padStart(2, '0')}`;

  const handleCycleScene = () => {
    setSceneIndex((prev) => (prev + 1) % SCENE_LIST.length);
  };

  const handleTriggerFilePicker = () => {
    setError('');
    fileInputRef.current?.click();
  };

  const uploadLiveVideoForSlide = (slideId: string, videoBlob: Blob) => {
    void uploadVideoApi(videoBlob).then((res) => {
      if (res.ok) {
        setPhotoSlides((prev) =>
          prev.map((item) =>
            item.id === slideId
              ? { ...item, liveVideoUrl: res.url, isUploadingLive: false }
              : item
          )
        );
      } else {
        setPhotoSlides((prev) =>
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
        window.dispatchEvent(
          new CustomEvent('creamy-toast', { detail: res.error })
        );
      }
    });
  };

  const handlePhotoFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const selectedFiles = Array.from(e.target.files || []);
    e.target.value = '';
    if (selectedFiles.length === 0) return;

    const remainingSlots = MAX_POLAROID_PHOTOS - photoSlides.length;
    if (remainingSlots <= 0) {
      setError(`每张拍立得最多放 ${MAX_POLAROID_PHOTOS} 张照片哦 ♡`);
      return;
    }

    if (selectedFiles.length > remainingSlots) {
      window.dispatchEvent(
        new CustomEvent('creamy-toast', {
          detail: `单张拍立得上限 ${MAX_POLAROID_PHOTOS} 张，已为你自动选取前 ${remainingSlots} 张 ♡`,
        })
      );
    }

    const batch = selectedFiles.slice(0, remainingSlots);
    setError('');

    try {
      const processedList: Array<{
        slide: CreateSlideItem;
        pendingVideoBlob?: Blob;
      }> = [];
      let detectedMotionCount = 0;
      let anyLongVideo = false;

      for (let i = 0; i < batch.length; i++) {
        const file = batch[i];
        const slideId = `cslide-${Date.now()}-${i}-${Math.random()
          .toString(36)
          .slice(2, 6)}`;

        if (isVideoFile(file)) {
          const videoRes = await extractCoverFromVideoFile(file);
          if (videoRes.exceededRecommendedDuration) {
            anyLongVideo = true;
          }
          const localLiveUrl = trackBlobUrl(videoRes.videoBlob);
          processedList.push({
            slide: {
              id: slideId,
              localPreviewUrl: videoRes.coverDataUrl,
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
          const processedDataUrl = await processPolaroidPhotoFile(
            motionPhoto.stillImageFile
          );
          const localLiveUrl = trackBlobUrl(motionPhoto.videoBlob);
          processedList.push({
            slide: {
              id: slideId,
              localPreviewUrl: processedDataUrl,
              photoDataUrl: processedDataUrl,
              photoPosition: { x: 50, y: 50 },
              localLiveVideoUrl: localLiveUrl,
              liveDurationMs: motionPhoto.durationMs,
              isUploadingLive: true,
            },
            pendingVideoBlob: motionPhoto.videoBlob,
          });
        } else {
          const processedDataUrl = await processPolaroidPhotoFile(file);
          processedList.push({
            slide: {
              id: slideId,
              localPreviewUrl: processedDataUrl,
              photoDataUrl: processedDataUrl,
              photoPosition: { x: 50, y: 50 },
            },
          });
        }
      }

      if (processedList.length === 0) return;
      const firstNewIndex = photoSlides.length;
      const newSlides = processedList.map((entry) => entry.slide);
      setPhotoSlides((prev) =>
        [...prev, ...newSlides].slice(0, MAX_POLAROID_PHOTOS)
      );
      setActiveSlideIndex(firstNewIndex);
      setPhotoMode('photo');
      setIsDeveloping(true);
      playShutterSound();

      if (detectedMotionCount > 0) {
        window.dispatchEvent(
          new CustomEvent('creamy-toast', {
            detail:
              detectedMotionCount > 1
                ? `已自动识别 ${detectedMotionCount} 张实况照片 ✨ 点左上角 LIVE 可预览`
                : '已自动识别实况照片 ✨ 点左上角 LIVE 可预览',
          })
        );
      } else if (anyLongVideo) {
        window.dispatchEvent(
          new CustomEvent('creamy-toast', {
            detail: '视频超过 8 秒，实况播放将自动取前 8 秒精彩瞬间 ✨',
          })
        );
      }

      if (developTimerRef.current !== null) {
        window.clearTimeout(developTimerRef.current);
      }
      developTimerRef.current = window.setTimeout(() => {
        setIsDeveloping(false);
        developTimerRef.current = null;
      }, 1100);

      for (const entry of processedList) {
        void uploadPhotoApi(entry.slide.localPreviewUrl).then((remoteUrl) => {
          if (!remoteUrl) return;
          setPhotoSlides((prev) =>
            prev.map((item) =>
              item.id === entry.slide.id
                ? { ...item, photoDataUrl: remoteUrl }
                : item
            )
          );
        });
        if (entry.pendingVideoBlob) {
          uploadLiveVideoForSlide(entry.slide.id, entry.pendingVideoBlob);
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : '读取相册照片失败，请重试'
      );
    }
  };

  const handleAttachLiveVideo = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !activeSlide) return;

    const targetSlideId = activeSlide.id;
    setError('');
    try {
      const { videoBlob, durationMs, exceededRecommendedDuration } =
        await validateAndProbeLiveVideoFile(file);
      const localLiveUrl = trackBlobUrl(videoBlob);

      setPhotoSlides((prev) =>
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
        window.dispatchEvent(
          new CustomEvent('creamy-toast', {
            detail: '已绑为实况 ✨ 超过 8 秒将自动取前 8 秒播放',
          })
        );
      }
      uploadLiveVideoForSlide(targetSlideId, videoBlob);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : '读取实况视频失败，请重试'
      );
    }
  };

  const handleRemoveActiveLiveVideo = () => {
    if (!activeSlide) return;
    const targetId = activeSlide.id;
    setPhotoSlides((prev) =>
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

  const handleRemoveSlide = (idx: number) => {
    setPhotoSlides((prev) => {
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

  const handleMoveSlide = (idx: number, targetIdx: number) => {
    setPhotoSlides((prev) => {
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

  const outerSwipeRef = useRef<{
    startX: number;
    startY: number;
    pointerId: number;
  } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('给这张拍立得写个小标题吧～');
      return;
    }
    if (photoMode === 'photo' && photoSlides.length === 0) {
      setError('请先从相册选择照片，或切回手绘插画模式哦～');
      return;
    }
    if (photoMode === 'photo' && hasUploadingLive) {
      setError('实况视频正在上传中，稍等几秒完成即可冲印哦～');
      return;
    }
    const now = new Date();
    const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(
      2,
      '0'
    )}.${String(now.getDate()).padStart(2, '0')} · ${String(
      now.getHours()
    ).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const serializedPhotos =
      photoMode === 'photo' && photoSlides.length > 0
        ? serializeMemoryPhotos(photoSlides)
        : {};

    playShutterSound();
    onSaveMemory({
      title: title.trim(),
      caption: caption.trim() || '把今天最甜的一瞬间封存在相纸里 ♡',
      date: dateStr,
      location: '方糖小馆',
      category: '甜蜜日常',
      scene: currentScene.id,
      frameStyle,
      filterStyle,
      cardRatio,
      ...serializedPhotos,
      ...(voiceSticker.voiceStickerUrl ? voiceSticker : {}),
      partnerTag: '双人手账',
      weather: '暖阳微风 22°C',
    });
  };

  return (
    <div aria-label="冲印拍立得二级页面" className="space-y-6 pb-6">
      <SecondaryHeaderBar subtitle="在相纸上直接写下回忆" onBack={onBack} />

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Hidden File Input for Multi-Select Real Album Photos & Short Live Videos */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/mp4,video/quicktime,video/webm"
          multiple
          data-testid="polaroid-photo-input"
          onChange={handlePhotoFileChange}
          className="hidden"
        />

        {/* Hidden File Input for Attaching a Live Video Clip to the Current Slide */}
        <input
          ref={liveVideoInputRef}
          type="file"
          accept="video/mp4,video/quicktime,video/webm"
          data-testid="polaroid-live-video-input"
          onChange={handleAttachLiveVideo}
          className="hidden"
        />

        {/* Direct WYSIWYG Polaroid Card */}
        <div
          data-no-swipe-back="true"
          className={`creamy-polaroid space-y-4 p-5 ${
            photoMode === 'photo' && photoSlides.length > 1 ? 'touch-pan-y' : ''
          }`}
          onPointerDown={(e) => {
            if (
              photoMode !== 'photo' ||
              photoSlides.length <= 1 ||
              e.button !== 0
            ) {
              return;
            }
            const target = e.target as HTMLElement | null;
            if (
              target?.closest(
                '[data-photo-crop-area="true"], [data-filmstrip-track="true"], input, textarea, button, select'
              )
            ) {
              return;
            }
            outerSwipeRef.current = {
              startX: e.clientX,
              startY: e.clientY,
              pointerId: e.pointerId,
            };
          }}
          onPointerUp={(e) => {
            const swipe = outerSwipeRef.current;
            outerSwipeRef.current = null;
            if (
              !swipe ||
              swipe.pointerId !== e.pointerId ||
              photoMode !== 'photo' ||
              photoSlides.length <= 1
            ) {
              return;
            }
            const dx = e.clientX - swipe.startX;
            const dy = e.clientY - swipe.startY;
            if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.25) {
              setActiveSlideIndex((cur) =>
                Math.max(
                  0,
                  Math.min(photoSlides.length - 1, cur + (dx < 0 ? 1 : -1))
                )
              );
            }
          }}
          onPointerCancel={() => {
            outerSwipeRef.current = null;
          }}
        >
          {/* Segmented Mode Switcher: Illustration vs Real Photo */}
          <div className="flex items-center justify-between gap-2">
            <div
              data-testid="polaroid-mode-switcher"
              className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-[#FFF6F8] border border-[#F5DCE4] w-full"
            >
              <button
                type="button"
                data-testid="mode-illustration-btn"
                onClick={() => {
                  setPhotoMode('illustration');
                  setError('');
                }}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl typo-label-md flex items-center justify-center gap-1.5 cursor-pointer transition-all whitespace-nowrap ${
                  photoMode === 'illustration'
                    ? 'bg-[#FFFDF8] text-[#9E3E51] font-semibold shadow-2xs border border-[#F2D5DD]'
                    : 'text-[#8C7B7A] hover:text-[#4A3E3D]'
                }`}
              >
                <Palette className="w-3.5 h-3.5 text-[#FF8A9E] shrink-0" />
                <span>手绘插画</span>
              </button>

              <button
                type="button"
                data-testid="mode-photo-btn"
                onClick={() => {
                  setPhotoMode('photo');
                  setError('');
                }}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl typo-label-md flex items-center justify-center gap-1.5 cursor-pointer transition-all whitespace-nowrap ${
                  photoMode === 'photo'
                    ? 'bg-[#FFFDF8] text-[#9E3E51] font-semibold shadow-2xs border border-[#F2D5DD]'
                    : 'text-[#8C7B7A] hover:text-[#4A3E3D]'
                }`}
              >
                <ImagePlus className="w-3.5 h-3.5 text-[#FF8A9E] shrink-0" />
                <span>真实相册</span>
              </button>
            </div>
          </div>

          {/* Card Ratio Selector (短图 4:3 vs 长图 3:4) */}
          <div className="flex items-center justify-between gap-2 px-0.5">
            <span className="text-[0.6875rem] font-medium text-[#8E4356]">
              相纸画幅
            </span>
            <div
              role="group"
              aria-label="选择相纸画幅比例"
              className="inline-flex items-center gap-1 p-0.5 rounded-full bg-[#FFF6F8] border border-[#F5DCE4]"
            >
              <button
                type="button"
                data-testid="ratio-short-btn"
                onClick={() => {
                  setCardRatio('short');
                  playStampPressSound();
                }}
                aria-pressed={cardRatio === 'short'}
                className={`px-3 py-1 rounded-full text-[0.6875rem] font-medium cursor-pointer transition-colors ${
                  cardRatio === 'short'
                    ? 'bg-[#FFFDF8] text-[#9E3E51] shadow-2xs border border-[#F2D5DD]'
                    : 'text-[#8C7B7A]'
                }`}
              >
                短图 4:3
              </button>
              <button
                type="button"
                data-testid="ratio-tall-btn"
                onClick={() => {
                  setCardRatio('tall');
                  playStampPressSound();
                }}
                aria-pressed={cardRatio === 'tall'}
                className={`px-3 py-1 rounded-full text-[0.6875rem] font-medium cursor-pointer transition-colors ${
                  cardRatio === 'tall'
                    ? 'bg-[#FFFDF8] text-[#9E3E51] shadow-2xs border border-[#F2D5DD]'
                    : 'text-[#8C7B7A]'
                }`}
              >
                长图 3:4
              </button>
            </div>
          </div>

          {/* Polaroid Frame Viewport with Decorative Magazine Overlay */}
          {photoMode === 'illustration' ? (
            <button
              type="button"
              onClick={handleCycleScene}
              aria-label="点击切换拍立得插画画面"
              className={`relative ${previewAspectClass} w-full rounded-xl overflow-hidden hairline-frame bg-[#FFF5F7] block cursor-pointer group`}
            >
              <div className="relative w-full h-full isolate overflow-hidden">
                <div
                  className="w-full h-full"
                  style={
                    activeFilterMeta.cssFilter !== 'none'
                      ? { filter: activeFilterMeta.cssFilter }
                      : undefined
                  }
                >
                  <PolaroidSceneIllustration scene={currentScene.id} />
                </div>
                <PolaroidFilterLayers filterStyle={filterStyle} />
              </div>
              <PolaroidFrameOverlay
                frameStyle={frameStyle}
                dateText={previewDateText}
              />
            </button>
          ) : (
            <div className="space-y-2">
              <div
                data-photo-crop-area="true"
                className={`relative ${previewAspectClass} w-full rounded-xl overflow-hidden hairline-frame bg-[#FFF5F7] touch-none select-none cursor-grab active:cursor-grabbing`}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
              >
                {activeSlide ? (
                  <div className="relative w-full h-full">
                    <motion.div
                      key={activeSlide.id}
                      initial={{
                        opacity: 0.35,
                        filter: 'brightness(1.38) blur(5px)',
                      }}
                      animate={{
                        opacity: 1,
                        filter: 'brightness(1) blur(0px)',
                      }}
                      transition={{ duration: 0.9, ease: 'easeOut' }}
                      className="relative w-full h-full"
                    >
                      <PolaroidLiveMedia
                        slideKey={activeSlide.id}
                        photoSrc={
                          activeSlide.localPreviewUrl ||
                          resolveMediaUrl(activeSlide.photoDataUrl)
                        }
                        photoAlt={title || `上传的拍立得照片 ${safeActiveIndex + 1}`}
                        liveVideoSrc={
                          activeSlide.localLiveVideoUrl ||
                          (activeSlide.liveVideoUrl
                            ? resolveMediaUrl(activeSlide.liveVideoUrl)
                            : undefined)
                        }
                        photoPosition={photoPosition}
                        cssFilter={activeFilterMeta.cssFilter}
                        autoPlayMutedOnce={false}
                        allowLongPress={false}
                        isUploadingLive={Boolean(activeSlide.isUploadingLive)}
                        imgTestId="polaroid-uploaded-preview"
                        filterOverlay={
                          <PolaroidFilterLayers filterStyle={filterStyle} />
                        }
                        frameOverlay={
                          <PolaroidFrameOverlay
                            frameStyle={frameStyle}
                            dateText={previewDateText}
                          />
                        }
                      />
                    </motion.div>
                    {isDeveloping &&
                      !activeSlide.localLiveVideoUrl &&
                      !activeSlide.liveVideoUrl &&
                      !activeSlide.isUploadingLive && (
                        <span className="pointer-events-none absolute top-3 left-3 z-20 px-2.5 py-1 rounded-full bg-[#FFFDF8]/90 text-[#9E3E51] text-[0.6875rem] font-medium shadow-2xs">
                          相纸显影中...
                        </span>
                      )}
                    <span className="pointer-events-none absolute top-3 right-3 z-20 px-2.5 py-0.5 rounded-full bg-[#3D3030]/76 text-white text-[0.625rem] font-medium shadow-2xs tabular-nums">
                      {photoSlides.length > 1
                        ? `第 ${safeActiveIndex + 1}/${photoSlides.length} 张 · 拖动调整`
                        : '拖动照片调整位置'}
                    </span>

                    {photoSlides.length > 1 && safeActiveIndex > 0 && (
                      <button
                        type="button"
                        aria-label="上一张照片"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => setActiveSlideIndex((i) => Math.max(0, i - 1))}
                        className="pointer-events-auto absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-[#FFFDF8]/88 text-[#4A3E3D] border border-[#F2DCE2] flex items-center justify-center shadow-xs cursor-pointer active:scale-92"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                    )}

                    {photoSlides.length > 1 &&
                      safeActiveIndex < photoSlides.length - 1 && (
                        <button
                          type="button"
                          aria-label="下一张照片"
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={() =>
                            setActiveSlideIndex((i) =>
                              Math.min(photoSlides.length - 1, i + 1)
                            )
                          }
                          className="pointer-events-auto absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full bg-[#FFFDF8]/88 text-[#4A3E3D] border border-[#F2DCE2] flex items-center justify-center shadow-xs cursor-pointer active:scale-92"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      )}

                    {photoSlides.length < MAX_POLAROID_PHOTOS && (
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={handleTriggerFilePicker}
                        className="pointer-events-auto absolute bottom-3 right-3 z-20 px-3 py-1.5 min-h-[34px] rounded-full bg-[#FFFDF8]/92 hairline-frame typo-label-sm text-[#9E3E51] flex items-center gap-1.5 cursor-pointer hover:bg-[#FFF5F7] active:scale-95 transition-transform whitespace-nowrap"
                      >
                        <Camera className="w-3.5 h-3.5 text-[#FF8A9E]" />
                        <span>加选照片 ({photoSlides.length}/{MAX_POLAROID_PHOTOS})</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    data-testid="polaroid-upload-trigger"
                    onClick={handleTriggerFilePicker}
                    className="relative w-full h-full flex flex-col items-center justify-center gap-2.5 p-6 text-center cursor-pointer hover:bg-[#FFF0F4] transition-colors"
                  >
                  <PolaroidFrameOverlay
                    frameStyle={frameStyle}
                    dateText={previewDateText}
                  />
                  <div className="w-12 h-12 rounded-2xl bg-[#FFFDF8] border border-[#F5DCE4] flex items-center justify-center shadow-2xs z-20">
                    <ImagePlus className="w-6 h-6 text-[#FF8A9E]" />
                  </div>
                  <div className="space-y-0.5 z-20">
                    <p className="typo-label-lg text-[#4A3E3D]">
                      点击选择照片或实况（最多 {MAX_POLAROID_PHOTOS} 张）
                    </p>
                    <p className="typo-body-sm text-[#8C7B7A]">
                      自动识别安卓实况照片，也支持选短视频生成实况 ♡
                    </p>
                  </div>
                </button>
              )}
              </div>

              {/* Multi-Photo Filmstrip & Order Manager */}
              {photoMode === 'photo' && photoSlides.length > 0 && (
                <div className="space-y-2 pt-0.5">
                  <div
                    data-filmstrip-track="true"
                    className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 px-0.5"
                  >
                    {photoSlides.map((slide, idx) => {
                      const isCurrent = idx === safeActiveIndex;
                      return (
                        <div key={slide.id} className="relative shrink-0">
                          <button
                            type="button"
                            onClick={() => setActiveSlideIndex(idx)}
                            aria-label={`切换到第 ${idx + 1} 张照片`}
                            className={`w-13 h-13 rounded-xl overflow-hidden border transition-all cursor-pointer block ${
                              isCurrent
                                ? 'border-[#FF6584] ring-2 ring-[#FF8A9E]/35 scale-[1.03]'
                                : 'border-[#F2DCE2] opacity-80 hover:opacity-100'
                            }`}
                          >
                            <img
                              src={
                                slide.localPreviewUrl ||
                                resolveMediaUrl(slide.photoDataUrl)
                              }
                              alt={`缩略图 ${idx + 1}`}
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
                            onClick={() => handleRemoveSlide(idx)}
                            aria-label={`移除第 ${idx + 1} 张照片`}
                            className="absolute -top-1 -right-1 w-4.5 h-4.5 rounded-full bg-[#4A3E3D]/85 text-white flex items-center justify-center shadow-2xs cursor-pointer hover:bg-[#BA1A1A]"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </div>
                      );
                    })}

                    {photoSlides.length < MAX_POLAROID_PHOTOS && (
                      <button
                        type="button"
                        onClick={handleTriggerFilePicker}
                        aria-label="继续添加照片"
                        className="w-13 h-13 rounded-xl border border-dashed border-[#FF8A9E]/75 bg-[#FFF7F9] text-[#9E3E51] flex flex-col items-center justify-center gap-0.5 shrink-0 cursor-pointer hover:bg-[#FFEBF0]"
                      >
                        <Plus className="w-4 h-4" />
                        <span className="text-[0.5625rem] tabular-nums">
                          {photoSlides.length}/{MAX_POLAROID_PHOTOS}
                        </span>
                      </button>
                    )}
                  </div>

                  {photoSlides.length > 1 && (
                    <div className="flex items-center justify-between gap-2 px-0.5 text-[0.6875rem]">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={safeActiveIndex === 0}
                          onClick={() =>
                            handleMoveSlide(safeActiveIndex, safeActiveIndex - 1)
                          }
                          className="px-2 py-0.5 rounded-lg bg-[#FFFDF8] border border-[#F2E4DC] text-[#7A6968] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                        >
                          ← 前移
                        </button>
                        <button
                          type="button"
                          disabled={safeActiveIndex >= photoSlides.length - 1}
                          onClick={() =>
                            handleMoveSlide(safeActiveIndex, safeActiveIndex + 1)
                          }
                          className="px-2 py-0.5 rounded-lg bg-[#FFFDF8] border border-[#F2E4DC] text-[#7A6968] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                        >
                          后移 →
                        </button>
                      </div>

                      {safeActiveIndex > 0 && (
                        <button
                          type="button"
                          onClick={() => handleMoveSlide(safeActiveIndex, 0)}
                          className="px-2.5 py-0.5 rounded-lg bg-[#FFF0F4] border border-[#F4C4D0] text-[#9E3E51] font-medium inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Star className="w-3 h-3 fill-[#FF8A9E] text-[#FF8A9E]" />
                          <span>设为第 1 张封面</span>
                        </button>
                      )}
                    </div>
                  )}

                  {/* Live Photo Attachment Control for Active Slide */}
                  {activeSlide && (
                    <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-[#FFF7F9] border border-[#F5DCE4] text-[0.6875rem]">
                      <div className="flex items-center gap-1.5 min-w-0 text-[#8E4356]">
                        {activeSlide.isUploadingLive ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FF6584] shrink-0" />
                            <span className="truncate font-medium">
                              正在上传第 {safeActiveIndex + 1} 张的实况视频…
                            </span>
                          </>
                        ) : activeSlide.liveVideoUrl ||
                          activeSlide.localLiveVideoUrl ? (
                          <>
                            <LivePhotoIcon className="w-3.5 h-3.5 text-[#FF6584] shrink-0" />
                            <span className="truncate font-medium">
                              第 {safeActiveIndex + 1} 张已开启实况
                              {activeSlide.liveDurationMs
                                ? ` · ${(
                                    Math.min(activeSlide.liveDurationMs, 8000) /
                                    1000
                                  ).toFixed(1)}s`
                                : ''}
                            </span>
                          </>
                        ) : (
                          <>
                            <LivePhotoIcon className="w-3.5 h-3.5 text-[#C89AA6] shrink-0" />
                            <span className="truncate text-[#8C7B7A]">
                              可为第 {safeActiveIndex + 1} 张补配实况短视频（≤12MB）
                            </span>
                          </>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={Boolean(activeSlide.isUploadingLive)}
                          onClick={() => liveVideoInputRef.current?.click()}
                          className="px-2.5 py-1 rounded-lg bg-[#FFFDF8] border border-[#F2C6D0] text-[#9E3E51] font-medium cursor-pointer disabled:opacity-50 hover:bg-[#FFF0F4]"
                        >
                          {activeSlide.liveVideoUrl ||
                          activeSlide.localLiveVideoUrl
                            ? '换实况'
                            : '+ 配实况'}
                        </button>
                        {(activeSlide.liveVideoUrl ||
                          activeSlide.localLiveVideoUrl) &&
                          !activeSlide.isUploadingLive && (
                            <button
                              type="button"
                              onClick={handleRemoveActiveLiveVideo}
                              aria-label="移除当前照片的实况视频"
                              className="w-6.5 h-6.5 rounded-lg bg-white border border-[#F2DCE2] text-[#9A8987] hover:text-[#BA1A1A] flex items-center justify-center cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between px-1 py-0.5 text-xs text-[#8C7B7A]">
                    <span className="text-[0.6875rem] text-[#A68890]">
                      垂直取景偏置: {photoPosition.y}%
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateActiveSlidePosition((prev) => ({ ...prev, y: 15 }))
                        }
                        className={`px-2 py-0.5 rounded-lg text-[0.6875rem] transition-colors cursor-pointer border ${
                          photoPosition.y <= 25
                            ? 'bg-[#FFEFF2] border-[#F2B6C5] text-[#9E3E51] font-semibold'
                            : 'bg-[#FFFDF8] border-[#F2E4DC] text-[#7A6968]'
                        }`}
                      >
                        居上
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateActiveSlidePosition((prev) => ({ ...prev, y: 50 }))
                        }
                        className={`px-2 py-0.5 rounded-lg text-[0.6875rem] transition-colors cursor-pointer border ${
                          photoPosition.y > 25 && photoPosition.y < 75
                            ? 'bg-[#FFEFF2] border-[#F2B6C5] text-[#9E3E51] font-semibold'
                            : 'bg-[#FFFDF8] border-[#F2E4DC] text-[#7A6968]'
                        }`}
                      >
                        居中
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateActiveSlidePosition((prev) => ({ ...prev, y: 85 }))
                        }
                        className={`px-2 py-0.5 rounded-lg text-[0.6875rem] transition-colors cursor-pointer border ${
                          photoPosition.y >= 75
                            ? 'bg-[#FFEFF2] border-[#F2B6C5] text-[#9E3E51] font-semibold'
                            : 'bg-[#FFFDF8] border-[#F2E4DC] text-[#7A6968]'
                        }`}
                      >
                        居下
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Decorative Frame Library Swatch Bar (18款手绘相框：左滑选择) */}
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between px-0.5 text-[0.6875rem]">
              <span className="font-medium text-[#8E4356]">
                相框装饰（{POLAROID_FRAME_CATALOG.length}款）
              </span>
              <span className="text-[#A89296]">左右滑动挑选</span>
            </div>
            <div
              data-testid="polaroid-frame-library"
              aria-label="拍立得装饰相框库"
              className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
            >
              {POLAROID_FRAME_CATALOG.map((item) => {
                const isSelected = frameStyle === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`frame-style-${item.id}`}
                    aria-label={`选择${item.name}装饰框`}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setFrameStyle(item.id);
                      playStampPressSound();
                    }}
                    className={`shrink-0 min-w-[60px] py-2 px-2 rounded-2xl flex flex-col items-center gap-1 cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-[#FFF5F7] border border-[#FF8A9E] text-[#9E3E51] font-semibold shadow-2xs scale-[1.02]'
                        : 'bg-[#FFFDF9] border border-[#F5E8E0] text-[#8C7B7A] hover:border-[#F2C6D0] hover:text-[#4A3E3D]'
                    }`}
                  >
                    <PolaroidFrameSwatchIcon frameStyle={item.id} />
                    <span className="text-[0.6875rem] whitespace-nowrap leading-none">
                      {item.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Magazine Filter Preset Bar (8款杂志感胶片滤镜) */}
          <div className="space-y-1.5 pt-0.5">
            <div className="flex items-center justify-between px-0.5 text-[0.6875rem]">
              <span className="font-medium text-[#8E4356]">
                杂志滤镜（{MEMORY_FILTER_CATALOG.length}款）
              </span>
              <span className="text-[#A89296]">{activeFilterMeta.name}</span>
            </div>
            <div
              data-testid="polaroid-filter-library"
              aria-label="拍立得杂志感滤镜库"
              className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
            >
              {MEMORY_FILTER_CATALOG.map((item) => {
                const isSelected = filterStyle === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`filter-style-${item.id}`}
                    aria-label={`选择${item.name}滤镜`}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setFilterStyle(item.id);
                      playStampPressSound();
                    }}
                    className={`shrink-0 min-w-[54px] py-1.5 px-2 rounded-2xl flex flex-col items-center gap-1 cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-[#FFF5F7] border border-[#FF8A9E] text-[#9E3E51] font-semibold shadow-2xs scale-[1.02]'
                        : 'bg-[#FFFDF9] border border-[#F5E8E0] text-[#8C7B7A] hover:border-[#F2C6D0] hover:text-[#4A3E3D]'
                    }`}
                  >
                    <PolaroidFilterSwatchThumb
                      filterStyle={item.id}
                      previewSrc={
                        photoMode === 'photo' && activeSlide
                          ? activeSlide.localPreviewUrl ||
                            resolveMediaUrl(activeSlide.photoDataUrl)
                          : undefined
                      }
                      sizeClass="w-8 h-8"
                    />
                    <span className="text-[0.6875rem] whitespace-nowrap leading-none">
                      {item.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Direct Writing on Polaroid Bottom Margin */}
          <div className="space-y-3 px-1 pt-1">
            <input
              type="text"
              aria-label="回忆标题"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
              placeholder="给这张照片起个名字..."
              className="w-full bg-transparent border-0 border-b border-dashed border-[#F5E8E0] pb-2.5 typo-headline-sm text-[#4A3E3D] placeholder:text-[#8C7B7A]/60 focus:outline-none focus:border-[#FF8A9E]"
            />

            <textarea
              rows={3}
              aria-label="手写心情寄语"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="在相纸留白处写下一句心情（选填）..."
              className="w-full bg-transparent border-0 typo-body-md text-[#554244] placeholder:text-[#8C7B7A]/60 resize-none focus:outline-none leading-relaxed"
            />

            <div className="pt-2 border-t border-dashed border-[#F5E8E0] space-y-1.5">
              <span className="text-[0.6875rem] font-medium text-[#8E4356] block">
                拍立得语音贴纸（选填 · 最长30秒）
              </span>
              <PolaroidVoiceStickerWidget
                voiceUrl={voiceSticker.voiceStickerUrl}
                durationSec={voiceSticker.voiceStickerDurationSec}
                authorName={voiceSticker.voiceStickerAuthor}
                myAuthorName={myAuthorName}
                editable
                onChangeVoiceSticker={setVoiceSticker}
              />
            </div>
          </div>
        </div>

        {error && (
          <p className="typo-body-sm text-[#BA1A1A] text-center">{error}</p>
        )}

        <button
          type="submit"
          disabled={photoMode === 'photo' && hasUploadingLive}
          className="btn-love-primary w-full py-3.5 min-h-[48px] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
        >
          {photoMode === 'photo' && hasUploadingLive ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>实况视频上传中，请稍候…</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>冲印并收入相册（方糖 +2）</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};
