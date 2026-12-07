import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Camera, Check, RefreshCw, Sparkles, Upload, X } from 'lucide-react';
import { PartnerRole } from '../types/creamy';
import { PartnerAvatarSVG } from './CreamyIllustrations';
import {
  playCandyChimeSound,
  playStampPressSound,
  processAvatarPhotoFile,
  triggerHaptic,
} from '../utils/creamySoundAndPhoto';

interface AvatarPickerModalProps {
  isOpen: boolean;
  role: PartnerRole;
  partnerName: string;
  currentAvatar?: string;
  onClose: () => void;
  onSaveAvatar: (newAvatarUrl: string) => void;
}

// 萌系趣味手绘 SVG 预设（直接可用于头像）
const PRESET_AVATARS: Array<{ id: string; label: string; svgDataUri?: string }> = [
  { id: 'default', label: '默认手绘' },
  {
    id: 'bear',
    label: '暖杏小熊',
    svgDataUri:
      'data:image/svg+xml;utf8,<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><circle cx="40" cy="40" r="40" fill="%23FFECCC"/><circle cx="22" cy="22" r="10" fill="%23C48858"/><circle cx="58" cy="22" r="10" fill="%23C48858"/><circle cx="22" cy="22" r="5" fill="%23FFD8B3"/><circle cx="58" cy="22" r="5" fill="%23FFD8B3"/><circle cx="40" cy="44" r="24" fill="%23D89B67"/><ellipse cx="40" cy="50" rx="12" ry="9" fill="%23FFF5EA"/><ellipse cx="40" cy="46" rx="4" ry="2.8" fill="%234A3E3D"/><circle cx="30" cy="41" r="2.8" fill="%234A3E3D"/><circle cx="50" cy="41" r="2.8" fill="%234A3E3D"/><circle cx="29" cy="40" r="0.9" fill="%23FFF"/><circle cx="49" cy="40" r="0.9" fill="%23FFF"/><circle cx="24" cy="48" r="4" fill="%23FF8A9E" fill-opacity="0.45"/><circle cx="56" cy="48" r="4" fill="%23FF8A9E" fill-opacity="0.45"/></svg>',
  },
  {
    id: 'bunny',
    label: '草莓兔兔',
    svgDataUri:
      'data:image/svg+xml;utf8,<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><circle cx="40" cy="40" r="40" fill="%23FFF0F4"/><ellipse cx="28" cy="22" rx="6.5" ry="17" fill="%23FFFDF8"/><ellipse cx="52" cy="22" rx="6.5" ry="17" fill="%23FFFDF8"/><ellipse cx="28" cy="22" rx="3.5" ry="11" fill="%23FFD6E2"/><ellipse cx="52" cy="22" rx="3.5" ry="11" fill="%23FFD6E2"/><circle cx="40" cy="48" r="22" fill="%23FFFDF8"/><circle cx="31" cy="46" r="2.6" fill="%234A3E3D"/><circle cx="49" cy="46" r="2.6" fill="%234A3E3D"/><ellipse cx="40" cy="51" rx="2.4" ry="1.8" fill="%23FF8A9E"/><circle cx="24" cy="52" r="4.2" fill="%23FF8A9E" fill-opacity="0.5"/><circle cx="56" cy="52" r="4.2" fill="%23FF8A9E" fill-opacity="0.5"/></svg>',
  },
  {
    id: 'puppy',
    label: '奶油柴犬',
    svgDataUri:
      'data:image/svg+xml;utf8,<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><circle cx="40" cy="40" r="40" fill="%23FFF7EB"/><path d="M18 20L32 30L20 40Z" fill="%23D9914E"/><path d="M62 20L60 40L48 30Z" fill="%23D9914E"/><circle cx="40" cy="46" r="23" fill="%23E8A766"/><ellipse cx="40" cy="53" rx="14" ry="11" fill="%23FFFDF8"/><circle cx="40" cy="48" r="3.2" fill="%234A3E3D"/><circle cx="29" cy="43" r="2.8" fill="%234A3E3D"/><circle cx="51" cy="43" r="2.8" fill="%234A3E3D"/><circle cx="28" cy="42" r="0.9" fill="%23FFF"/><circle cx="50" cy="42" r="0.9" fill="%23FFF"/><circle cx="23" cy="51" r="3.8" fill="%23FF8A9E" fill-opacity="0.45"/><circle cx="57" cy="51" r="3.8" fill="%23FF8A9E" fill-opacity="0.45"/></svg>',
  },
  {
    id: 'cat',
    label: '元气咪咪',
    svgDataUri:
      'data:image/svg+xml;utf8,<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><circle cx="40" cy="40" r="40" fill="%23F3F5FA"/><polygon points="20,16 34,32 18,36" fill="%237D8CA3"/><polygon points="60,16 62,36 46,32" fill="%237D8CA3"/><circle cx="40" cy="46" r="23" fill="%2396A6BE"/><circle cx="40" cy="48" r="18" fill="%23FFFDF8"/><ellipse cx="31" cy="44" rx="2.8" ry="3.2" fill="%234A3E3D"/><ellipse cx="49" cy="44" rx="2.8" ry="3.2" fill="%234A3E3D"/><path d="M40 50L37 48H43Z" fill="%23FF8A9E"/><circle cx="24" cy="50" r="3.5" fill="%23FF8A9E" fill-opacity="0.5"/><circle cx="56" cy="50" r="3.5" fill="%23FF8A9E" fill-opacity="0.5"/></svg>',
  },
  {
    id: 'duck',
    label: '奶黄小鸭',
    svgDataUri:
      'data:image/svg+xml;utf8,<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><circle cx="40" cy="40" r="40" fill="%23FFF9D9"/><circle cx="40" cy="44" r="23" fill="%23FDD85D"/><ellipse cx="40" cy="48" rx="8" ry="4.5" fill="%23FF9F40"/><circle cx="31" cy="40" r="2.8" fill="%234A3E3D"/><circle cx="49" cy="40" r="2.8" fill="%234A3E3D"/><circle cx="30" cy="39" r="0.9" fill="%23FFF"/><circle cx="48" cy="39" r="0.9" fill="%23FFF"/><circle cx="23" cy="46" r="3.5" fill="%23FF8A9E" fill-opacity="0.45"/><circle cx="57" cy="46" r="3.5" fill="%23FF8A9E" fill-opacity="0.45"/></svg>',
  },
];

export const AvatarPickerModal: React.FC<AvatarPickerModalProps> = ({
  isOpen,
  role,
  partnerName,
  currentAvatar,
  onClose,
  onSaveAvatar,
}) => {
  const [selectedAvatar, setSelectedAvatar] = useState<string>(
    currentAvatar || ''
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedAvatar(currentAvatar || '');
    }
  }, [isOpen, currentAvatar]);

  const handleSelectPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsProcessing(true);
      const dataUrl = await processAvatarPhotoFile(file, 360, 0.86);
      setSelectedAvatar(dataUrl);
      playCandyChimeSound();
      triggerHaptic(12);
    } catch (err: any) {
      alert(err?.message || '读取相片失败，请换一张试试');
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleConfirm = () => {
    playStampPressSound();
    triggerHaptic(14);
    onSaveAvatar(selectedAvatar);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="avatar-picker-backdrop"
          role="dialog"
          aria-modal="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.17, ease: 'easeOut' }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#4A3E3D]/44 flex items-center justify-center p-4"
        >
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.93, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-sm rounded-[2rem] bg-[#FFFDF8] border border-[#F5E8E0] p-6 shadow-2xl space-y-5"
          >
          {/* Top Bar */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF8A9E]" />
              <h3 className="typo-headline-sm text-[#4A3E3D]">
                更换 {partnerName} 的头像
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭"
              className="w-8 h-8 rounded-full bg-[#FFF5F7] text-[#8C7B7A] hover:text-[#4A3E3D] flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Current Avatar Big Preview */}
          <div className="flex flex-col items-center justify-center py-2 space-y-2">
            <div className="relative">
              <div className="w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-[#FF8A9E] via-[#FFECCC] to-[#89B9F3] shadow-md flex items-center justify-center">
                <div className="w-full h-full rounded-full overflow-hidden bg-white flex items-center justify-center border-2 border-white">
                  <PartnerAvatarSVG
                    role={role}
                    size={88}
                    avatarUrl={selectedAvatar}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="选择本地照片"
                aria-label="从相册选择照片"
                className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-gradient-to-r from-[#FF8A9E] to-[#FF6584] text-white flex items-center justify-center shadow-md active:scale-90 transition-transform cursor-pointer"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>
            <span className="text-xs text-[#8C7B7A]">
              点击相机图标直接上传相册照片
            </span>
          </div>

          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleSelectPhoto}
          />

          {/* Upload Button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessing}
            className="w-full py-2.5 rounded-2xl bg-[#FFF5F7] hover:bg-[#FFEBF0] border border-[#FAD2DC] text-[#9E3E51] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-all shadow-2xs"
          >
            {isProcessing ? (
              <RefreshCw className="w-4 h-4 animate-spin text-[#FF6584]" />
            ) : (
              <Upload className="w-4 h-4 text-[#FF6584]" />
            )}
            <span>{isProcessing ? '正在处理照片...' : '从手机相册选择照片 ♡'}</span>
          </button>

          {/* Preset Cute Cartoon Avatars */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[#8C7B7A]">
              <span>或挑选情侣手绘预设</span>
              {selectedAvatar && (
                <button
                  type="button"
                  onClick={() => setSelectedAvatar('')}
                  className="text-[#9E3E51] hover:underline cursor-pointer"
                >
                  恢复默认
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              {PRESET_AVATARS.map((p) => {
                const isSelected =
                  p.id === 'default'
                    ? !selectedAvatar
                    : selectedAvatar === p.svgDataUri;

                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic(6);
                      setSelectedAvatar(p.svgDataUri || '');
                    }}
                    className={`rounded-2xl p-2 flex flex-col items-center gap-1.5 border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#FFF0F4] border-[#FF8A9E] shadow-2xs ring-2 ring-[#FF8A9E]/30'
                        : 'bg-[#FFFDF9] border-[#F5E8E0] hover:bg-[#FFF5F7]'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 flex items-center justify-center bg-white border border-[#F5E8E0]">
                      {p.id === 'default' ? (
                        <PartnerAvatarSVG role={role} size={40} />
                      ) : (
                        <img
                          src={p.svgDataUri}
                          alt={p.label}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <span className="text-[0.6875rem] text-[#4A3E3D] font-medium truncate w-full text-center">
                      {p.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Confirm Button */}
          <div className="pt-2 flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-full bg-[#F5EAE4] hover:bg-[#EFE2DB] text-[#8C7B7A] text-xs font-semibold cursor-pointer active:scale-95 transition-all"
            >
              取消
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="flex-2 py-2.5 rounded-full btn-love-primary text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>保存新头像 ♡</span>
            </button>
          </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
