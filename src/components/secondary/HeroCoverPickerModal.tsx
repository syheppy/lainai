import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ImagePlus, RotateCcw, Sparkles, Star, X } from 'lucide-react';
import { CoupleSpaceConfig, MemoryItem } from '../../types/creamy';
import { resolveMediaUrl, resolveThumbnailUrl, uploadPhotoApi } from '../../utils/cloudSync';
import { resolveMemoryPhotos } from '../../utils/creamyLogic';
import {
  compressImageFile,
  playStampPressSound,
  triggerHaptic,
} from '../../utils/creamySoundAndPhoto';

export interface HeroCoverPatch {
  heroCoverMode: 'default' | 'custom' | 'memory';
  heroCoverUrl?: string;
  heroCoverMemoryId?: string;
  heroCoverSlideIndex?: number;
  heroCoverPosition?: { x: number; y: number; scale?: number };
}

interface HeroCoverPickerModalProps {
  isOpen: boolean;
  config: CoupleSpaceConfig;
  memories: MemoryItem[];
  onClose: () => void;
  onSaveCover: (patch: HeroCoverPatch) => void;
}

export const HeroCoverPickerModal: React.FC<HeroCoverPickerModalProps> = ({
  isOpen,
  config,
  memories,
  onClose,
  onSaveCover,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewBoxRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startX: number;
    startY: number;
  } | null>(null);

  const [draftMode, setDraftMode] = useState<'default' | 'custom' | 'memory'>(
    config.heroCoverMode || 'default'
  );
  const [draftCustomUrl, setDraftCustomUrl] = useState<string>(
    config.heroCoverUrl || ''
  );
  const [draftMemoryId, setDraftMemoryId] = useState<string>(
    config.heroCoverMemoryId || ''
  );
  const [draftSlideIndex, setDraftSlideIndex] = useState<number>(
    config.heroCoverSlideIndex ?? 0
  );
  const [draftPosX, setDraftPosX] = useState<number>(
    config.heroCoverPosition?.x ?? 50
  );
  const [draftPosY, setDraftPosY] = useState<number>(
    config.heroCoverPosition?.y ?? 50
  );
  const [draftScale, setDraftScale] = useState<number>(
    config.heroCoverPosition?.scale ?? 1
  );
  const [isDraggingPreview, setIsDraggingPreview] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setDraftMode(config.heroCoverMode || 'default');
    setDraftCustomUrl(config.heroCoverUrl || '');
    setDraftMemoryId(config.heroCoverMemoryId || '');
    setDraftSlideIndex(config.heroCoverSlideIndex ?? 0);
    setDraftPosX(config.heroCoverPosition?.x ?? 50);
    setDraftPosY(config.heroCoverPosition?.y ?? 50);
    setDraftScale(config.heroCoverPosition?.scale ?? 1);
    setIsDraggingPreview(false);
    setErrorMsg('');
  }, [
    isOpen,
    config.heroCoverMode,
    config.heroCoverUrl,
    config.heroCoverMemoryId,
    config.heroCoverSlideIndex,
    config.heroCoverPosition,
  ]);

  // All Polaroid memories that contain real photos (starred/pinned placed first, never auto-selected)
  const photoMemories = useMemo(() => {
    const withPhotos = memories.filter(
      (mem) => resolveMemoryPhotos(mem).length > 0
    );
    return [...withPhotos].sort((a, b) => {
      const pinDiff = (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0);
      if (pinDiff !== 0) return pinDiff;
      return 0;
    });
  }, [memories]);

  const selectedMemory = useMemo(
    () => photoMemories.find((m) => m.id === draftMemoryId) || null,
    [photoMemories, draftMemoryId]
  );

  const selectedMemoryFrames = useMemo(
    () => (selectedMemory ? resolveMemoryPhotos(selectedMemory) : []),
    [selectedMemory]
  );

  const previewRawUrl = useMemo(() => {
    if (draftMode === 'custom' && draftCustomUrl) {
      return draftCustomUrl;
    }
    if (draftMode === 'memory' && selectedMemoryFrames.length > 0) {
      const idx = Math.max(
        0,
        Math.min(selectedMemoryFrames.length - 1, draftSlideIndex)
      );
      return selectedMemoryFrames[idx]?.photoDataUrl || '';
    }
    return '';
  }, [draftMode, draftCustomUrl, selectedMemoryFrames, draftSlideIndex]);

  const handleUploadCustomPhoto = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMsg('');
    setIsUploading(true);
    try {
      const compressed = await compressImageFile(file, {
        maxWidth: 1200,
        maxHeight: 900,
        quality: 0.85,
      });
      setDraftMode('custom');
      setDraftCustomUrl(compressed);
      setDraftPosX(50);
      setDraftPosY(50);
      setDraftScale(1);
      playStampPressSound();
      triggerHaptic(10);

      const remoteUrl = await uploadPhotoApi(compressed);
      if (remoteUrl) {
        setDraftCustomUrl(remoteUrl);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : '读取图片失败，请换一张重试'
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handlePreviewPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!previewRawUrl) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startX: draftPosX,
      startY: draftPosY,
    };
    setIsDraggingPreview(true);
  };

  const handlePreviewPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = dragStateRef.current;
    if (!start || start.pointerId !== e.pointerId) return;
    const rect = previewBoxRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;

    const dx = e.clientX - start.startClientX;
    const dy = e.clientY - start.startClientY;
    const sensitivity = 140 / Math.max(1, draftScale * 0.85);

    const nextX = Math.max(
      0,
      Math.min(100, start.startX - (dx / rect.width) * sensitivity)
    );
    const nextY = Math.max(
      0,
      Math.min(100, start.startY - (dy / rect.height) * sensitivity)
    );
    setDraftPosX(Math.round(nextX * 10) / 10);
    setDraftPosY(Math.round(nextY * 10) / 10);
  };

  const handlePreviewPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = dragStateRef.current;
    if (!start || start.pointerId !== e.pointerId) return;
    dragStateRef.current = null;
    setIsDraggingPreview(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleResetFraming = () => {
    triggerHaptic(6);
    setDraftPosX(50);
    setDraftPosY(50);
    setDraftScale(1);
  };

  const handleConfirmSave = () => {
    if (draftMode === 'custom' && !draftCustomUrl) {
      setErrorMsg('请先上传一张封面照片，或切回默认奶油渐层');
      return;
    }
    if (draftMode === 'memory' && !selectedMemory) {
      setErrorMsg('请先手动选择一张拍立得作为封面');
      return;
    }
    playStampPressSound();
    triggerHaptic(12);
    onSaveCover({
      heroCoverMode: draftMode,
      ...(draftMode === 'custom' ? { heroCoverUrl: draftCustomUrl } : {}),
      ...(draftMode === 'memory' && selectedMemory
        ? {
            heroCoverMemoryId: selectedMemory.id,
            heroCoverSlideIndex: Math.max(
              0,
              Math.min(selectedMemoryFrames.length - 1, draftSlideIndex)
            ),
          }
        : {}),
      ...(draftMode !== 'default'
        ? {
            heroCoverPosition: {
              x: Math.round(draftPosX),
              y: Math.round(draftPosY),
              scale: Math.round(draftScale * 100) / 100,
            },
          }
        : {}),
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="hero-cover-picker-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="自定义主卡片封面"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#4A3E3D]/44"
        >
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.18 }}
            className="w-full max-w-[390px] max-h-[86vh] rounded-3xl bg-[#FFFDF9] border border-[#F2DCE2] shadow-[0_24px_48px_-14px_rgba(158,62,81,0.28)] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 pt-4 pb-3 border-b border-[#F5E7EB] flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-full bg-[#FFF2F5] border border-[#F5DCE4] flex items-center justify-center">
                  <ImagePlus className="w-3.5 h-3.5 text-[#D84C74]" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[#4A3E3D]">
                    主卡片背景封面
                  </h3>
                  <p className="text-[0.6875rem] text-[#9A8588]">
                    上传合照或手动绑定拍立得（默认保持奶油渐层）
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="关闭封面设置"
                className="w-8 h-8 rounded-full bg-[#FFF5F7] text-[#8C7B7A] hover:text-[#9E3E51] flex items-center justify-center cursor-pointer active:scale-92 transition-transform"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-4 space-y-4 overflow-y-auto no-scrollbar">
              {/* Live 4:3 Interactive Draggable Poster Preview */}
              <div
                ref={previewBoxRef}
                onPointerDown={handlePreviewPointerDown}
                onPointerMove={handlePreviewPointerMove}
                onPointerUp={handlePreviewPointerUp}
                onPointerCancel={handlePreviewPointerUp}
                className={`relative rounded-2xl p-3.5 border border-[#F2DCE2] overflow-hidden flex flex-col justify-between ${
                  previewRawUrl
                    ? `w-full aspect-[4/3] touch-none select-none ${
                        isDraggingPreview ? 'cursor-grabbing' : 'cursor-grab'
                      }`
                    : ''
                }`}
                style={{
                  background:
                    'linear-gradient(155deg, #FFF5F7 0%, #FFECCC 65%, #FFFDF8 100%)',
                }}
              >
                {previewRawUrl && (
                  <>
                    <img
                      src={resolveMediaUrl(previewRawUrl)}
                      alt="主卡片封面预览"
                      referrerPolicy="no-referrer"
                      draggable={false}
                      style={{
                        objectPosition: `${draftPosX}% ${draftPosY}%`,
                        transformOrigin: `${draftPosX}% ${draftPosY}%`,
                        transform: `scale(${draftScale})`,
                      }}
                      className="pointer-events-none absolute inset-0 w-full h-full object-cover select-none"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(to top, rgba(255,253,249,0.96) 0%, rgba(255,248,250,0.86) 33%, rgba(255,248,250,0.26) 50%, rgba(255,248,250,0) 64%)',
                      }}
                    />
                  </>
                )}

                <div className="pointer-events-none relative z-10 flex items-center justify-between gap-2">
                  <span
                    className={`text-[0.6875rem] font-semibold text-[#8E4356] ${
                      previewRawUrl
                        ? 'px-2 py-0.5 rounded-full bg-[#FFFDF8]/92 border border-white/75 shadow-2xs'
                        : ''
                    }`}
                  >
                    ♡ {config.anniversaryTitle || '相恋纪念'}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#FFFDF8]/92 border border-white/75 text-[0.625rem] text-[#9E3E51]">
                    {draftMode === 'default'
                      ? '奶油渐层'
                      : draftMode === 'custom'
                      ? '海报背景'
                      : selectedMemory?.title || '已绑拍立得'}
                  </span>
                </div>

                {previewRawUrl && !isDraggingPreview && (
                  <div className="pointer-events-none relative z-10 flex justify-center">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#4A3E3D]/62 text-white/95 text-[0.625rem] font-medium tracking-wide">
                      ✋ 按住画面可上下左右拖动构图
                    </span>
                  </div>
                )}

                <div className="pointer-events-none relative z-10 pt-4 space-y-0.5">
                  <p className="text-lg font-bold text-[#4A3E3D] tracking-tight">
                    主卡片实时预览
                  </p>
                  <p className="text-[0.6875rem] text-[#7A6668]">
                    {previewRawUrl
                      ? '上方 2/3 高清透出原图，仅底部 1/3 温柔托底承载文字'
                      : '温和奶油渐层背景，清爽耐看'}
                  </p>
                </div>
              </div>

              {/* Quick Actions: Reset Default + Upload Photo */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(8);
                    setDraftMode('default');
                    setErrorMsg('');
                  }}
                  className={`py-2.5 px-3 rounded-2xl border text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                    draftMode === 'default'
                      ? 'bg-[#FFF0F4] border-[#FF8A9E] text-[#9E3E51] shadow-2xs'
                      : 'bg-[#FFFDF8] border-[#F2DCE2] text-[#7A6968]'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>默认奶油渐层</span>
                </button>

                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className={`py-2.5 px-3 rounded-2xl border text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                    draftMode === 'custom'
                      ? 'bg-[#FFF0F4] border-[#FF8A9E] text-[#9E3E51] shadow-2xs'
                      : 'bg-[#FFFDF8] border-[#F2DCE2] text-[#7A6968] hover:border-[#FFADC5]'
                  }`}
                >
                  <ImagePlus className="w-3.5 h-3.5 text-[#FF6584]" />
                  <span>{isUploading ? '处理中...' : '上传专属照片'}</span>
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleUploadCustomPhoto}
              />

              {/* Zoom + Framing Coordinates Controls */}
              {previewRawUrl && (
                <div className="px-3.5 py-2.5 rounded-2xl bg-[#FFF8FA] border border-[#F5E0E6] space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[0.6875rem] text-[#8E4356]">
                    <span className="font-medium">
                      画面缩放放大 ·{' '}
                      <span className="tabular-nums text-[#C64366] font-semibold">
                        {draftScale.toFixed(2)}x
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={handleResetFraming}
                      className="px-2 py-0.5 rounded-full bg-[#FFFDF8] border border-[#F2DCE2] text-[0.625rem] text-[#8E4356] hover:border-[#FF8A9E] cursor-pointer active:scale-95 transition-transform"
                    >
                      重置居中
                    </button>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={2.2}
                    step={0.05}
                    value={draftScale}
                    aria-label="调整封面缩放比例"
                    onChange={(e) => setDraftScale(Number(e.target.value))}
                    className="w-full accent-[#FF6584] cursor-pointer"
                  />
                  <div className="flex items-center justify-between text-[0.625rem] text-[#A8828B] tabular-nums">
                    <span>可直接在预览图拖动调整男女主角构图位置</span>
                    <span>
                      X {Math.round(draftPosX)}% · Y {Math.round(draftPosY)}%
                    </span>
                  </div>
                </div>
              )}

              {/* Manual Polaroid Memory Selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#6F4E55] flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#FF8A9E]" />
                    <span>绑定拍立得相纸作为封面（手动选择）</span>
                  </span>
                  <span className="text-[0.6875rem] text-[#B09896]">
                    共 {photoMemories.length} 组照片
                  </span>
                </div>

                {photoMemories.length === 0 ? (
                  <div className="rounded-2xl p-4 bg-[#FFF8FA] border border-dashed border-[#F2DCE2] text-center text-xs text-[#9E8489]">
                    相册里还没有带真实照片的拍立得哦，先去冲印一张或直接上方上传合照吧 ♡
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2">
                    {photoMemories.map((mem) => {
                      const frames = resolveMemoryPhotos(mem);
                      const isPicked =
                        draftMode === 'memory' && draftMemoryId === mem.id;
                      const thumbUrl = resolveThumbnailUrl(
                        frames[0]?.photoDataUrl || ''
                      );
                      return (
                        <button
                          key={mem.id}
                          type="button"
                          onClick={() => {
                            triggerHaptic(8);
                            setDraftMode('memory');
                            setDraftMemoryId(mem.id);
                            setDraftSlideIndex(0);
                            setDraftPosX(frames[0]?.photoPosition?.x ?? 50);
                            setDraftPosY(frames[0]?.photoPosition?.y ?? 50);
                            setDraftScale(1);
                            setErrorMsg('');
                          }}
                          className={`relative rounded-xl overflow-hidden border text-left transition-all cursor-pointer group ${
                            isPicked
                              ? 'border-[#FF6584] ring-2 ring-[#FF8A9E]/40 shadow-xs'
                              : 'border-[#F2DCE2] hover:border-[#FFADC5]'
                          }`}
                        >
                          <div className="aspect-[4/3] w-full bg-[#FFF5F7] overflow-hidden">
                            <img
                              src={thumbUrl}
                              alt={mem.title}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          {mem.isPinned && (
                            <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded-full bg-[#FFFDF8]/92 border border-[#F3DCE2] text-[0.5625rem] font-semibold text-[#B97B2A] inline-flex items-center gap-0.5 shadow-2xs">
                              <Star className="w-2.5 h-2.5 fill-[#F6B74C] text-[#E69A28]" />
                              星标
                            </span>
                          )}
                          {isPicked && (
                            <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#FF6584] text-white flex items-center justify-center shadow-xs">
                              <Check className="w-3 h-3" />
                            </span>
                          )}
                          <div className="px-1.5 py-1 bg-[#FFFDF9]">
                            <p className="text-[0.625rem] font-medium text-[#4A3E3D] truncate">
                              {mem.title}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Multi-photo slide sub-picker when chosen Polaroid has > 1 photo */}
                {draftMode === 'memory' && selectedMemoryFrames.length > 1 && (
                  <div className="pt-1 space-y-1.5">
                    <p className="text-[0.6875rem] text-[#8E4356]">
                      这组拍立得共有 {selectedMemoryFrames.length} 张，点选具体想做封面的那张：
                    </p>
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                      {selectedMemoryFrames.map((frame, idx) => {
                        const isSlideActive = idx === draftSlideIndex;
                        return (
                          <button
                            key={`${selectedMemory?.id}-frame-${idx}`}
                            type="button"
                            onClick={() => {
                              triggerHaptic(6);
                              setDraftSlideIndex(idx);
                              setDraftPosX(frame.photoPosition?.x ?? 50);
                              setDraftPosY(frame.photoPosition?.y ?? 50);
                              setDraftScale(1);
                            }}
                            className={`relative w-12 h-12 rounded-lg overflow-hidden border shrink-0 cursor-pointer transition-all ${
                              isSlideActive
                                ? 'border-[#FF6584] ring-2 ring-[#FF8A9E]/35 scale-[1.03]'
                                : 'border-[#F2DCE2] opacity-75 hover:opacity-100'
                            }`}
                          >
                            <img
                              src={resolveThumbnailUrl(frame.photoDataUrl)}
                              alt={`第 ${idx + 1} 张`}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute bottom-0.5 right-0.5 px-1 rounded bg-[#3D3030]/65 text-white text-[0.5625rem] tabular-nums">
                              {idx + 1}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {errorMsg && (
                <p className="text-xs text-[#D9536F] text-center">{errorMsg}</p>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-3.5 border-t border-[#F5E7EB] bg-[#FFFDF8] grid grid-cols-2 gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="py-2.5 rounded-full bg-[#FFF5F7] border border-[#F2DCE2] text-xs font-medium text-[#7A5C61] cursor-pointer active:scale-96 transition-transform"
              >
                取消
              </button>
              <button
                type="button"
                disabled={isUploading}
                onClick={handleConfirmSave}
                className="py-2.5 rounded-full bg-gradient-to-r from-[#FF8A9E] to-[#FF6B8B] text-white text-xs font-semibold shadow-sm cursor-pointer active:scale-96 transition-transform disabled:opacity-60"
              >
                确认应用
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
