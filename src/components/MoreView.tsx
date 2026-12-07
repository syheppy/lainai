import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SmoothCollapse } from './SmoothUI';
import {
  CalendarHeart,
  Camera,
  Candy,
  ChevronRight,
  Cloud,
  Dices,
  Download,
  Edit3,
  Heart,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  MessageCircleHeart,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Type,
} from 'lucide-react';
import { CoupleSpaceConfig, PartnerRole } from '../types/creamy';
import { SugarCubeIcon } from './SugarCubeIcon';
import { PartnerAvatarSVG } from './CreamyIllustrations';
import { getApiUrl, getAuthHeaders, getAuthToken } from '../utils/cloudSync';
import {
  downloadArchiveNative,
  isNativeApp,
  openSystemBrowser,
} from '../utils/nativeBridge';
import { triggerHaptic } from '../utils/creamySoundAndPhoto';
import {
  DEFAULT_FONT_SCALE_PRESET,
  FONT_SCALE_PRESETS,
  FontScalePresetId,
  applyAndSaveFontScalePreset,
  loadSavedFontScalePreset,
} from '../utils/fontScale';
import type { ActiveFestivalState } from '../utils/festivalTheme';
import { BackgroundKeepAliveRow } from './BackgroundKeepAliveRow';

interface MoreViewProps {
  config: CoupleSpaceConfig;
  myRole?: PartnerRole;
  cloudConnected?: boolean;
  onlineRoles?: PartnerRole[];
  isSyncing?: boolean;
  onSync?: () => void;
  onSwitchRole?: (role: PartnerRole) => void;
  onResetDeviceBinding?: () => void;
  onShowToast?: (msg: string) => void;
  onUpdatePartnerNames?: (nameA: string, nameB: string) => void;
  onOpenAvatarPicker?: (role: PartnerRole) => void;
  onChangePasscode?: (
    currentPasscode: string,
    newPasscode: string
  ) => Promise<{ ok: boolean; error?: string }>;
  onLockSpace?: () => void;
  onOpenCalendar?: () => void;
  onOpenPlanOverview?: () => void;
  plansCount?: number;
  pendingPlansCount?: number;
  onOpenSavingsJar: () => void;
  onOpenBlindBox: () => void;
  onOpenCoupleQA: () => void;
  onOpenLoveLetters: () => void;
  onToggleSetting: (key: keyof CoupleSpaceConfig['settings']) => void;
  onQuickDropCandy?: () => void;
  onCheckAppVersion?: () => void;
  currentVersionName?: string;
  activeFestival?: ActiveFestivalState;
  isActive?: boolean;
}

const SETTING_ITEMS: Array<{
  key: keyof CoupleSpaceConfig['settings'];
  title: string;
}> = [
  { key: 'soundAndHaptics', title: '温润音效与轻触觉反馈' },
  { key: 'morningNightRemind', title: '早安与晚安贴贴提醒' },
  { key: 'pinAnniversaryBanner', title: '首页展示纪念日倒数卡' },
  { key: 'handwrittenPolaroidFont', title: '拍立得相纸手账留白' },
  { key: 'liveTetherPulse', title: '双人头像同频红心' },
];

const FLAVOR_DOT_COLORS: Record<string, string> = {
  草莓粉: '#FF8A9E',
  奶油杏: '#F7C578',
  薄荷蜜: '#7ED6B5',
  海盐蓝: '#89B9F3',
};

export const MoreView: React.FC<MoreViewProps> = React.memo(({
  config,
  myRole = 'B',
  cloudConnected = false,
  onlineRoles = [],
  isSyncing = false,
  onSync,
  onSwitchRole,
  onResetDeviceBinding,
  onShowToast,
  onUpdatePartnerNames,
  onOpenAvatarPicker,
  onChangePasscode,
  onLockSpace,
  onOpenCalendar,
  onOpenPlanOverview,
  plansCount,
  pendingPlansCount,
  onOpenSavingsJar,
  onOpenBlindBox,
  onOpenCoupleQA,
  onOpenLoveLetters,
  onToggleSetting,
  onQuickDropCandy,
  onCheckAppVersion,
  currentVersionName,
  activeFestival,
  isActive = true,
}) => {
  const [quickDropAnimId, setQuickDropAnimId] = useState<number | null>(null);
  const [isEditingNames, setIsEditingNames] = useState(false);
  const [draftNameA, setDraftNameA] = useState(config.partnerAName);
  const [draftNameB, setDraftNameB] = useState(config.partnerBName);
  const [isChangingCode, setIsChangingCode] = useState(false);
  const [oldCode, setOldCode] = useState('');
  const [newCode, setNewCode] = useState('');
  const [codeMsg, setCodeMsg] = useState('');
  const [isExportingZip, setIsExportingZip] = useState(false);
  const [fontScalePreset, setFontScalePreset] = useState<FontScalePresetId>(
    () => loadSavedFontScalePreset()
  );

  const activeFontPresetMeta =
    FONT_SCALE_PRESETS.find((p) => p.id === fontScalePreset) ||
    FONT_SCALE_PRESETS[2];

  const handleChangeFontScale = (nextPreset: FontScalePresetId) => {
    triggerHaptic(8);
    setFontScalePreset(nextPreset);
    applyAndSaveFontScalePreset(nextPreset);
  };

  useEffect(() => {
    setDraftNameA(config.partnerAName);
    setDraftNameB(config.partnerBName);
  }, [config.partnerAName, config.partnerBName]);
  const [activeQuoteIdx, setActiveQuoteIdx] = useState<number>(0);

  const totalNotesCount = config.candyNotes.length;
  const unlockedNotes = useMemo(
    () => config.candyNotes.filter((n) => n.unlocked),
    [config.candyNotes]
  );
  const unlockedNotesCount = unlockedNotes.length;
  const lockedNotesCount = totalNotesCount - unlockedNotesCount;

  const pendingQACount = config.coupleQA.filter((q) => !q.unlocked).length;
  const unlockedQACount = config.coupleQA.filter((q) => q.unlocked).length;

  // Reset to index 0 (the most recent unlocked candy quote) when unlocked count changes
  useEffect(() => {
    setActiveQuoteIdx(0);
  }, [unlockedNotesCount]);

  // Gracefully cross-fade to the next unlocked candy quote every 4.2 seconds (paused when tab is hidden)
  useEffect(() => {
    if (!isActive || unlockedNotes.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveQuoteIdx((prev) => (prev + 1) % unlockedNotes.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [isActive, unlockedNotes.length]);

  const currentUnlockedCandy =
    unlockedNotes[activeQuoteIdx % Math.max(1, unlockedNotes.length)] ||
    unlockedNotes[0] ||
    config.candyNotes[0];

  const isNYMore = Boolean(
    activeFestival?.active && activeFestival.theme === 'newyear'
  );
  const isAnniMore = Boolean(
    activeFestival?.active && activeFestival.theme === 'anniversary'
  );

  return (
    <div className="space-y-5">
      {/* 0. Breathing「甜蜜语录」Auto-Fading Ticker Bar (Showcases Unlocked Love Candies) */}
      {currentUnlockedCandy && (
        <section
          aria-label="甜蜜语录轮播条"
          data-testid="sweet-quote-ticker"
          onClick={onOpenSavingsJar}
          className={`rounded-3xl px-5 py-4 border space-y-2 cursor-pointer active:scale-[0.99] transition-transform ${
            isNYMore
              ? 'bg-gradient-to-r from-[#1A1E42] via-[#22234C] to-[#2E224A] border-[#F0CA7E]/38 shadow-[0_12px_28px_-10px_rgba(4,6,22,0.60)]'
              : isAnniMore
              ? 'bg-gradient-to-r from-[#FFF9EE] via-[#FFFDF8] to-[#FBEEDB] border-[#E5C38A] shadow-[0_8px_24px_-10px_rgba(168,118,52,0.16)]'
              : 'bg-gradient-to-r from-[#FFF6F8] via-[#FFFDF9] to-[#FFF8EE] border-[#F5DCE4] shadow-[0_8px_24px_-10px_rgba(255,138,165,0.16)]'
          }`}
        >
          {/* Top Meta Header: Label + Active Candy Flavor & Author + Carousel Dots */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`px-2 py-0.5 rounded-full border text-[0.6875rem] font-semibold inline-flex items-center gap-1 shrink-0 ${
                  isNYMore
                    ? 'bg-[#FFF3D6]/14 border-[#F0CA7E]/45 text-[#FCE0A6]'
                    : 'bg-[#FFF0F3] border-[#F5DCE4] text-[#9E3E51]'
                }`}
              >
                <Sparkles
                  className={`w-3 h-3 ${
                    isNYMore ? 'text-[#F8CE78]' : 'text-[#FF6584]'
                  }`}
                />
                <span>甜蜜语录</span>
              </span>

              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={`meta-${currentUnlockedCandy.id}`}
                  initial={{ opacity: 0, x: 4 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -4 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className={`text-xs inline-flex items-center gap-1.5 truncate ${
                    isNYMore ? 'text-[#C2B9DF]' : 'text-[#9A7880]'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{
                      backgroundColor:
                        FLAVOR_DOT_COLORS[currentUnlockedCandy.flavor] ||
                        '#FF8A9E',
                    }}
                  />
                  <span className="truncate">
                    {currentUnlockedCandy.author} · {currentUnlockedCandy.flavor}糖果
                  </span>
                </motion.span>
              </AnimatePresence>
            </div>

            {/* Subtle Breathing Pagination Dots for Unlocked Candies */}
            {unlockedNotes.length > 1 ? (
              <div
                className="flex items-center gap-1 shrink-0"
                onClick={(e) => e.stopPropagation()}
              >
                {unlockedNotes.map((note, idx) => {
                  const isCurrent =
                    idx === activeQuoteIdx % unlockedNotes.length;
                  return (
                    <button
                      key={note.id}
                      type="button"
                      aria-label={`切换到第 ${idx + 1} 条甜蜜语录`}
                      onClick={() => setActiveQuoteIdx(idx)}
                      className={`h-1.5 rounded-full transition-[width,background-color] duration-300 cursor-pointer ${
                        isCurrent
                          ? isNYMore
                            ? 'w-4 bg-[#F8CE78]'
                            : 'w-4 bg-[#FF8A9E]'
                          : isNYMore
                          ? 'w-1.5 bg-[#F0CA7E]/30 hover:bg-[#F8CE78]/70'
                          : 'w-1.5 bg-[#F2D5DD] hover:bg-[#FF8A9E]/60'
                      }`}
                    />
                  );
                })}
              </div>
            ) : (
              <span
                className={`text-[0.6875rem] shrink-0 ${
                  isNYMore ? 'text-[#BEB6DC]' : 'text-[#B09E9D]'
                }`}
              >
                已解锁
              </span>
            )}
          </div>

          {/* Graceful Cross-Fading Quote Body */}
          <div className="min-h-[42px] flex items-center overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={currentUnlockedCandy.id}
                data-testid="sweet-quote-ticker-text"
                initial={{ opacity: 0, y: 7, filter: 'blur(2px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -7, filter: 'blur(2px)' }}
                transition={{
                  duration: 0.55,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`typo-body-md leading-relaxed line-clamp-2 ${
                  isNYMore ? 'text-[#FFF7EA]' : 'text-[#4A3E3D]'
                }`}
              >
                {unlockedNotes.length > 0
                  ? `“${currentUnlockedCandy.content}”`
                  : '罐子里藏着折好的恋爱糖果，拆开后将在这里循环播映你们的甜蜜语录 ♡'}
              </motion.p>
            </AnimatePresence>
          </div>
        </section>
      )}

      {/* 1. Sweet Candy Love-Note Jar Hero Card */}
      <section
        aria-label="恋爱糖果罐"
        onClick={onOpenSavingsJar}
        className={`rounded-3xl border p-5 space-y-3.5 relative overflow-hidden cursor-pointer group active:scale-[0.99] transition-transform duration-150 ${
          isNYMore
            ? 'bg-gradient-to-b from-[#1E2246] via-[#1C2042] to-[#171B38] border-[#F0CA7E]/34 shadow-[0_14px_32px_-10px_rgba(4,6,22,0.62)]'
            : isAnniMore
            ? 'bg-gradient-to-b from-[#FFFBF2] via-[#FDF3E3] to-[#FFFDF9] border-[#E5C38A] shadow-[0_12px_30px_-10px_rgba(168,118,52,0.16)]'
            : 'bg-gradient-to-b from-[#FFF5F8] via-[#FFF9FB] to-[#FFFFFF] border-[#F7DCE4] shadow-[0_12px_30px_-10px_rgba(255,138,165,0.16)]'
        }`}
      >
        <div className="w-full flex items-center justify-between gap-3 text-left">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-11 h-11 rounded-2xl border shadow-2xs flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform ${
                isNYMore
                  ? 'bg-[#292C58] border-[#F0CA7E]/42'
                  : 'bg-gradient-to-br from-[#FFF0F4] to-[#FFE8EF] border-[#F6DCE4]'
              }`}
            >
              <Candy
                className={`w-5 h-5 ${
                  isNYMore ? 'text-[#F8CE78]' : 'text-[#FF6584]'
                }`}
              />
            </div>
            <div className="min-w-0">
              <h2
                className={`typo-headline-sm transition-colors ${
                  isNYMore
                    ? 'text-[#FFF7EA] group-hover:text-[#FCE0A6]'
                    : 'text-[#4A3E3D] group-hover:text-[#9E3E51]'
                }`}
              >
                恋爱糖果罐
              </h2>
              <p
                className={`text-xs truncate ${
                  isNYMore ? 'text-[#C2B9DF]' : 'text-[#9A7880]'
                }`}
              >
                存下我们互相说过的心动情话
              </p>
            </div>
          </div>

          <div
            data-testid="candy-jar-count"
            className={`px-3 py-1 rounded-full border text-xs font-medium tabular-nums inline-flex items-center gap-1 shrink-0 ${
              isNYMore
                ? 'bg-[#FFF3D6]/12 border-[#F0CA7E]/40 text-[#FCE0A6]'
                : 'bg-[#FFF0F4] border-[#F5CED8] text-[#9E3E51]'
            }`}
          >
            <span>
              待拆 {lockedNotesCount} / 共 {totalNotesCount} 张
            </span>
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>

        <div
          className={`flex items-center justify-between gap-3 pt-3 border-t ${
            isNYMore ? 'border-[#F0CA7E]/22' : 'border-[#F7DCE4]/60'
          }`}
        >
          <span
            data-testid="more-sugar-balance"
            className={`px-3 py-1.5 rounded-full border text-xs font-semibold tabular-nums inline-flex items-center gap-1.5 shrink-0 ${
              isNYMore
                ? 'bg-[#141835] border-[#F0CA7E]/36 text-[#FCE0A6]'
                : 'bg-[#FFFDF8] border-[#F5DCE4] text-[#9E3E51]'
            }`}
          >
            <SugarCubeIcon className="w-3.5 h-3.5 shrink-0" />
            <span>持有 {config.heartPoints} 方糖</span>
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenSavingsJar();
            }}
            aria-label="去拆小纸条"
            className="btn-love-primary px-4 py-1.5 min-h-[36px] text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ml-auto shadow-[0_6px_16px_-4px_rgba(255,101,132,0.3)] active:scale-95 transition-transform"
          >
            <Heart className="w-3.5 h-3.5" />
            <span>拆纸条 (-2方糖)</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* 3. Romantic Interactive Bento Grid: Date Blind Box + Couple Q&A */}
      <section
        aria-label="双人甜蜜互动百宝箱"
        className="grid grid-cols-2 gap-3.5"
      >
        {/* Left: Date Blind Box Gachapon */}
        <button
          type="button"
          onClick={onOpenBlindBox}
          aria-label="打开约会盲盒扭蛋机二级页面"
          className="creamy-card p-5 text-left flex flex-col justify-between min-h-[146px] cursor-pointer active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center justify-between">
            <div
              className={`w-10 h-10 rounded-2xl border flex items-center justify-center ${
                isNYMore
                  ? 'bg-[#282C58] border-[#F0CA7E]/40'
                  : 'bg-[#FFF5F7] border-[#F5E8E0]'
              }`}
            >
              <Dices
                className={`w-5 h-5 ${
                  isNYMore ? 'text-[#F8CE78]' : 'text-[#FF6584]'
                }`}
              />
            </div>
            <span
              className={`typo-body-sm inline-flex items-center gap-0.5 ${
                isNYMore ? 'text-[#FCE0A6]' : 'text-[#9E3E51]'
              }`}
            >
              <span>去抽签</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>

          <div className="mt-3 space-y-1">
            <h3
              className={`typo-headline-sm ${
                isNYMore ? 'text-[#FFF7EA]' : 'text-[#4A3E3D]'
              }`}
            >
              约会盲盒扭蛋机
            </h3>
            <p
              className={`typo-body-sm line-clamp-1 ${
                isNYMore ? 'text-[#C2B9DF]' : 'text-[#8C7B7A]'
              }`}
            >
              抽签定约会 · 撒娇小惩罚
            </p>
          </div>

          <div
            className={`mt-3 pt-2.5 border-t flex items-center justify-between typo-body-sm tabular-nums ${
              isNYMore
                ? 'border-[#F0CA7E]/22 text-[#BEB6DC]'
                : 'border-[#F5E8E0] text-[#6E6148]'
            }`}
          >
            <span>盲盒池</span>
            <span
              className={`font-semibold ${
                isNYMore ? 'text-[#FCE0A6]' : 'text-[#9E3E51]'
              }`}
            >
              {config.blindBoxes.length} 颗扭蛋
            </span>
          </div>
        </button>

        {/* Right: Couple Soul Q&A Room */}
        <button
          type="button"
          onClick={onOpenCoupleQA}
          aria-label="打开默契问答室二级页面"
          className="creamy-card p-5 text-left flex flex-col justify-between min-h-[146px] cursor-pointer active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center justify-between">
            <div
              className={`w-10 h-10 rounded-2xl border flex items-center justify-center ${
                isNYMore
                  ? 'bg-[#282C58] border-[#F0CA7E]/40'
                  : 'bg-[#FFF8EA] border-[#FDE2B3]'
              }`}
            >
              <MessageCircleHeart
                className={`w-5 h-5 ${
                  isNYMore ? 'text-[#F8CE78]' : 'text-[#FF6584]'
                }`}
              />
            </div>
            <span
              className={`typo-body-sm inline-flex items-center gap-0.5 ${
                isNYMore ? 'text-[#FCE0A6]' : 'text-[#9E3E51]'
              }`}
            >
              <span>去答题</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>

          <div className="mt-3 space-y-1">
            <h3
              className={`typo-headline-sm ${
                isNYMore ? 'text-[#FFF7EA]' : 'text-[#4A3E3D]'
              }`}
            >
              默契问答室
            </h3>
            <p
              className={`typo-body-sm line-clamp-1 ${
                isNYMore ? 'text-[#C2B9DF]' : 'text-[#8C7B7A]'
              }`}
            >
              每日灵魂一问 · 答案解锁
            </p>
          </div>

          <div
            className={`mt-3 pt-2.5 border-t flex items-center justify-between typo-body-sm tabular-nums ${
              isNYMore
                ? 'border-[#F0CA7E]/22 text-[#BEB6DC]'
                : 'border-[#F5E8E0] text-[#6E6148]'
            }`}
          >
            <span>今日状态</span>
            <span
              data-testid="more-qa-status"
              className={`font-semibold flex items-center gap-1 ${
                isNYMore ? 'text-[#FCE0A6]' : 'text-[#FF6584]'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              {pendingQACount > 0
                ? `${pendingQACount} 题待解锁`
                : `已解锁 ${unlockedQACount} 期`}
            </span>
          </div>
        </button>
      </section>

      {/* 4. Love Plans & Bucket List Entry Card */}
      {onOpenPlanOverview && (
        <section aria-label="恋爱计划打卡">
          <button
            type="button"
            onClick={onOpenPlanOverview}
            className={`w-full text-left rounded-3xl p-5 border flex items-center justify-between gap-3 group active:scale-[0.99] transition-transform duration-150 cursor-pointer ${
              isNYMore
                ? 'bg-gradient-to-r from-[#1B1F42] via-[#21234A] to-[#2A2248] border-[#F0CA7E]/34 shadow-[0_12px_28px_-10px_rgba(4,6,22,0.58)]'
                : 'bg-gradient-to-r from-[#FFF9F6] via-[#FFFDF9] to-[#FFF5F8] border-[#F5E2DA] shadow-[0_8px_24px_-10px_rgba(255,138,165,0.14)]'
            }`}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform ${
                  isNYMore
                    ? 'bg-[#292C58] border-[#F0CA7E]/42'
                    : 'bg-[#FFF0F4] border-[#FAD2DC]'
                }`}
              >
                <CalendarHeart
                  className={`w-5 h-5 ${
                    isNYMore ? 'text-[#F8CE78]' : 'text-[#FF6584]'
                  }`}
                />
              </div>
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-2">
                  <h3
                    className={`typo-headline-sm ${
                      isNYMore ? 'text-[#FFF7EA]' : 'text-[#4A3E3D]'
                    }`}
                  >
                    恋爱心愿与规划
                  </h3>
                  {pendingPlansCount !== undefined && pendingPlansCount > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full border text-[0.625rem] font-semibold ${
                        isNYMore
                          ? 'bg-[#FFF3D6]/14 border-[#F0CA7E]/42 text-[#FCE0A6]'
                          : 'bg-[#FFF0F4] border-[#F5DCE4] text-[#9E3E51]'
                      }`}
                    >
                      {pendingPlansCount} 项待打卡
                    </span>
                  )}
                </div>
                <p
                  className={`typo-body-sm truncate ${
                    isNYMore ? 'text-[#C2B9DF]' : 'text-[#8C7B7A]'
                  }`}
                >
                  一百件想和你做的事 · 一步步打卡珍藏 ♡
                </p>
              </div>
            </div>

            <div
              className={`flex items-center gap-1.5 shrink-0 typo-body-sm font-semibold ${
                isNYMore ? 'text-[#FCE0A6]' : 'text-[#9E3E51]'
              }`}
            >
              <span>{plansCount !== undefined ? `共 ${plansCount} 项` : '去打卡'}</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>
        </section>
      )}

      {/* 5. Time Capsule Mailbox Entry Card (Transforms to Midnight Velvet & Golden Wax Seal on New Year!) */}
      {(() => {
        const totalLettersCount = config.loveLetters.length;
        const sealedLettersCount = config.loveLetters.filter(
          (l) => !l.opened
        ).length;
        const featuredLetter =
          config.loveLetters.find((l) => !l.opened) || config.loveLetters[0];

        return (
          <div className="relative pt-0.5">
            {/* Subtle Stacked Envelope Edge Underneath for Physical Depth */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-3.5 -bottom-1.5 h-4 rounded-b-[28px] border opacity-85 ${
                isNYMore
                  ? 'bg-[#151836] border-[#F0CA7E]/28'
                  : 'bg-[#FFF8F3] border-[#EFE0D8]'
              }`}
            />

            <motion.button
              type="button"
              data-testid="more-time-mailbox-card"
              onClick={onOpenLoveLetters}
              aria-label="打开时光信箱二级页面"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.99 }}
              style={{
                background: isNYMore
                  ? 'linear-gradient(160deg, #1B1F44 0%, #27224E 56%, #34244C 100%)'
                  : isAnniMore
                  ? 'linear-gradient(165deg, #FFFBF2 0%, #FBF0DC 56%, #F6E2CC 100%)'
                  : 'linear-gradient(165deg, #FFFDF9 0%, #FFF5F8 56%, #FCECF1 100%)',
                boxShadow: isNYMore
                  ? '0 16px 36px -12px rgba(4, 6, 22, 0.68)'
                  : '0 14px 32px -12px rgba(158, 62, 81, 0.16), 0 2px 6px -1px rgba(74, 62, 61, 0.04)',
              }}
              className={`relative w-full rounded-[28px] border p-6 text-left cursor-pointer overflow-hidden group transition-shadow space-y-4 ${
                isNYMore
                  ? 'border-[#F0CA7E]/42'
                  : isAnniMore
                  ? 'border-[#E4C288]'
                  : 'border-[#EFE0D8]'
              }`}
            >
              {/* Decorative Envelope V-Flap & Diagonal Fold Creases SVG */}
              <svg
                viewBox="0 0 400 135"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 w-full h-30 opacity-80"
              >
                <path
                  d="M0 0L200 92L400 0"
                  fill={
                    isNYMore
                      ? 'rgba(244, 206, 132, 0.08)'
                      : 'rgba(255, 238, 243, 0.6)'
                  }
                  stroke={isNYMore ? 'rgba(244, 206, 132, 0.34)' : '#EED5DF'}
                  strokeWidth="1.5"
                />
                <path
                  d="M0 135L146 68M400 135L254 68"
                  stroke={isNYMore ? 'rgba(244, 206, 132, 0.22)' : '#F2E0E6'}
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                />
              </svg>

              {/* Top Header Row: Envelope Emblem + Title & Unboxed Count Summary */}
              <div className="relative z-10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-2xl border shadow-2xs flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform ${
                      isNYMore
                        ? 'bg-[#282B58] border-[#F0CA7E]/45'
                        : 'bg-[#FFFFFF] border-[#F5DCE4]'
                    }`}
                  >
                    <Mail
                      className={`w-4.5 h-4.5 ${
                        isNYMore ? 'text-[#F8CE78]' : 'text-[#E55B78]'
                      }`}
                    />
                  </div>
                  <div className="min-w-0">
                    <h2
                      className={`typo-headline-sm ${
                        isNYMore ? 'text-[#FFF7EA]' : 'text-[#4A3E3D]'
                      }`}
                    >
                      时光信箱
                    </h2>
                    <p
                      className={`typo-body-sm truncate ${
                        isNYMore ? 'text-[#C2B9DF]' : 'text-[#9A7880]'
                      }`}
                    >
                      火漆慢递 · 写给彼此的纸短情长
                    </p>
                  </div>
                </div>

                <span
                  className={`typo-body-sm tabular-nums inline-flex items-center gap-0.5 shrink-0 ${
                    isNYMore ? 'text-[#FCE0A6]' : 'text-[#9E3E51]'
                  }`}
                >
                  <span>
                    {sealedLettersCount > 0
                      ? `待拆 ${sealedLettersCount} / 共 ${totalLettersCount} 封`
                      : `共 ${totalLettersCount} 封信`}
                  </span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>

              {/* Peeking Ruled Stationery Preview Sheet + Postage Stamp & 3D Wax Seal */}
              <div
                style={{
                  backgroundImage: isNYMore
                    ? 'repeating-linear-gradient(to bottom, transparent 0px, transparent 25px, rgba(244, 206, 132, 0.12) 25px, rgba(244, 206, 132, 0.12) 26px)'
                    : 'repeating-linear-gradient(to bottom, transparent 0px, transparent 25px, rgba(236, 210, 218, 0.42) 25px, rgba(236, 210, 218, 0.42) 26px)',
                }}
                className={`relative z-10 rounded-2xl border px-4 py-3.5 space-y-2 ${
                  isNYMore
                    ? 'bg-[#141835]/94 border-[#F0CA7E]/30 shadow-[0_8px_18px_-8px_rgba(4,6,22,0.58)]'
                    : 'bg-[#FFFDF9]/92 border-[#F0DCE3] shadow-[0_6px_16px_-8px_rgba(158,62,81,0.12)]'
                }`}
              >
                {featuredLetter ? (
                  <>
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-0.5 min-w-0 flex-1">
                        <p
                          className={`text-[0.6875rem] tabular-nums truncate ${
                            isNYMore ? 'text-[#BEB6DC]' : 'text-[#9A7880]'
                          }`}
                        >
                          来自 {featuredLetter.from} ·{' '}
                          {featuredLetter.unlockDate.split(' · ')[0]}
                          {!featuredLetter.opened ? ' · 待拆火漆' : ' · 已展阅'}
                        </p>
                        <h3
                          className={`typo-label-lg truncate ${
                            isNYMore ? 'text-[#FFF7EA]' : 'text-[#4A3439]'
                          }`}
                        >
                          {featuredLetter.title}
                        </h3>
                      </div>

                      {/* Hand-Drawn Mini Postage Stamp */}
                      <svg
                        width="34"
                        height="40"
                        viewBox="0 0 46 54"
                        fill="none"
                        aria-hidden="true"
                        className="shrink-0 opacity-90 -mt-0.5"
                      >
                        <rect
                          x="3"
                          y="3"
                          width="40"
                          height="48"
                          rx="3"
                          fill={isNYMore ? '#22264C' : '#FFFDF8'}
                          stroke={isNYMore ? '#E8C07A' : '#E8C8D2'}
                          strokeWidth="2"
                          strokeDasharray="3 2.5"
                        />
                        <rect
                          x="7"
                          y="7"
                          width="32"
                          height="32"
                          rx="2"
                          fill={isNYMore ? '#2D2856' : '#FFF2F5'}
                        />
                        <path
                          d="M23 29C23 29 16 24 16 19.5C16 17 18 15 20.5 15C21.8 15 23 16.5 23 16.5C23 16.5 24.2 15 25.5 15C28 15 30 17 30 19.5C30 24 23 29 23 29Z"
                          fill={isNYMore ? '#F8CE78' : '#FF8A9E'}
                        />
                        <text
                          x="23"
                          y="46"
                          textAnchor="middle"
                          fill={isNYMore ? '#FCE0A6' : '#9E3E51'}
                          fontSize="6.5"
                          fontWeight="700"
                          letterSpacing="0.8"
                        >
                          520 POST
                        </text>
                      </svg>
                    </div>

                    <div className="flex items-end justify-between gap-3 pt-0.5">
                      <p
                        className={`text-xs leading-[22px] line-clamp-2 flex-1 ${
                          isNYMore ? 'text-[#DED6F0]' : 'text-[#5E474C]'
                        }`}
                      >
                        {featuredLetter.preview}
                      </p>

                      {/* Tactile 3D Molten Wax Seal Emblem */}
                      <div className="shrink-0 flex items-center gap-1.5 pl-1">
                        <svg
                          width="34"
                          height="34"
                          viewBox="0 0 64 64"
                          fill="none"
                          aria-hidden="true"
                          className="drop-shadow-[0_3px_8px_rgba(229,91,120,0.28)] group-hover:scale-108 transition-transform"
                        >
                          <path
                            d="M32 4C38 4 42 7 47 9C52 11 57 15 59 21C61 27 59 33 59 39C59 45 55 51 50 55C45 59 39 60 32 60C25 60 19 58 14 54C9 50 5 45 5 38C5 31 6 25 8 19C10 13 15 9 20 7C25 5 27 4 32 4Z"
                            fill={isNYMore ? '#C8923B' : '#C9415E'}
                          />
                          <path
                            d="M32 6.5C37.5 6.5 41 9 45.5 11C50 13 54.5 16.5 56.5 22C58.5 27.5 56.5 33 56.5 38.5C56.5 44 53 49.5 48.5 53C44 56.5 38.5 57.5 32 57.5C25.5 57.5 20 55.5 15.5 52C11 48.5 7.5 44 7.5 37.5C7.5 31 8.5 25.5 10.5 20C12.5 14.5 17 11 21.5 9C26 7 27.5 6.5 32 6.5Z"
                            fill={isNYMore ? '#E8BE6F' : '#E55B78'}
                          />
                          <circle
                            cx="32"
                            cy="32"
                            r="18"
                            stroke="#FFF0F3"
                            strokeOpacity="0.65"
                            strokeWidth="1.5"
                          />
                          <path
                            d="M32 41C32 41 22 33.5 22 26.5C22 22.5 25 20 28.5 20C30.5 20 32 22 32 22C32 22 33.5 20 35.5 20C39 20 42 22.5 42 26.5C42 33.5 32 41 32 41Z"
                            fill={isNYMore ? '#261830' : '#FFF0F3'}
                            fillOpacity="0.92"
                          />
                        </svg>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="py-2 flex items-center justify-between gap-3">
                    <p
                      className={`text-xs ${
                        isNYMore ? 'text-[#DED6F0]' : 'text-[#7D636A]'
                      }`}
                    >
                      信箱里还没有书信，提笔写一封火漆慢递吧 ♡
                    </p>
                    <span
                      className={`text-xs font-semibold shrink-0 ${
                        isNYMore ? 'text-[#FCE0A6]' : 'text-[#9E3E51]'
                      }`}
                    >
                      去写信 →
                    </span>
                  </div>
                )}
              </div>
            </motion.button>
          </div>
        );
      })()}

      {/* 5. Clean Marshmallow Switches + Font Size Selector */}
      <section
        aria-label="手账空间偏好开关"
        className="creamy-card p-6 space-y-3"
      >
        <div className="flex items-center justify-between pb-1">
          <h2
            className={`typo-headline-sm ${
              isNYMore ? 'text-[#FFF7EA]' : 'text-[#4A3E3D]'
            }`}
          >
            偏好设置
          </h2>
          <span
            className={`typo-body-sm ${
              isNYMore ? 'text-[#C2B9DF]' : 'text-[#8C7B7A]'
            }`}
          >
            手账显示与提醒
          </span>
        </div>

        {/* In-App Per-Device Font Size Control */}
        <div
          data-testid="font-scale-control"
          className={`rounded-2xl border p-3.5 space-y-2.5 ${
            isNYMore
              ? 'bg-[#141836] border-[#F0CA7E]/32'
              : 'bg-[#FFF9FA] border-[#F5E0E7]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <Type
                className={`w-3.5 h-3.5 shrink-0 ${
                  isNYMore ? 'text-[#F8CE78]' : 'text-[#FF6584]'
                }`}
              />
              <span
                className={`typo-label-lg ${
                  isNYMore ? 'text-[#FFF7EA]' : 'text-[#4A3E3D]'
                }`}
              >
                字体大小
              </span>
              <span
                className={`px-2 py-0.5 rounded-full border text-[0.625rem] font-semibold ${
                  isNYMore
                    ? 'bg-[#FFF3D6]/14 border-[#F0CA7E]/45 text-[#FCE0A6]'
                    : 'bg-[#FFF0F4] border-[#F5D2DC] text-[#9E3E51]'
                }`}
              >
                {activeFontPresetMeta.label}
              </span>
            </div>

            {fontScalePreset !== DEFAULT_FONT_SCALE_PRESET ? (
              <button
                type="button"
                onClick={() => handleChangeFontScale(DEFAULT_FONT_SCALE_PRESET)}
                className={`text-[0.6875rem] underline underline-offset-2 cursor-pointer shrink-0 ${
                  isNYMore
                    ? 'text-[#FCE0A6] hover:text-white'
                    : 'text-[#9E3E51] hover:text-[#E55B78]'
                }`}
              >
                恢复标准
              </button>
            ) : (
              <span
                className={`text-[0.6875rem] shrink-0 ${
                  isNYMore ? 'text-[#BEB6DC]' : 'text-[#9A7880]'
                }`}
              >
                仅对本机生效
              </span>
            )}
          </div>

          {/* Live Preview Strip */}
          <div
            className={`rounded-xl border px-3 py-2 text-center ${
              isNYMore
                ? 'bg-[#1D2144] border-[#F0CA7E]/25'
                : 'bg-[#FFFDF9] border-[#F5E8E0]'
            }`}
          >
            <p
              className={`typo-body-md truncate ${
                isNYMore ? 'text-[#FFF7EA]' : 'text-[#4A3E3D]'
              }`}
            >
              今天也要一起收集温柔的小确幸 ♡
            </p>
          </div>

          {/* 5-Step Segmented Font Scale Picker (120Hz Sliding Pill) */}
          <div
            role="radiogroup"
            aria-label="选择手账字体大小"
            className={`relative grid grid-cols-5 p-1 rounded-2xl border ${
              isNYMore
                ? 'bg-[#171A38] border-[#F0CA7E]/28'
                : 'bg-[#FFF5F7] border-[#F3DCE2]'
            }`}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-1 inset-x-1"
            >
              <div
                style={{
                  transform: `translate3d(${Math.max(
                    0,
                    FONT_SCALE_PRESETS.findIndex((p) => p.id === fontScalePreset)
                  ) * 100}%, 0, 0)`,
                }}
                className="h-full w-1/5 px-0.5 transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)]"
              >
                <div
                  className={`w-full h-full rounded-xl shadow-2xs ${
                    isNYMore
                      ? 'bg-[#F6C86C] border border-[#FFE3A6]'
                      : 'bg-[#FF8A9E]'
                  }`}
                />
              </div>
            </div>

            {FONT_SCALE_PRESETS.map((preset) => {
              const isSelected = fontScalePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  data-testid={`font-scale-${preset.id}`}
                  onClick={() => handleChangeFontScale(preset.id)}
                  className={`relative z-10 py-1.5 px-1 rounded-xl text-center transition-[transform,color] duration-150 cursor-pointer active:scale-95 ${
                    isSelected
                      ? isNYMore
                        ? 'text-[#1D1324] font-semibold'
                        : 'text-white font-semibold'
                      : isNYMore
                      ? 'text-[#D6CEE8] hover:text-white'
                      : 'text-[#6E565A] hover:text-[#4A3E3D]'
                  }`}
                >
                  <span className="block text-[0.6875rem] leading-tight whitespace-nowrap">
                    {preset.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div
          className={`divide-y ${
            isNYMore ? 'divide-[#F0CA7E]/20' : 'divide-[#F5E8E0]'
          }`}
        >
          {SETTING_ITEMS.map((item) => {
            const enabled =
              item.key === 'soundAndHaptics'
                ? config.settings.soundAndHaptics ?? true
                : Boolean(config.settings[item.key]);
            return (
              <div
                key={item.key}
                className="py-3.5 flex items-center justify-between gap-4"
              >
                <span
                  className={`typo-body-md ${
                    isNYMore ? 'text-[#FFF7EA]' : 'text-[#4A3E3D]'
                  }`}
                >
                  {item.title}
                </span>

                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  aria-label={item.title}
                  onClick={() => onToggleSetting(item.key)}
                  className={`w-12 h-6.5 p-1 flex items-center cursor-pointer shrink-0 ${
                    enabled
                      ? 'marshmallow-switch-track-active'
                      : 'marshmallow-switch-track'
                  }`}
                >
                  <span
                    className={`w-4.5 h-4.5 marshmallow-switch-thumb transform ${
                      enabled ? 'translate-x-5.5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Dual-Partner Cloud Sync, Identity Switcher & Private Passcode Card */}
      <section
        aria-label="双人云端同频与身份安全"
        className="creamy-card p-6 space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Cloud
              className={`w-4 h-4 ${
                isNYMore ? 'text-[#F8CE78]' : 'text-[#FF6584]'
              }`}
            />
            <h2
              className={`typo-headline-sm ${
                isNYMore ? 'text-[#FFF7EA]' : 'text-[#4A3E3D]'
              }`}
            >
              双人空间与同频
            </h2>
          </div>

          <span
            className={`px-2.5 py-0.5 rounded-full text-[0.6875rem] font-medium inline-flex items-center gap-1.5 ${
              cloudConnected
                ? 'bg-[#EDF9F2] text-[#2F7D55] border border-[#C6EBDA]'
                : 'bg-[#FFF5F7] text-[#9A7880] border border-[#F3DCE2]'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                cloudConnected ? 'bg-[#3BA76D]' : 'bg-[#D0B4BC]'
              }`}
            />
            <span>
              {cloudConnected
                ? onlineRoles.includes('A') && onlineRoles.includes('B')
                  ? '双人同时在线 💞'
                  : '云端实时同频中'
                : '本地手账模式'}
            </span>
          </span>
        </div>

        {/* Role Selector */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-[#8C7B7A]">
            <span>当前手机身份</span>
            {onUpdatePartnerNames && (
              <button
                type="button"
                onClick={() => setIsEditingNames((v) => !v)}
                className="text-[#9E3E51] font-medium inline-flex items-center gap-1 cursor-pointer"
              >
                <Edit3 className="w-3 h-3" />
                <span>{isEditingNames ? '收起昵称修改' : '修改双方昵称'}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {(['A', 'B'] as const).map((r) => {
              const isMe = myRole === r;
              const label =
                r === 'A' ? config.partnerAName : config.partnerBName;
              const avatar =
                r === 'A' ? config.partnerAAvatar : config.partnerBAvatar;
              return (
                <div
                  key={r}
                  onClick={() => {
                    if (!isMe) {
                      onShowToast?.(
                        `📱 本手机已绑定你的专属身份「${
                          myRole === 'A'
                            ? config.partnerAName
                            : config.partnerBName
                        }」，无法切换为 TA 的账号哦 ♡`
                      );
                    }
                  }}
                  className={`rounded-2xl p-2.5 border flex items-center justify-between gap-1.5 transition-[background-color,border-color,opacity] duration-150 ${
                    isMe
                      ? 'bg-[#FFF0F4] border-[#E5738A] shadow-2xs'
                      : 'bg-[#FFFDF9] border-[#F3DCE2] opacity-85 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <div className="relative w-9 h-9 rounded-full border border-white overflow-hidden shrink-0 bg-[#FFF5F7]">
                      <PartnerAvatarSVG
                        role={r}
                        size={36}
                        avatarUrl={avatar}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#4A3E3D] truncate">
                        {isMe ? `我是 ${label}` : `TA 是 ${label}`}
                      </div>
                      <div className="text-[0.625rem] text-[#9A7880]">
                        {isMe ? '本机绑定 ✓' : '对方视角 🔒'}
                      </div>
                    </div>
                  </div>

                  {onOpenAvatarPicker && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenAvatarPicker(r);
                      }}
                      title={`更换 ${label} 的头像`}
                      aria-label={`更换 ${label} 的头像`}
                      className="w-7 h-7 rounded-full bg-white/95 hover:bg-[#FFEBF0] border border-[#FAD2DC] text-[#9E3E51] flex items-center justify-center shrink-0 active:scale-90 transition-transform cursor-pointer shadow-2xs"
                    >
                      <Camera className="w-3.5 h-3.5 text-[#FF6584]" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {onResetDeviceBinding && (
            <div className="pt-1.5 flex items-center justify-between text-[0.6875rem] text-[#9A7880] px-1">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#7BC496]" />
                <span>一机一号 · 已启用设备专属绑定保护</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      '确定要解除这台手机的专属身份绑定吗？解除后需重新选择并绑定身份。'
                    )
                  ) {
                    onResetDeviceBinding();
                  }
                }}
                className="text-[#9E3E51] underline underline-offset-2 hover:text-[#E55B78] cursor-pointer"
              >
                换机/重新绑定
              </button>
            </div>
          )}
        </div>

        {onUpdatePartnerNames && (
          <SmoothCollapse open={isEditingNames} unmountOnExit durationMs={220}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const cleanA = draftNameA.trim() || config.partnerAName;
                const cleanB = draftNameB.trim() || config.partnerBName;
                onUpdatePartnerNames(cleanA, cleanB);
                setIsEditingNames(false);
              }}
              className="rounded-2xl bg-[#FFFDF9] border border-[#F3DCE2] p-3.5 space-y-2.5"
            >
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  maxLength={12}
                  value={draftNameA}
                  onChange={(e) => setDraftNameA(e.target.value)}
                  placeholder="伴侣 A 昵称"
                  className="px-3 py-2 rounded-xl bg-white border border-[#F3DCE2] text-xs text-[#4A3E3D] focus:outline-none focus:border-[#E5738A]"
                />
                <input
                  type="text"
                  maxLength={12}
                  value={draftNameB}
                  onChange={(e) => setDraftNameB(e.target.value)}
                  placeholder="伴侣 B 昵称"
                  className="px-3 py-2 rounded-xl bg-white border border-[#F3DCE2] text-xs text-[#4A3E3D] focus:outline-none focus:border-[#E5738A]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-[#FF8A9E] text-white text-xs font-semibold cursor-pointer active:scale-[0.98] transition-transform"
              >
                保存双人专属昵称 ♡
              </button>
            </form>
          </SmoothCollapse>
        )}

        {/* Cloud Passcode & Lock Actions */}
        {onChangePasscode && (
          <div className="pt-2 border-t border-[#F5E8E0] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsChangingCode((v) => !v);
                  setCodeMsg('');
                }}
                className="text-xs font-medium text-[#8E4356] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5 text-[#FF6584]" />
                <span>{isChangingCode ? '收起暗号设置' : '修改专属恋爱暗号'}</span>
              </button>

              {onLockSpace && (
                <button
                  type="button"
                  onClick={onLockSpace}
                  className="px-3 py-1.5 rounded-full bg-[#FFF5F7] border border-[#F3DCE2] text-xs text-[#8E4356] inline-flex items-center gap-1 cursor-pointer hover:bg-[#FFE8EE]"
                >
                  <Lock className="w-3 h-3" />
                  <span>锁定手账</span>
                </button>
              )}
            </div>

            <SmoothCollapse open={isChangingCode} unmountOnExit durationMs={220}>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setCodeMsg('');
                  const res = await onChangePasscode(oldCode, newCode);
                  if (res.ok) {
                    setOldCode('');
                    setNewCode('');
                    setIsChangingCode(false);
                  } else {
                    setCodeMsg(res.error || '修改失败，请重试');
                  }
                }}
                className="rounded-2xl bg-[#FFFDF9] border border-[#F3DCE2] p-3.5 space-y-2.5"
              >
                <input
                  type="password"
                  value={oldCode}
                  onChange={(e) => setOldCode(e.target.value)}
                  placeholder="输入当前暗号"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#F3DCE2] text-xs text-[#4A3E3D] focus:outline-none focus:border-[#E5738A]"
                />
                <input
                  type="password"
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  placeholder="设置新的专属暗号（4～32 位）"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#F3DCE2] text-xs text-[#4A3E3D] focus:outline-none focus:border-[#E5738A]"
                />
                {codeMsg && (
                  <p className="text-[0.6875rem] text-[#C9415E]">{codeMsg}</p>
                )}
                <button
                  type="submit"
                  className="w-full py-2 rounded-xl bg-[#E55B78] text-white text-xs font-semibold cursor-pointer active:scale-[0.98] transition-transform"
                >
                  确认更新暗号并刷新加密锁
                </button>
              </form>
            </SmoothCollapse>
          </div>
        )}
      </section>

      {/* 7. App System & About Section (独立分栏，不挤在双人同频空间里) */}
      <section
        aria-label="手账系统与关于"
        className="creamy-card p-5 space-y-3.5"
      >
        <div className="flex items-center gap-2">
          <Smartphone className="w-4 h-4 text-[#FF6584]" />
          <h2 className="typo-headline-sm text-[#4A3E3D]">系统与关于</h2>
        </div>

        {/* App Version Info & In-App Update Modal Trigger */}
        <div
          onClick={onCheckAppVersion}
          className="flex items-center justify-between gap-2 p-3.5 rounded-2xl bg-[#FFF8FA] border border-[#F5E0E7] cursor-pointer hover:bg-[#FFF3F6] active:scale-[0.99] transition-[transform,background-color] duration-150"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#FFF0F4] border border-[#FAD6E1] flex items-center justify-center text-[#E55B78] shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-[#4A3E3D]">
                  方糖小馆版本
                </span>
                <span className="px-1.5 py-0.2 rounded-md bg-[#FFF0F3] text-[0.625rem] font-bold text-[#D64572] border border-[#FFD6E3]">
                  v{currentVersionName || '1.7.2'}
                </span>
              </div>
              <p className="text-[0.6875rem] text-[#9A7D84] truncate">
                点击查看最新版本及更新亮点
              </p>
            </div>
          </div>

          {onCheckAppVersion && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onCheckAppVersion();
              }}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#FF8A9E] to-[#FF6584] hover:from-[#FF7890] hover:to-[#FF5475] active:scale-95 text-white text-xs font-semibold shrink-0 cursor-pointer shadow-2xs flex items-center gap-1 transition-transform"
            >
              <Sparkles className="w-3 h-3 text-white" />
              <span>检查更新</span>
            </button>
          )}
        </div>

        <BackgroundKeepAliveRow myRole={myRole} />

        {/* T33: Export Handbook ZIP Archive */}
        <button
          type="button"
          disabled={isExportingZip}
          onClick={async () => {
            if (isExportingZip) return;
            if (
              !window.confirm(
                '确定要导出双人手账的全部数据吗？\n\n将生成包含所有回忆原图照片、语音贴纸、完整聊天记录、恋爱清单与日记的 ZIP 归档压缩包。请妥善保存在私密空间 ♡'
              )
            ) {
              return;
            }
            const dateStr = new Date().toISOString().slice(0, 10);
            const fileName = `creamy-handbook-${dateStr}.zip`;
            const exportApiUrl = getApiUrl('/api/export');
            const token = getAuthToken();

            setIsExportingZip(true);
            onShowToast?.('正在打包你们的手账归档，请稍候 ♡');
            try {
              if (isNativeApp()) {
                const nativeRes = await downloadArchiveNative({
                  url: exportApiUrl,
                  token,
                  fileName,
                });
                if (nativeRes.ok) {
                  onShowToast?.(
                    '已将手账归档压缩包保存到手机「下载 / 方糖小馆」♡'
                  );
                  return;
                }
                if (nativeRes.supported) {
                  onShowToast?.(
                    nativeRes.error || '导出手账压缩包失败，请检查网络或重新解锁'
                  );
                  return;
                }
                // Older APK fallback: launch external browser with query token
                const browserUrl = token
                  ? `${exportApiUrl}?token=${encodeURIComponent(token)}`
                  : exportApiUrl;
                await openSystemBrowser(browserUrl);
                onShowToast?.('已调用系统浏览器下载手账归档 ✨');
                return;
              }

              const res = await fetch(exportApiUrl, {
                method: 'GET',
                credentials: 'include',
                headers: getAuthHeaders(),
              });
              if (!res.ok) {
                const errJson = await res.json().catch(() => null);
                throw new Error(
                  errJson?.error || `导出失败 (${res.status})，请先确认已解锁空间`
                );
              }
              const zipBlob = await res.blob();
              const objectUrl = URL.createObjectURL(zipBlob);
              const link = document.createElement('a');
              link.href = objectUrl;
              link.download = fileName;
              link.style.display = 'none';
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              window.setTimeout(() => URL.revokeObjectURL(objectUrl), 15_000);
              onShowToast?.('手账归档压缩包已开始下载 ♡');
            } catch (err) {
              onShowToast?.(
                err instanceof Error ? err.message : '打包或下载手账失败，请重试'
              );
            } finally {
              setIsExportingZip(false);
            }
          }}
          className="w-full py-2.5 px-3.5 rounded-2xl bg-[#FFF5F7] border border-[#F3DCE2] text-xs font-semibold text-[#8E4356] inline-flex items-center justify-center gap-2 cursor-pointer hover:bg-[#FFEBF0] transition-colors shadow-2xs disabled:opacity-60"
        >
          {isExportingZip ? (
            <Loader2 className="w-3.5 h-3.5 text-[#FF6584] animate-spin" />
          ) : (
            <Download className="w-3.5 h-3.5 text-[#FF6584]" />
          )}
          <span>
            {isExportingZip
              ? '正在打包并导出手账归档…'
              : '导出我们的手账（含照片/语音/日记/聊天归档）'}
          </span>
        </button>

        <div className="flex items-center justify-center gap-1.5 text-[0.6875rem] text-[#B099A0] pt-0.5">
          <span>方糖小馆 · 专属于两人的治愈恋爱空间</span>
        </div>
      </section>
    </div>
  );
});

