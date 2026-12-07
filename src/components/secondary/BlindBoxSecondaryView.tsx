import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus, Sparkles, X } from 'lucide-react';
import {
  BlindBoxCategory,
  BlindBoxColorTheme,
  BlindBoxItem,
} from '../../types/creamy';
import { drawBlindBoxCapsule } from '../../utils/creamyLogic';
import { ConfirmDeleteModal, useLongPressTrigger } from './ConfirmDeleteModal';
import { SecondaryHeaderBar } from './SecondaryHeaderBar';

const BLIND_BOX_COLOR_THEMES: Record<
  BlindBoxColorTheme,
  {
    label: BlindBoxColorTheme;
    category: BlindBoxCategory;
    dot: string;
    swatchBg: string;
    swatchBorder: string;
    cardBg: string;
    cardBorder: string;
    text: string;
  }
> = {
  樱花粉: {
    label: '樱花粉',
    category: '甜蜜约会',
    dot: '#FF8AA3',
    swatchBg: '#FFF0F5',
    swatchBorder: '#F4C2D1',
    cardBg: '#FDF0F4',
    cardBorder: '#F5D8E2',
    text: '#9E3E51',
  },
  奶油黄: {
    label: '奶油黄',
    category: '撒娇惩罚',
    dot: '#F2C478',
    swatchBg: '#FFF9EB',
    swatchBorder: '#F2DFB6',
    cardBg: '#FFF9EE',
    cardBorder: '#F3E4C6',
    text: '#8F6230',
  },
  奶霜白: {
    label: '奶霜白',
    category: '日常决定',
    dot: '#E2BDC8',
    swatchBg: '#FFFDFB',
    swatchBorder: '#EAD8DE',
    cardBg: '#FFFBF9',
    cardBorder: '#EFE0E5',
    text: '#7A5C64',
  },
};

const CATEGORY_TO_DEFAULT_COLOR: Record<BlindBoxCategory, BlindBoxColorTheme> = {
  甜蜜约会: '樱花粉',
  撒娇惩罚: '奶油黄',
  日常决定: '奶霜白',
};

const SAKURA_CAPSULE_BALLS = [
  { cx: 46, cy: 56, fill: '#FFD6E2', stroke: '#F5B2C6' },
  { cx: 62, cy: 59, fill: '#FFF2CC', stroke: '#EDD28E' },
  { cx: 74, cy: 54, fill: '#FFFDFB', stroke: '#E8D2DA' },
  { cx: 52, cy: 43, fill: '#FFE4EC', stroke: '#F2B8CA' },
  { cx: 68, cy: 42, fill: '#FFF6DE', stroke: '#EED69F' },
];

export const BlindBoxSecondaryView: React.FC<{
  blindBoxes: BlindBoxItem[];
  onBack: () => void;
  onDrawCapsule: (drawn: BlindBoxItem) => void;
  onAddBlindBox: (newBox: Omit<BlindBoxItem, 'id'>) => void;
  onDeleteBlindBox?: (id: string) => void;
}> = ({
  blindBoxes,
  onBack,
  onDrawCapsule,
  onAddBlindBox,
  onDeleteBlindBox,
}) => {
  const [drawnCapsule, setDrawnCapsule] = useState<BlindBoxItem | null>(
    blindBoxes[0] || null
  );
  const [spinCount, setSpinCount] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [droppedColor, setDroppedColor] = useState('#FF8AA3');
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [selectedColorTheme, setSelectedColorTheme] =
    useState<BlindBoxColorTheme>('樱花粉');
  const [newTitle, setNewTitle] = useState('');
  const [isManaging, setIsManaging] = useState(false);
  const [pendingDeleteBox, setPendingDeleteBox] =
    useState<BlindBoxItem | null>(null);

  const { bindLongPress } = useLongPressTrigger<BlindBoxItem>((box) => {
    if (onDeleteBlindBox) setPendingDeleteBox(box);
  });

  const activeDrawnCapsule =
    drawnCapsule && blindBoxes.some((b) => b.id === drawnCapsule.id)
      ? drawnCapsule
      : null;

  const resolveBoxColorTheme = (box: BlindBoxItem): BlindBoxColorTheme =>
    box.colorTheme || CATEGORY_TO_DEFAULT_COLOR[box.category] || '樱花粉';

  const handleTwistMachine = () => {
    const pool =
      blindBoxes.length > 1 && activeDrawnCapsule
        ? blindBoxes.filter((b) => b.id !== activeDrawnCapsule.id)
        : blindBoxes;
    const picked = drawBlindBoxCapsule(pool, '全部盲盒');
    if (picked) {
      const themeKey = resolveBoxColorTheme(picked);
      const themeMeta = BLIND_BOX_COLOR_THEMES[themeKey];
      setDroppedColor(themeMeta ? themeMeta.dot : '#FF8AA3');
      setSpinCount((n) => n + 1);
      setIsSpinning(true);
      setDrawnCapsule(picked);
      onDrawCapsule(picked);
      window.setTimeout(() => {
        setIsSpinning(false);
      }, 680);
    }
  };

  const handleCreateBox = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const themeMeta = BLIND_BOX_COLOR_THEMES[selectedColorTheme];
    onAddBlindBox({
      category: themeMeta.category,
      colorTheme: selectedColorTheme,
      title: newTitle.trim(),
      hint: `${selectedColorTheme}盲盒 · 抽中必兑现`,
    });
    setNewTitle('');
    setIsCustomModalOpen(false);
  };

  const drawnThemeMeta = activeDrawnCapsule
    ? BLIND_BOX_COLOR_THEMES[resolveBoxColorTheme(activeDrawnCapsule)]
    : BLIND_BOX_COLOR_THEMES['樱花粉'];

  return (
    <div aria-label="约会盲盒扭蛋机二级页面" className="space-y-8 pb-10">
      <SecondaryHeaderBar
        subtitle="告别选择困难 · 扭出今日份小惊喜"
        onBack={onBack}
      />

      {/* Zone 1: Minimalist Sakura Cream Gachapon Stage & Fortune Slip */}
      <section className="rounded-3xl bg-gradient-to-b from-[#FFF5F8] via-[#FFF9FB] to-[#FFFFFF] border border-[#F7DCE4] shadow-[0_14px_34px_-12px_rgba(255,138,165,0.16)] px-6 py-7 text-center space-y-5 relative">
        {/* Compact Jewel-Like Sakura Glass Gachapon Machine */}
        <div
          data-testid="gachapon-machine-stage"
          className="relative w-28 h-28 mx-auto flex items-center justify-center select-none"
        >
          <motion.button
            type="button"
            onClick={handleTwistMachine}
            aria-label="旋转扭蛋机旋钮"
            animate={
              isSpinning
                ? {
                    rotate: [0, -6, 6, -4, 4, 0],
                    scale: [1, 1.04, 1],
                  }
                : { rotate: 0, scale: 1 }
            }
            transition={{ duration: 0.48 }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            className="w-24 h-24 rounded-3xl bg-[#FFFFFF] border border-[#F6DCE4] flex items-center justify-center shadow-[0_10px_24px_-10px_rgba(232,114,144,0.22)] cursor-pointer relative z-10"
          >
            <svg
              viewBox="0 0 120 120"
              className="w-20 h-20 overflow-visible"
              fill="none"
              aria-hidden="true"
            >
              {/* Rose-Champagne Top Cap & Mini Heart Finial */}
              <path
                d="M60 13C60 13 56.5 10.4 56.5 8.5C56.5 7.3 57.4 6.5 58.5 6.5C59.3 6.5 60 7 60 7C60 7 60.7 6.5 61.5 6.5C62.6 6.5 63.5 7.3 63.5 8.5C63.5 10.4 60 13 60 13Z"
                fill="#FF7597"
              />
              <rect
                x="44"
                y="13"
                width="32"
                height="5.5"
                rx="2.75"
                fill="#F7D4DE"
                stroke="#E5AABB"
                strokeWidth="1.4"
              />

              {/* Translucent Sakura Crystal Glass Globe */}
              <circle
                cx="60"
                cy="45"
                r="27"
                fill="#FFF8FA"
                fillOpacity="0.96"
                stroke="#F0C2D0"
                strokeWidth="1.8"
              />

              {/* Clean Pastel Capsules Inside Globe */}
              <motion.g
                animate={
                  isSpinning
                    ? {
                        x: [0, -5, 6, -4, 3, 0],
                        y: [0, -7, 3, -5, 2, 0],
                        rotate: [0, -14, 16, -10, 8, 0],
                      }
                    : { x: 0, y: 0, rotate: 0 }
                }
                transition={{ duration: 0.6, ease: 'easeInOut' }}
                style={{ transformOrigin: '60px 48px' }}
              >
                {SAKURA_CAPSULE_BALLS.map((ball, idx) => (
                  <g key={idx} transform={`translate(${ball.cx}, ${ball.cy})`}>
                    <circle
                      r="6.8"
                      fill={ball.fill}
                      stroke={ball.stroke}
                      strokeWidth="1"
                    />
                    <circle
                      cx="-2"
                      cy="-2"
                      r="1.6"
                      fill="#FFFFFF"
                      fillOpacity="0.85"
                    />
                  </g>
                ))}
              </motion.g>

              {/* Delicate Curved Glass Highlight Reflection */}
              <path
                d="M41 32C45 25 52 22 60 22"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinecap="round"
              />

              {/* Collar Ring */}
              <rect
                x="35"
                y="69"
                width="50"
                height="5"
                rx="2.5"
                fill="#FFF2F6"
                stroke="#F0C2D0"
                strokeWidth="1.4"
              />

              {/* Minimalist Sakura Lower Pedestal */}
              <path
                d="M38 74H82L86 104C86.4 106.8 84.2 109 81.4 109H38.6C35.8 109 33.6 106.8 34 104L38 74Z"
                fill="#FCE6EE"
                stroke="#E8B2C4"
                strokeWidth="1.6"
              />

              {/* Rotary Knob */}
              <circle
                cx="60"
                cy="86"
                r="8"
                fill="#FFFFFF"
                stroke="#E5AABB"
                strokeWidth="1.4"
              />
              <motion.g
                animate={{ rotate: spinCount * 360 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: '60px 86px' }}
              >
                <rect
                  x="54"
                  y="84.3"
                  width="12"
                  height="3.4"
                  rx="1.7"
                  fill="#FF7597"
                />
              </motion.g>

              {/* Dispenser Arch & Dropped Capsule */}
              <path
                d="M50 100C50 96.5 53.5 95 60 95C66.5 95 70 96.5 70 100V109H50V100Z"
                fill="#FFF9FB"
                stroke="#E8B2C4"
                strokeWidth="1.3"
              />
              <motion.circle
                key={`dropped-capsule-${spinCount}`}
                cx="60"
                cy="103"
                r="4.5"
                fill={droppedColor}
                stroke="#FFFFFF"
                strokeWidth="1.2"
                initial={{ y: -8, scale: 0.4, opacity: 0 }}
                animate={{ y: 0, scale: 1, opacity: 1 }}
                transition={{ duration: 0.38 }}
              />
            </svg>
          </motion.button>
        </div>

        {/* Clean Title & Unboxed Pool Metadata */}
        <div className="space-y-1.5">
          <h2 className="typo-headline-md text-[#4A3E3D]">心动盲盒扭蛋机</h2>
          <p
            data-testid="blind-box-pool-count"
            className="typo-body-sm text-[#9A7880] tabular-nums"
          >
            池内共 {blindBoxes.length} 颗 · 轻触扭蛋机或下方按钮抽取
          </p>
        </div>

        {/* Sakura Milk-White Fortune Slip Result Card */}
        <AnimatePresence mode="wait">
          {activeDrawnCapsule ? (
            <motion.div
              key={`${activeDrawnCapsule.id}-${spinCount}`}
              data-testid="drawn-blind-box-result"
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.96 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="relative rounded-2xl bg-[#FFFBF9] border border-[#F0D6DE] px-6 py-5 text-left space-y-3 shadow-[0_8px_24px_-12px_rgba(190,105,128,0.15)]"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#9E3E51] inline-flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: drawnThemeMeta.dot }}
                  />
                  <span>今日抽中</span>
                </span>
                <span className="text-[#9A7880] tabular-nums">
                  抽中必兑现
                </span>
              </div>

              <div
                aria-hidden="true"
                className="border-t border-dashed border-[#F2DCE4]"
              />

              <p className="typo-headline-sm text-[#4A3E3D] leading-snug">
                「{activeDrawnCapsule.title}」
              </p>
            </motion.div>
          ) : (
            <div className="rounded-2xl bg-[#FFFBF9] border border-[#F0D6DE] p-5 text-center typo-body-md text-[#9A7880]">
              点击下方按钮或旋钮扭出一颗浪漫盲盒吧 ♡
            </div>
          )}
        </AnimatePresence>

        {/* Single Focal Primary CTA */}
        <div className="pt-1">
          <button
            type="button"
            onClick={handleTwistMachine}
            className="btn-love-primary w-full py-3.5 min-h-[46px] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>扭一扭 · 随机抽取一颗盲盒</span>
          </button>
        </div>
      </section>

      {/* Zone 2: Breathable Unboxed Capsule Pool Grid + "+ 自定义盲盒" Trigger */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2 px-1">
          <h3 className="typo-headline-sm text-[#4A3E3D] shrink-0 whitespace-nowrap inline-flex items-baseline gap-2">
            <span>当前盲盒池</span>
            <span className="text-xs font-normal text-[#B5A1A3] tabular-nums">
              {blindBoxes.length} 颗
            </span>
          </h3>

          <div className="flex items-center gap-2 shrink-0">
            {onDeleteBlindBox && blindBoxes.length > 0 && (
              <button
                type="button"
                onClick={() => setIsManaging((prev) => !prev)}
                className={`px-2 py-1 text-xs rounded-full cursor-pointer transition-colors whitespace-nowrap ${
                  isManaging
                    ? 'text-[#D9536F] bg-[#FFF0F3] font-medium'
                    : 'text-[#B5A1A3] hover:text-[#8C7B7A]'
                }`}
              >
                {isManaging ? '完成' : '整理'}
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsCustomModalOpen(true)}
              data-testid="open-custom-blind-box-modal-btn"
              className="px-3.5 py-1.5 rounded-full bg-[#9E3E51] hover:bg-[#8A3244] text-[#FFFFFF] text-xs font-medium inline-flex items-center gap-1 cursor-pointer active:scale-95 transition-all shrink-0 whitespace-nowrap shadow-[0_4px_12px_-4px_rgba(158,62,81,0.35)]"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span>自定义盲盒</span>
            </button>
          </div>
        </div>

        {/* 2-Column Breathable Capsule Cards Colored by Theme (樱花粉 / 奶油黄 / 奶霜白) */}
        <div
          data-testid="blind-box-pool-grid"
          className="grid grid-cols-2 gap-3 items-stretch"
        >
          {blindBoxes.map((box) => {
            const colorKey = resolveBoxColorTheme(box);
            const themeMeta = BLIND_BOX_COLOR_THEMES[colorKey];
            const isCurrentDrawn = activeDrawnCapsule?.id === box.id;

            return (
              <div
                key={box.id}
                data-testid={`blind-box-card-${box.id}`}
                data-color-theme={colorKey}
                {...(onDeleteBlindBox ? bindLongPress(box) : {})}
                onClick={() => {
                  if (isManaging && onDeleteBlindBox) {
                    setPendingDeleteBox(box);
                  }
                }}
                style={{
                  backgroundColor: themeMeta.cardBg,
                  borderColor: isCurrentDrawn ? '#E8A5BA' : themeMeta.cardBorder,
                }}
                className={`relative rounded-3xl px-4 pt-3.5 pb-4 flex flex-col gap-2.5 min-h-[96px] border transition-all select-none ${
                  isManaging && onDeleteBlindBox ? 'cursor-pointer' : ''
                } ${
                  isCurrentDrawn
                    ? 'border-[1.5px] shadow-[0_6px_18px_-6px_rgba(190,105,128,0.18)]'
                    : ''
                }`}
              >
                {isManaging && onDeleteBlindBox && (
                  <button
                    type="button"
                    aria-label={`移出盲盒「${box.title}」`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setPendingDeleteBox(box);
                    }}
                    className="absolute top-2.5 right-2.5 z-10 w-6 h-6 rounded-full bg-[#FFF0F3] border border-[#F5C2CE] text-[#D9536F] flex items-center justify-center cursor-pointer active:scale-95"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}

                <div className="flex items-center justify-between gap-1.5 min-h-[18px]">
                  <span
                    aria-hidden="true"
                    className="w-3 h-3 rounded-full shrink-0 border-2 border-white shadow-[0_1px_3px_rgba(190,105,128,0.25)]"
                    style={{ backgroundColor: themeMeta.dot }}
                  />
                  {isCurrentDrawn && !isManaging && (
                    <span className="px-2 py-0.5 rounded-full bg-[#FFFFFF]/80 text-[0.6875rem] font-medium text-[#9E3E51] shrink-0">
                      当前签
                    </span>
                  )}
                </div>

                <p
                  className={`typo-body-md leading-[1.55] break-words ${
                    isCurrentDrawn
                      ? 'text-[#4A3E3D] font-medium'
                      : 'text-[#5C494E]'
                  }`}
                >
                  {box.title}
                </p>
              </div>
            );
          })}
          {blindBoxes.length === 0 && (
            <div className="col-span-2 rounded-3xl bg-[#FFFBF9] border border-[#F0D6DE] p-6 text-center text-xs text-[#9A7880]">
              当前盲盒池空空如也，点右上角「+ 自定义盲盒」塞入你们的专属心愿吧 ♡
            </div>
          )}
        </div>
      </section>

      {/* Semi-Transparent Custom Blind Box Modal */}
      <AnimatePresence>
        {isCustomModalOpen && (
          <motion.div
            key="custom-blind-box-backdrop"
            data-testid="custom-blind-box-modal"
            role="dialog"
            aria-modal="true"
            aria-label="自定义盲盒弹窗"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsCustomModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-[#4A3E3D]/42"
          >
            <motion.form
              onSubmit={handleCreateBox}
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 8 }}
              transition={{
                type: 'spring',
                stiffness: 320,
                damping: 24,
              }}
              className="w-full max-w-[356px] rounded-3xl bg-[#FFFDFB] border border-[#F5DCE4] p-6 space-y-5 shadow-[0_24px_48px_-12px_rgba(158,62,81,0.24)]"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="typo-headline-sm text-[#4A3E3D]">
                    自定义心愿盲盒
                  </h3>
                  <p className="text-xs text-[#9A7880] mt-0.5">
                    挑选扭蛋颜色并写下心愿，直接塞进盲盒池
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCustomModalOpen(false)}
                  aria-label="关闭自定义盲盒弹窗"
                  className="w-8 h-8 rounded-full bg-[#FDF0F4] text-[#9A7880] hover:text-[#4A3E3D] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Color Category Picker: 樱花粉 / 奶油黄 / 奶霜白 */}
              <div className="space-y-2">
                <label className="block text-xs font-medium text-[#7A565E]">
                  选择扭蛋颜色
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {(['樱花粉', '奶油黄', '奶霜白'] as const).map((colorKey) => {
                    const meta = BLIND_BOX_COLOR_THEMES[colorKey];
                    const active = selectedColorTheme === colorKey;
                    return (
                      <button
                        key={colorKey}
                        type="button"
                        onClick={() => setSelectedColorTheme(colorKey)}
                        data-testid={`select-color-${colorKey}`}
                        style={{
                          backgroundColor: meta.swatchBg,
                          borderColor: active ? meta.dot : meta.swatchBorder,
                        }}
                        className={`rounded-2xl py-3 px-2 border-[1.5px] flex flex-col items-center gap-1.5 cursor-pointer transition-all ${
                          active
                            ? 'ring-2 ring-[#FF8AA3]/25 scale-[1.02]'
                            : 'opacity-80 hover:opacity-100'
                        }`}
                      >
                        <span
                          className="w-5 h-5 rounded-full border-2 border-white shadow-2xs"
                          style={{ backgroundColor: meta.dot }}
                        />
                        <span
                          className="text-xs font-semibold"
                          style={{ color: meta.text }}
                        >
                          {colorKey}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Wish Content Input */}
              <div className="space-y-2">
                <label
                  htmlFor="custom-blind-box-wish"
                  className="block text-xs font-medium text-[#7A565E]"
                >
                  心愿或约会内容
                </label>
                <input
                  id="custom-blind-box-wish"
                  type="text"
                  aria-label="自定义盲盒内容"
                  data-testid="custom-blind-box-input"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="例如：一起去吃街角那家草莓舒芙蕾..."
                  className="w-full px-4 py-3.5 rounded-2xl bg-[#FFF9FB] border border-[#F5DCE4] text-[#4A3E3D] placeholder:text-[#B89CA3] focus:outline-none focus:border-[#FF8AA3] transition-colors"
                />
              </div>

              {/* Modal Footer Buttons */}
              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setIsCustomModalOpen(false)}
                  className="flex-1 py-3 min-h-[42px] rounded-full bg-[#FDF0F4] text-[#7A565E] text-xs font-medium cursor-pointer hover:bg-[#FCE6EE] transition-colors"
                >
                  取消
                </button>
                <button
                  type="submit"
                  data-testid="submit-custom-blind-box-btn"
                  className="flex-1 py-3 min-h-[42px] rounded-full bg-[#9E3E51] hover:bg-[#8A3244] text-[#FFFFFF] text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all shadow-[0_6px_16px_-6px_rgba(158,62,81,0.35)]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>存入扭蛋机</span>
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDeleteModal
        open={Boolean(pendingDeleteBox)}
        title="移出这颗心愿盲盒？"
        itemName={pendingDeleteBox?.title}
        onCancel={() => setPendingDeleteBox(null)}
        onConfirm={() => {
          if (pendingDeleteBox && onDeleteBlindBox) {
            if (drawnCapsule?.id === pendingDeleteBox.id) {
              setDrawnCapsule(null);
            }
            onDeleteBlindBox(pendingDeleteBox.id);
          }
          setPendingDeleteBox(null);
        }}
      />
    </div>
  );
};
