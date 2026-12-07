import React, { useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { triggerHaptic } from '../../utils/creamySoundAndPhoto';

export const ConfirmDeleteModal: React.FC<{
  open: boolean;
  title?: string;
  itemName?: string;
  onCancel: () => void;
  onConfirm: () => void;
}> = ({
  open,
  title = '移出这条记录？',
  itemName,
  onCancel,
  onConfirm,
}) => {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="hidden-delete-confirm-backdrop"
          role="dialog"
          aria-modal="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onCancel}
          className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-[#4A3E3D]/38"
        >
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.93, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 6 }}
            transition={{ duration: 0.16 }}
            className="w-full max-w-[300px] rounded-3xl bg-[#FFFDF9] border border-[#F2DCE2] p-5 space-y-4 text-center shadow-[0_20px_44px_-12px_rgba(158,62,81,0.24)]"
          >
            <div className="space-y-1.5">
              <h4 className="typo-label-lg text-[#4A3E3D]">{title}</h4>
              {itemName && (
                <p className="text-xs text-[#8C7B7A] line-clamp-2 px-1">
                  「{itemName}」
                </p>
              )}
              <p className="text-[0.6875rem] text-[#B09A9E]">
                移出后双人手账将同步清理
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-0.5">
              <button
                type="button"
                onClick={onCancel}
                className="py-2.5 min-h-[38px] rounded-full bg-[#FFF6F8] border border-[#F2DCE2] text-xs font-medium text-[#7A5C61] cursor-pointer active:scale-96 transition-transform"
              >
                先留着
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(14);
                  onConfirm();
                }}
                className="py-2.5 min-h-[38px] rounded-full bg-[#D9536F] hover:bg-[#C4435E] text-white text-xs font-semibold cursor-pointer active:scale-96 transition-all"
              >
                确认移出
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/**
 * Provides unobtrusive touch/mouse long-press detection (420ms) without interfering with normal taps or scrolling.
 */
export function useLongPressTrigger<T>(onLongPress: (item: T) => void, delayMs = 420) {
  const timerRef = useRef<number | null>(null);
  const startPosRef = useRef<{ x: number; y: number } | null>(null);
  const triggeredRef = useRef(false);

  const clear = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const bindLongPress = (item: T) => ({
    onTouchStart: (e: React.TouchEvent) => {
      triggeredRef.current = false;
      const touch = e.touches[0];
      if (touch) {
        startPosRef.current = { x: touch.clientX, y: touch.clientY };
      }
      clear();
      timerRef.current = window.setTimeout(() => {
        triggeredRef.current = true;
        triggerHaptic(16);
        onLongPress(item);
      }, delayMs);
    },
    onTouchMove: (e: React.TouchEvent) => {
      if (!startPosRef.current || timerRef.current === null) return;
      const touch = e.touches[0];
      if (!touch) return;
      const dx = Math.abs(touch.clientX - startPosRef.current.x);
      const dy = Math.abs(touch.clientY - startPosRef.current.y);
      if (dx > 10 || dy > 10) {
        clear();
      }
    },
    onTouchEnd: clear,
    onTouchCancel: clear,
    onContextMenu: (e: React.MouseEvent) => {
      e.preventDefault();
      triggerHaptic(12);
      onLongPress(item);
    },
  });

  return { bindLongPress, wasLongPressed: () => triggeredRef.current };
}
