import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Sparkles, X } from 'lucide-react';
import { MoodToneTheme } from '../types/creamy';
import {
  CUSTOM_MOOD_EMOJIS,
  MOOD_TONE_PALETTES,
} from '../utils/creamyLogic';

interface CustomMoodModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (draft: {
    emoji: string;
    label: string;
    note: string;
    tone: MoodToneTheme;
  }) => void;
}

const TONE_KEYS: MoodToneTheme[] = ['pink', 'amber', 'mint', 'lavender'];

export const CustomMoodModal: React.FC<CustomMoodModalProps> = ({
  isOpen,
  onClose,
  onSave,
}) => {
  const [emoji, setEmoji] = useState('🫂');
  const [label, setLabel] = useState('');
  const [note, setNote] = useState('');
  const [tone, setTone] = useState<MoodToneTheme>('pink');

  useEffect(() => {
    if (isOpen) {
      setEmoji('🫂');
      setLabel('');
      setNote('');
      setTone('pink');
    }
  }, [isOpen]);

  const palette = MOOD_TONE_PALETTES[tone];
  const trimmedLabel = label.trim().slice(0, 6);
  const trimmedNote = note.trim().slice(0, 20);
  const canSave = trimmedLabel.length > 0 && emoji.trim().length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave) return;
    onSave({
      emoji: emoji.trim().slice(0, 4),
      label: trimmedLabel,
      note: trimmedNote,
      tone,
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="custom-mood-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.17, ease: 'easeOut' }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#3D2B2A]/44 p-0 sm:p-4"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="创建自定义今日心情"
        >
          <motion.div
            initial={{ opacity: 0.7, y: 42, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 36, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[430px] rounded-t-3xl sm:rounded-3xl bg-[#FFFDF9] border border-[#F3DCE2] p-5 space-y-4 shadow-xl max-h-[88vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
        {/* Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#FF6584]" />
            <h3 className="text-base font-bold text-[#4A3E3D]">
              自定义今日心情
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭弹窗"
            className="w-8 h-8 rounded-full bg-[#FDF2F5] text-[#8E4356] flex items-center justify-center cursor-pointer active:scale-95"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Live Sticker Preview */}
          <div className="rounded-2xl p-3 bg-gradient-to-br from-[#FFF9FB] to-[#FFF5F7] border border-[#F3DCE2] flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <span className="text-[0.6875rem] text-[#B07A88]">效果预览</span>
              <p className="text-sm font-semibold text-[#8E4356] truncate mt-0.5">
                {emoji || '✨'} {trimmedLabel || '我的专属心情'}
              </p>
              <p className="text-[0.6875rem] text-[#9E7883] truncate mt-0.5">
                {trimmedNote || '可以顺手写一句此刻的小状态~'}
              </p>
            </div>
            <div
              className={`shrink-0 px-3 py-2 rounded-xl border flex flex-col items-center gap-1 ${palette.selectedBg} ${palette.selectedBorder}`}
            >
              <span className="text-lg leading-none">{emoji || '✨'}</span>
              <span className="text-[0.6875rem] font-semibold text-[#5E3A43] whitespace-nowrap">
                {trimmedLabel || '心情'}
              </span>
            </div>
          </div>

          {/* 1. Mood Label + Custom Emoji */}
          <div className="grid grid-cols-[72px_1fr] gap-2.5">
            <div>
              <label className="block text-[0.6875rem] font-medium text-[#8E4356] mb-1">
                贴纸图标
              </label>
              <input
                type="text"
                value={emoji}
                onChange={(e) => setEmoji(e.target.value)}
                maxLength={4}
                aria-label="输入自定义图标"
                className="w-full h-10 rounded-xl bg-[#FFF9FA] border border-[#F0D6DE] text-center text-lg focus:outline-none focus:border-[#E5738A]"
              />
            </div>
            <div>
              <label className="block text-[0.6875rem] font-medium text-[#8E4356] mb-1">
                心情名称 <span className="text-[#B07A88]">(1~6字)</span>
              </label>
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                maxLength={6}
                placeholder="例如：吃火锅、想你啦"
                required
                className="w-full h-10 rounded-xl bg-[#FFF9FA] border border-[#F0D6DE] px-3 text-sm text-[#4A3E3D] placeholder:text-[#C4A6AE] focus:outline-none focus:border-[#E5738A]"
              />
            </div>
          </div>

          {/* 2. Quick Emoji Palette */}
          <div>
            <span className="block text-[0.6875rem] font-medium text-[#8E4356] mb-1.5">
              常用贴纸图标（也可在左上方输入法自选）
            </span>
            <div className="grid grid-cols-9 gap-1.5 p-2 rounded-2xl bg-[#FFF9FA] border border-[#F3DCE2]">
              {CUSTOM_MOOD_EMOJIS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setEmoji(item)}
                  className={`h-8 rounded-lg flex items-center justify-center text-base cursor-pointer transition-transform active:scale-90 ${
                    emoji === item
                      ? 'bg-[#FDF0F4] ring-1 ring-[#E5738A] scale-105'
                      : 'hover:bg-[#FFF2F5]'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Optional Mood Note */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[0.6875rem] font-medium text-[#8E4356]">
                一句小碎碎念 <span className="text-[#B07A88]">(选填)</span>
              </label>
              <span className="text-[0.625rem] text-[#B07A88] tabular-nums">
                {note.length}/20
              </span>
            </div>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={20}
              placeholder="比如：加了超多毛肚！/ 忙完马上见"
              className="w-full h-10 rounded-xl bg-[#FFF9FA] border border-[#F0D6DE] px-3 text-xs text-[#4A3E3D] placeholder:text-[#C4A6AE] focus:outline-none focus:border-[#E5738A]"
            />
          </div>

          {/* 4. Tone Theme Swatches */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[0.6875rem] font-medium text-[#8E4356]">
              贴纸底色
            </span>
            <div className="flex items-center gap-2">
              {TONE_KEYS.map((key) => {
                const p = MOOD_TONE_PALETTES[key];
                const active = tone === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTone(key)}
                    aria-label={p.label}
                    className={`px-2.5 py-1 rounded-full text-[0.6875rem] flex items-center gap-1.5 border cursor-pointer transition-all ${
                      active
                        ? `${p.selectedBg} ${p.selectedBorder} text-[#4A3E3D] font-semibold`
                        : 'bg-[#FFFDF9] border-[#EFE2E5] text-[#8C7B7A]'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: p.swatch }}
                    />
                    <span>{p.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit Actions */}
          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-11 rounded-2xl border border-[#F0D6DE] bg-[#FFFDF9] text-sm font-medium text-[#8E4356] cursor-pointer active:scale-98"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={!canSave}
              className="flex-[2] h-11 rounded-2xl btn-love-primary text-sm font-semibold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed active:scale-98"
            >
              保存并贴上心情 ♡
            </button>
          </div>
        </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
