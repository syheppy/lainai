import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus, Send, Trash2, X } from 'lucide-react';
import {
  LetterPaperTheme,
  LoveLetterItem,
  WaxSealStyle,
} from '../../types/creamy';
import { getTodayDateString } from '../../utils/creamyLogic';
import {
  playPageTurnSound,
  playStampPressSound,
} from '../../utils/creamySoundAndPhoto';
import { useLongPressTrigger } from './ConfirmDeleteModal';

const WAX_SEAL_CATALOG: Array<{
  id: WaxSealStyle;
  name: string;
  shortLabel: string;
  primaryColor: string;
  rimColor: string;
  accentColor: string;
}> = [
  {
    id: 'strawberry',
    name: '草莓甜心蜡印',
    shortLabel: '草莓蜡',
    primaryColor: '#E55B78',
    rimColor: '#C9415E',
    accentColor: '#FFF0F3',
  },
  {
    id: 'rose_gold',
    name: '鎏金玫瑰蜡印',
    shortLabel: '鎏金玫',
    primaryColor: '#D47A6A',
    rimColor: '#B55B4C',
    accentColor: '#FFECCC',
  },
  {
    id: 'laurel_apricot',
    name: '杏仁月桂蜡印',
    shortLabel: '杏仁桂',
    primaryColor: '#E09F5A',
    rimColor: '#C27E38',
    accentColor: '#FFFDF8',
  },
  {
    id: 'starlight',
    name: '星芒暮紫蜡印',
    shortLabel: '星芒印',
    primaryColor: '#8E7AB5',
    rimColor: '#6E5A96',
    accentColor: '#FFECCC',
  },
];

const PAPER_THEME_CATALOG: Array<{
  id: LetterPaperTheme;
  name: string;
  shortLabel: string;
  bgGradient: string;
  lineColor: string;
  borderColor: string;
  headerColor: string;
  swatchColor: string;
}> = [
  {
    id: 'cream_ruled',
    name: '暖白横线笺',
    shortLabel: '暖白笺',
    bgGradient: 'linear-gradient(180deg, #FFFDF9 0%, #FFF9F2 100%)',
    lineColor: 'rgba(229, 206, 194, 0.55)',
    borderColor: '#EFE0D6',
    headerColor: '#9E3E51',
    swatchColor: '#FFFDF8',
  },
  {
    id: 'sakura_petal',
    name: '樱花落瓣笺',
    shortLabel: '樱花笺',
    bgGradient: 'linear-gradient(180deg, #FFF7F9 0%, #FFF0F4 100%)',
    lineColor: 'rgba(240, 192, 206, 0.52)',
    borderColor: '#F3D5DF',
    headerColor: '#B84A64',
    swatchColor: '#FFE4EC',
  },
  {
    id: 'vintage_parchment',
    name: '复古羊皮笺',
    shortLabel: '羊皮笺',
    bgGradient: 'linear-gradient(180deg, #FDF6EC 0%, #F9ECDA 100%)',
    lineColor: 'rgba(214, 186, 150, 0.5)',
    borderColor: '#EBD8BE',
    headerColor: '#8C583A',
    swatchColor: '#FDE8C8',
  },
  {
    id: 'twilight_star',
    name: '暮色星夜笺',
    shortLabel: '星夜笺',
    bgGradient: 'linear-gradient(180deg, #F9F6FC 0%, #F2ECF9 100%)',
    lineColor: 'rgba(196, 182, 222, 0.48)',
    borderColor: '#E2D8F0',
    headerColor: '#6A568E',
    swatchColor: '#EAE2F8',
  },
];

const WaxSealBadgeSVG: React.FC<{
  styleId?: WaxSealStyle;
  size?: number;
}> = ({ styleId = 'strawberry', size = 54 }) => {
  const meta =
    WAX_SEAL_CATALOG.find((s) => s.id === styleId) || WAX_SEAL_CATALOG[0];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="drop-shadow-[0_4px_10px_rgba(158,62,81,0.24)] select-none"
    >
      {/* Organic Molten Wax Outer Rim */}
      <path
        d="M32 4C38 4 42 7 47 9C52 11 57 15 59 21C61 27 59 33 59 39C59 45 55 51 50 55C45 59 39 60 32 60C25 60 19 58 14 54C9 50 5 45 5 38C5 31 6 25 8 19C10 13 15 9 20 7C25 5 27 4 32 4Z"
        fill={meta.rimColor}
      />
      <path
        d="M32 6.5C37.5 6.5 41 9 45.5 11C50 13 54.5 16.5 56.5 22C58.5 27.5 56.5 33 56.5 38.5C56.5 44 53 49.5 48.5 53C44 56.5 38.5 57.5 32 57.5C25.5 57.5 20 55.5 15.5 52C11 48.5 7.5 44 7.5 37.5C7.5 31 8.5 25.5 10.5 20C12.5 14.5 17 11 21.5 9C26 7 27.5 6.5 32 6.5Z"
        fill={meta.primaryColor}
      />
      {/* Embossed Inner Wax Ring */}
      <circle
        cx="32"
        cy="32"
        r="18.5"
        stroke={meta.accentColor}
        strokeOpacity="0.65"
        strokeWidth="1.6"
        strokeDasharray={styleId === 'laurel_apricot' ? '4 2' : undefined}
      />
      {/* Wax Specular Highlight */}
      <path
        d="M18 18C22 14 27 12.5 33 12.5"
        stroke="#FFFFFF"
        strokeOpacity="0.45"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Center Embossed Motif */}
      {styleId === 'strawberry' && (
        <path
          d="M32 41C32 41 22 33.5 22 26.5C22 22.5 25 20 28.5 20C30.5 20 32 22 32 22C32 22 33.5 20 35.5 20C39 20 42 22.5 42 26.5C42 33.5 32 41 32 41Z"
          fill={meta.accentColor}
          fillOpacity="0.92"
        />
      )}
      {styleId === 'rose_gold' && (
        <g>
          <circle
            cx="32"
            cy="32"
            r="7"
            stroke={meta.accentColor}
            strokeWidth="2"
          />
          <path
            d="M32 21C35 24 38 24 41 27C38 30 38 34 32 39C26 34 26 30 23 27C26 24 29 24 32 21Z"
            stroke={meta.accentColor}
            strokeWidth="1.8"
            fill={meta.accentColor}
            fillOpacity="0.25"
          />
        </g>
      )}
      {styleId === 'laurel_apricot' && (
        <g>
          <path
            d="M24 37C21 32 22 25 27 21"
            stroke={meta.accentColor}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M40 37C43 32 42 25 37 21"
            stroke={meta.accentColor}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M32 37C32 37 26 32 26 27.5C26 25 28 23.5 30 23.5C31.2 23.5 32 24.8 32 24.8C32 24.8 32.8 23.5 34 23.5C36 23.5 38 25 38 27.5C38 32 32 37 32 37Z"
            fill={meta.accentColor}
          />
        </g>
      )}
      {styleId === 'starlight' && (
        <path
          d="M32 19L35.2 27.8L44 31L35.2 34.2L32 43L28.8 34.2L20 31L28.8 27.8L32 19Z"
          fill={meta.accentColor}
        />
      )}
    </svg>
  );
};

const EnvelopePostageStampSVG: React.FC = () => (
  <svg
    width="46"
    height="54"
    viewBox="0 0 46 54"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className="shrink-0 opacity-90"
  >
    <rect
      x="3"
      y="3"
      width="40"
      height="48"
      rx="3"
      fill="#FFFDF8"
      stroke="#E8C8D2"
      strokeWidth="2"
      strokeDasharray="3 2.5"
    />
    <rect x="7" y="7" width="32" height="32" rx="2" fill="#FFF2F5" />
    <path
      d="M23 29C23 29 16 24 16 19.5C16 17 18 15 20.5 15C21.8 15 23 16.5 23 16.5C23 16.5 24.2 15 25.5 15C28 15 30 17 30 19.5C30 24 23 29 23 29Z"
      fill="#FF8A9E"
    />
    <text
      x="23"
      y="46"
      textAnchor="middle"
      fill="#9E3E51"
      fontSize="6.5"
      fontWeight="700"
      letterSpacing="0.8"
    >
      520 POST
    </text>
  </svg>
);

const LETTER_SWIPE_DELETE_THRESHOLD = -68;

function getDaysUntilScheduled(scheduledDate?: string, todayStr?: string): number {
  if (!scheduledDate) return 0;
  const nowStr = todayStr || getTodayDateString();
  if (scheduledDate <= nowStr) return 0;
  const t1 = new Date(`${nowStr}T00:00:00`).getTime();
  const t2 = new Date(`${scheduledDate}T00:00:00`).getTime();
  if (Number.isNaN(t1) || Number.isNaN(t2)) return 0;
  return Math.max(0, Math.ceil((t2 - t1) / (1000 * 60 * 60 * 24)));
}

export const LoveLettersSecondaryView: React.FC<{
  letters: LoveLetterItem[];
  onBack: () => void;
  onUnlockLetter: (id: string) => void;
  onAddLetter: (letter: {
    from: string;
    title: string;
    preview: string;
    unlockDate: string;
    opened?: boolean;
    waxSeal?: WaxSealStyle;
    paperTheme?: LetterPaperTheme;
    scheduledDate?: string;
  }) => void;
  onDeleteLetter?: (id: string) => void;
  senderName?: string;
}> = ({
  letters,
  onBack,
  onUnlockLetter,
  onAddLetter,
  onDeleteLetter,
  senderName = '小糯',
}) => {
  const todayStr = getTodayDateString();
  const [filterMode, setFilterMode] = useState<'all' | 'sealed' | 'opened'>(
    'all'
  );

  // Reader & Unsealing Stage state
  const [activeLetterId, setActiveLetterId] = useState<string | null>(null);
  const [isCrackingSeal, setIsCrackingSeal] = useState<boolean>(false);
  const [isSheetExtracted, setIsSheetExtracted] = useState<boolean>(false);

  // Left-swipe & Delete Confirmation state
  const [swipedLetterId, setSwipedLetterId] = useState<string | null>(null);
  const [isManaging, setIsManaging] = useState<boolean>(false);
  const [pendingDeleteLetter, setPendingDeleteLetter] =
    useState<LoveLetterItem | null>(null);

  const { bindLongPress, wasLongPressed } = useLongPressTrigger<LoveLetterItem>(
    (letter) => {
      if (onDeleteLetter) setPendingDeleteLetter(letter);
    }
  );

  // Immersive Write Letter Modal state
  const [isWriteModalOpen, setIsWriteModalOpen] = useState<boolean>(false);
  const from = senderName;
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedWaxSeal, setSelectedWaxSeal] =
    useState<WaxSealStyle>('strawberry');
  const [selectedPaperTheme, setSelectedPaperTheme] =
    useState<LetterPaperTheme>('cream_ruled');
  const [deliveryMode, setDeliveryMode] = useState<'instant' | 'scheduled'>(
    'instant'
  );
  const [scheduledDate, setScheduledDate] = useState<string>('');
  const [writeError, setWriteError] = useState<string>('');

  const activeLetter =
    letters.find((l) => l.id === activeLetterId) || null;

  const filteredLetters = letters.filter((l) => {
    if (filterMode === 'sealed') return !l.opened;
    if (filterMode === 'opened') return l.opened;
    return true;
  });

  const sealedCount = letters.filter((l) => !l.opened).length;
  const openedCount = letters.filter((l) => l.opened).length;

  const handleOpenEnvelopeCard = (letter: LoveLetterItem) => {
    if (wasLongPressed()) return;
    if (swipedLetterId === letter.id) {
      setSwipedLetterId(null);
      return;
    }
    if (isManaging && onDeleteLetter) {
      setPendingDeleteLetter(letter);
      return;
    }
    setSwipedLetterId(null);
    setActiveLetterId(letter.id);
    setIsCrackingSeal(false);
    if (letter.opened) {
      playPageTurnSound();
      setIsSheetExtracted(true);
    } else {
      setIsSheetExtracted(false);
    }
  };

  const handleCrackWaxSeal = () => {
    if (!activeLetter || isCrackingSeal) return;
    setIsCrackingSeal(true);
    playStampPressSound();
    window.setTimeout(() => {
      onUnlockLetter(activeLetter.id);
      setIsCrackingSeal(false);
      setIsSheetExtracted(true);
    }, 520);
  };

  const handleCloseReaderModal = () => {
    setActiveLetterId(null);
    setIsCrackingSeal(false);
    setIsSheetExtracted(false);
  };

  const handleConfirmDeleteLetter = () => {
    if (!pendingDeleteLetter) return;
    onDeleteLetter?.(pendingDeleteLetter.id);
    if (activeLetterId === pendingDeleteLetter.id) {
      handleCloseReaderModal();
    }
    setPendingDeleteLetter(null);
    setSwipedLetterId(null);
  };

  const handleSendLetter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setWriteError('请先为这封信写个标题吧 ♡');
      return;
    }
    if (!content.trim()) {
      setWriteError('在信纸上写下你想对 TA 说的话吧 ♡');
      return;
    }
    const isScheduled =
      deliveryMode === 'scheduled' && Boolean(scheduledDate.trim());
    const formattedUnlockLabel = isScheduled
      ? `${scheduledDate.replace(/-/g, '.')} · 慢递待拆`
      : `${todayStr.replace(/-/g, '.')} · 待拆火漆`;

    onAddLetter({
      from,
      title: title.trim(),
      preview: content.trim(),
      unlockDate: formattedUnlockLabel,
      opened: false,
      waxSeal: selectedWaxSeal,
      paperTheme: selectedPaperTheme,
      ...(isScheduled ? { scheduledDate } : {}),
    });

    setTitle('');
    setContent('');
    setScheduledDate('');
    setDeliveryMode('instant');
    setWriteError('');
    setIsWriteModalOpen(false);
  };

  const currentComposePaper =
    PAPER_THEME_CATALOG.find((p) => p.id === selectedPaperTheme) ||
    PAPER_THEME_CATALOG[0];

  return (
    <div aria-label="时光信箱二级页面" className="space-y-5 pb-8 relative">
      {/* Top Action Bar: Segmented Filter Tabs + Write Letter CTA */}
      <div className="flex items-center justify-between gap-2.5">
        <div
          role="tablist"
          aria-label="信箱书信筛选"
          className="relative grid grid-cols-3 p-1 rounded-2xl bg-[#FFF6F8] border border-[#F3DCE2] flex-1"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-1 inset-x-1"
          >
            <div
              style={{
                transform: `translate3d(${
                  (filterMode === 'all' ? 0 : filterMode === 'sealed' ? 1 : 2) *
                  100
                }%, 0, 0)`,
              }}
              className="h-full w-1/3 px-0.5 transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)]"
            >
              <div className="w-full h-full rounded-xl bg-[#FFFDF8] shadow-2xs border border-[#F2D5DD]" />
            </div>
          </div>

          {(
            [
              { id: 'all', label: `全部 (${letters.length})` },
              { id: 'sealed', label: `待拆 (${sealedCount})` },
              { id: 'opened', label: `已展信 (${openedCount})` },
            ] as const
          ).map((tab) => {
            const active = filterMode === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setFilterMode(tab.id)}
                className={`relative z-10 min-h-[36px] px-2.5 py-1 rounded-xl text-xs transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                  active
                    ? 'text-[#9E3E51] font-semibold'
                    : 'text-[#8C7B7A] hover:text-[#4A3E3D]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onDeleteLetter && letters.length > 0 && (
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
            data-testid="open-write-letter-modal-btn"
            onClick={() => {
              setWriteError('');
              setIsWriteModalOpen(true);
            }}
            className="px-3.5 py-2 min-h-[40px] rounded-full bg-[#FF8A9E] hover:bg-[#FF738B] text-white typo-label-md flex items-center gap-1.5 cursor-pointer shadow-2xs active:scale-95 transition-all whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>提笔写信</span>
          </button>
        </div>
      </div>

      {/* Tactile Wax-Sealed Envelope Gallery */}
      {filteredLetters.length === 0 ? (
        <div className="rounded-3xl bg-[#FFFDF9] border border-[#F3DCE2] p-8 text-center space-y-3">
          <p className="typo-body-md text-[#8C7B7A]">
            当前分类下还没有书信，提笔给 TA 寄一封火漆慢递吧 ♡
          </p>
          <button
            type="button"
            onClick={() => setIsWriteModalOpen(true)}
            className="btn-love-primary px-5 py-2.5 min-h-[42px] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>写一封时光信</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredLetters.map((letter) => {
            const isSwiped = swipedLetterId === letter.id;
            const daysRemaining = getDaysUntilScheduled(
              letter.scheduledDate,
              todayStr
            );
            const paperMeta =
              PAPER_THEME_CATALOG.find((p) => p.id === letter.paperTheme) ||
              PAPER_THEME_CATALOG[0];

            return (
              <div
                key={letter.id}
                className="relative rounded-[28px] overflow-hidden select-none"
              >
                {/* Background Delete Action Revealed on Left Swipe */}
                <div
                  aria-hidden={!isSwiped}
                  className="absolute inset-y-0 right-0 w-24 bg-[#FFE4EA] border border-[#F5C2CE] rounded-r-[28px] flex items-center justify-center"
                >
                  <button
                    type="button"
                    aria-label={`删除信件「${letter.title}」`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setPendingDeleteLetter(letter);
                    }}
                    className="w-full h-full flex flex-col items-center justify-center gap-1 text-[#B83B56] text-xs font-semibold cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                    <span>删除</span>
                  </button>
                </div>

                {/* Tactile Envelope Card Surface */}
                <motion.article
                  data-testid={`letter-card-${letter.id}`}
                  data-no-swipe-back={isSwiped ? 'true' : undefined}
                  {...(onDeleteLetter ? bindLongPress(letter) : {})}
                  drag="x"
                  dragConstraints={{ left: -84, right: 0 }}
                  dragElastic={0.12}
                  animate={{ x: isSwiped ? -76 : 0 }}
                  onDragEnd={(_, info) => {
                    if (info.offset.x <= LETTER_SWIPE_DELETE_THRESHOLD) {
                      setSwipedLetterId(letter.id);
                      setPendingDeleteLetter(letter);
                    } else if (info.offset.x < -32) {
                      setSwipedLetterId(letter.id);
                    } else {
                      setSwipedLetterId(null);
                    }
                  }}
                  onClick={() => handleOpenEnvelopeCard(letter)}
                  whileHover={{ y: -2 }}
                  style={{
                    background: letter.opened
                      ? paperMeta.bgGradient
                      : 'linear-gradient(165deg, #FFFDF9 0%, #FFF5F8 58%, #FCECF0 100%)',
                    boxShadow:
                      '0 12px 28px -12px rgba(158, 62, 81, 0.15), 0 2px 6px -1px rgba(74, 62, 61, 0.04)',
                  }}
                  className="relative rounded-[28px] border border-[#EFE0D8] p-5 cursor-pointer overflow-hidden transition-shadow"
                >
                  {/* Decorative Envelope V-Flap Crease Lines SVG */}
                  <svg
                    viewBox="0 0 400 130"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 w-full h-28 opacity-75"
                  >
                    <path
                      d="M0 0L200 88L400 0"
                      fill={letter.opened ? 'none' : 'rgba(255, 240, 244, 0.55)'}
                      stroke="#EED6DF"
                      strokeWidth="1.6"
                    />
                    <path
                      d="M0 130L148 65M400 130L252 65"
                      stroke="#F3E2E7"
                      strokeWidth="1.2"
                      strokeDasharray="4 4"
                    />
                  </svg>

                  {/* Top Row: Unboxed Sender Metadata + Hand-Drawn Postage Stamp */}
                  <div className="relative z-10 flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-xs text-[#8E4356]">
                        <span className="font-semibold">来自 {letter.from}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#9A7A82] tabular-nums truncate">
                          {letter.unlockDate}
                        </span>
                      </div>

                      <h2 className="typo-headline-sm text-[#4A3439] tracking-wide truncate pt-0.5">
                        {letter.title}
                      </h2>

                      {daysRemaining > 0 && !letter.opened && (
                        <p className="text-[0.6875rem] text-[#B85D73] tabular-nums">
                          时光慢递途中 · 距约定开启还有 {daysRemaining} 天
                        </p>
                      )}
                    </div>

                    <div className="flex items-start gap-1.5 shrink-0">
                      <EnvelopePostageStampSVG />
                      {isManaging && onDeleteLetter && (
                        <button
                          type="button"
                          data-testid={`delete-letter-btn-${letter.id}`}
                          aria-label={`移除信件「${letter.title}」`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setPendingDeleteLetter(letter);
                          }}
                          className="w-6 h-6 rounded-full bg-[#FFF0F3] border border-[#F5C2CE] text-[#D9536F] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Envelope Center / Bottom Stage: Peeking Ruled Paper (Opened) vs 3D Wax Seal (Sealed) */}
                  {letter.opened ? (
                    <div className="relative z-10 mt-3.5 pt-3 border-t border-dashed border-[#ECD8DF] space-y-2">
                      <p className="text-xs text-[#5E474C] leading-relaxed line-clamp-2">
                        {letter.preview}
                      </p>
                      <div className="flex items-center justify-between text-[0.6875rem] text-[#9E3E51] pt-0.5">
                        <span className="text-[#A88E95]">
                          {paperMeta.name} · 已拆封
                        </span>
                        <span className="font-semibold">轻触抽拉展信 →</span>
                      </div>
                    </div>
                  ) : (
                    <div className="relative z-10 mt-4 pt-2 flex items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <p className="text-xs font-medium text-[#8E4356]">
                          火漆完好封存中
                        </p>
                        <p className="text-[0.6875rem] text-[#A68991]">
                          轻触火漆印章拆开阅读全文
                        </p>
                      </div>

                      <button
                        type="button"
                        data-testid={`quick-unseal-btn-${letter.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveLetterId(letter.id);
                          setIsSheetExtracted(false);
                        }}
                        className="group relative flex items-center gap-2 pr-1 cursor-pointer active:scale-95 transition-transform"
                      >
                        <WaxSealBadgeSVG
                          styleId={letter.waxSeal}
                          size={48}
                        />
                      </button>
                    </div>
                  )}
                </motion.article>
              </div>
            );
          })}
        </div>
      )}

      {/* =====================================================================
       * Modal 1: Envelope Flap-Opening & Ruled Stationery Extraction Reader
       * =================================================================== */}
      <AnimatePresence>
        {activeLetter && (
          <motion.div
            key="letter-reader-backdrop"
            data-testid="letter-reader-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseReaderModal}
            className="fixed inset-0 z-50 bg-[#3B282D]/50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.96 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[400px] max-h-[86vh] overflow-y-auto no-scrollbar rounded-[32px]"
            >
              {!activeLetter.opened && !isSheetExtracted ? (
                /* Stage A: Sealed Tactile Envelope Waiting for Wax Seal Tap */
                <div
                  className="relative rounded-[32px] p-6 border border-[#F2D8E0] text-center space-y-6 overflow-hidden"
                  style={{
                    background:
                      'linear-gradient(170deg, #FFFDF9 0%, #FFF3F6 55%, #FCE6EC 100%)',
                    boxShadow: '0 24px 48px -12px rgba(74, 42, 52, 0.32)',
                  }}
                >
                  {/* Top Envelope Flap Triangle SVG */}
                  <svg
                    viewBox="0 0 400 150"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 w-full h-36"
                  >
                    <path
                      d="M0 0L200 128L400 0Z"
                      fill="#FFE8EE"
                      fillOpacity="0.7"
                      stroke="#EBCAD4"
                      strokeWidth="2"
                    />
                  </svg>

                  <div className="relative z-10 flex items-center justify-between text-xs text-[#8E4356]">
                    <span>来自 {activeLetter.from} 的火漆信</span>
                    <div className="flex items-center gap-1.5">
                      {onDeleteLetter && (
                        <button
                          type="button"
                          onClick={() => setPendingDeleteLetter(activeLetter)}
                          aria-label="移出这封信"
                          className="w-8 h-8 rounded-full bg-[#FFFDF8]/70 border border-[#F3DCE2] flex items-center justify-center text-[#B89CA3] hover:text-[#D9536F] cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleCloseReaderModal}
                        aria-label="关闭信封预览"
                        className="w-8 h-8 rounded-full bg-[#FFFDF8]/90 border border-[#F3DCE2] flex items-center justify-center text-[#8C7B7A] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="relative z-10 pt-6 pb-2 space-y-2">
                    <h3 className="typo-headline-md text-[#4A3439]">
                      {activeLetter.title}
                    </h3>
                    <p className="text-xs text-[#9A7A82] tabular-nums">
                      {activeLetter.unlockDate}
                    </p>
                  </div>

                  {/* Interactive 3D Wax Seal Button with Cracking Animation */}
                  <div className="relative z-10 py-4 flex flex-col items-center justify-center gap-3">
                    <motion.button
                      type="button"
                      data-testid="unseal-wax-btn"
                      onClick={handleCrackWaxSeal}
                      animate={
                        isCrackingSeal
                          ? {
                              scale: [1, 1.18, 0.82, 1.35, 0],
                              rotate: [0, -8, 10, -4, 0],
                              opacity: [1, 1, 0.9, 0.4, 0],
                            }
                          : { scale: [1, 1.04, 1] }
                      }
                      transition={
                        isCrackingSeal
                          ? { duration: 0.48, ease: 'easeInOut' }
                          : { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }
                      }
                      className="relative w-22 h-22 rounded-full flex items-center justify-center cursor-pointer focus:outline-none"
                    >
                      <WaxSealBadgeSVG
                        styleId={activeLetter.waxSeal}
                        size={78}
                      />
                    </motion.button>

                    <p className="text-xs font-medium text-[#9E3E51]">
                      {isCrackingSeal
                        ? '火漆印章正在融化开启...'
                        : '轻触中央火漆印章 · 拆封抽拉信笺'}
                    </p>
                  </div>
                </div>
              ) : (
                /* Stage B: Extracted Ruled Stationery Sheet Reader */
                (() => {
                  const sheetTheme =
                    PAPER_THEME_CATALOG.find(
                      (p) => p.id === activeLetter.paperTheme
                    ) || PAPER_THEME_CATALOG[0];

                  return (
                    <motion.article
                      key="extracted-sheet"
                      data-testid="extracted-letter-sheet"
                      initial={{ opacity: 0, y: 42 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                      style={{
                        background: sheetTheme.bgGradient,
                        borderColor: sheetTheme.borderColor,
                        boxShadow: '0 24px 48px -12px rgba(74, 42, 52, 0.32)',
                      }}
                      className="relative rounded-[32px] border-2 p-6 space-y-5 overflow-hidden"
                    >
                      {/* Top Stationery Header */}
                      <div className="flex items-center justify-between gap-2 border-b border-[#ECD8DF]/80 pb-3">
                        <div className="space-y-0.5">
                          <span
                            style={{ color: sheetTheme.headerColor }}
                            className="text-[0.6875rem] font-semibold tracking-widest uppercase block"
                          >
                            TIME CAPSULE LETTER
                          </span>
                          <span className="text-xs text-[#8C7B7A] tabular-nums">
                            来自 {activeLetter.from} · {activeLetter.unlockDate}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {onDeleteLetter && (
                            <button
                              type="button"
                              onClick={() => setPendingDeleteLetter(activeLetter)}
                              aria-label="移出这封信"
                              className="w-8 h-8 rounded-full bg-[#FFFDF8]/70 border border-[#ECD8DF] flex items-center justify-center text-[#B89CA3] hover:text-[#D9536F] cursor-pointer transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={handleCloseReaderModal}
                            aria-label="收起信笺"
                            className="w-8 h-8 rounded-full bg-[#FFFDF8]/90 border border-[#ECD8DF] flex items-center justify-center text-[#7A5C61] cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Letter Salutation & Title */}
                      <div className="space-y-1 pt-1">
                        <p className="text-xs font-medium text-[#9E3E51]">
                          致最偏爱的你：
                        </p>
                        <h2 className="typo-headline-md text-[#4A3439] tracking-wide">
                          {activeLetter.title}
                        </h2>
                      </div>

                      {/* Ruled Horizontal Stationery Lines & Letter Body */}
                      <div
                        style={{
                          backgroundImage: `repeating-linear-gradient(to bottom, transparent 0px, transparent 31px, ${sheetTheme.lineColor} 31px, ${sheetTheme.lineColor} 32px)`,
                        }}
                        className="min-h-[160px] py-1"
                      >
                        <p className="text-sm text-[#4A3439] leading-[32px] whitespace-pre-wrap">
                          {activeLetter.preview}
                        </p>
                      </div>

                      {/* Bottom Signature & Wax Seal Stamp Imprint */}
                      <div className="pt-3 flex items-end justify-between gap-3 border-t border-[#ECD8DF]/70">
                        <div className="flex items-center gap-2">
                          <WaxSealBadgeSVG
                            styleId={activeLetter.waxSeal}
                            size={38}
                          />
                          <span className="text-[0.6875rem] text-[#9A7A82]">
                            火漆纪念珍藏
                          </span>
                        </div>

                        <div className="text-right space-y-0.5">
                          <p className="text-xs font-semibold text-[#5E3A43]">
                            —— 永远爱你的 {activeLetter.from}
                          </p>
                          <p className="text-[0.6875rem] text-[#9A7A82] tabular-nums">
                            {activeLetter.unlockDate.split(' · ')[0]}
                          </p>
                        </div>
                      </div>
                    </motion.article>
                  );
                })()
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =====================================================================
       * Modal 2: Immersive Stationery Composer Modal (提笔写信弹窗)
       * =================================================================== */}
      <AnimatePresence>
        {isWriteModalOpen && (
          <motion.div
            key="write-letter-backdrop"
            data-testid="write-letter-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsWriteModalOpen(false)}
            className="fixed inset-0 z-50 bg-[#3B282D]/50 flex items-center justify-center p-4"
          >
            <motion.form
              onSubmit={handleSendLetter}
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.96 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              style={{
                background: currentComposePaper.bgGradient,
                borderColor: currentComposePaper.borderColor,
                boxShadow: '0 24px 48px -12px rgba(74, 42, 52, 0.32)',
              }}
              className="w-full max-w-[400px] max-h-[88vh] overflow-y-auto no-scrollbar rounded-[32px] border-2 p-5 space-y-4"
            >
              {/* Top Modal Header */}
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#ECD8DF]/80">
                <div className="flex items-center gap-2">
                  <WaxSealBadgeSVG styleId={selectedWaxSeal} size={30} />
                  <h3 className="typo-headline-sm text-[#4A3439]">
                    提笔写一封时光信
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsWriteModalOpen(false)}
                  aria-label="关闭写信窗口"
                  className="w-8 h-8 rounded-full bg-[#FFFDF8]/90 border border-[#ECD8DF] flex items-center justify-center text-[#7A5C61] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Live Ruled Stationery Sheet Writing Surface */}
              <div className="rounded-2xl bg-[#FFFDF9]/75 border border-[#ECD8DF] p-3.5 space-y-2.5">
                <input
                  type="text"
                  aria-label="信件标题"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setWriteError('');
                  }}
                  placeholder="给这封信写个温柔的标题..."
                  className="w-full bg-transparent border-0 border-b border-dashed border-[#E8D2DA] pb-2 typo-headline-sm text-[#4A3439] placeholder:text-[#B0959C] focus:outline-none focus:border-[#FF8A9E]"
                />

                <textarea
                  rows={4}
                  aria-label="信件正文"
                  value={content}
                  onChange={(e) => {
                    setContent(e.target.value);
                    setWriteError('');
                  }}
                  style={{
                    backgroundImage: `repeating-linear-gradient(to bottom, transparent 0px, transparent 27px, ${currentComposePaper.lineColor} 27px, ${currentComposePaper.lineColor} 28px)`,
                  }}
                  placeholder="在横线信纸上写下想对 TA 说的话..."
                  className="w-full bg-transparent border-0 text-xs text-[#4A3439] placeholder:text-[#B0959C] leading-[28px] resize-none focus:outline-none"
                />
              </div>

              {/* Wax Seal Swatch Selector (4 Styles) */}
              <div className="space-y-1.5">
                <span className="text-xs text-[#8C7B7A] block">
                  火漆印章款式
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {WAX_SEAL_CATALOG.map((seal) => {
                    const isSelected = selectedWaxSeal === seal.id;
                    return (
                      <button
                        key={seal.id}
                        type="button"
                        data-testid={`select-wax-seal-${seal.id}`}
                        onClick={() => {
                          setSelectedWaxSeal(seal.id);
                          playStampPressSound();
                        }}
                        className={`py-2 px-1 rounded-2xl flex flex-col items-center gap-1 cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-[#FFFDF8] border border-[#FF8A9E] text-[#9E3E51] font-semibold shadow-2xs'
                            : 'bg-[#FFFDF8]/60 border border-[#ECD8DF] text-[#8C7B7A]'
                        }`}
                      >
                        <WaxSealBadgeSVG styleId={seal.id} size={28} />
                        <span className="text-[0.6875rem] whitespace-nowrap">
                          {seal.shortLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Paper Theme Swatch Selector (4 Styles) */}
              <div className="space-y-1.5">
                <span className="text-xs text-[#8C7B7A] block">信纸底纹</span>
                <div className="grid grid-cols-4 gap-1.5">
                  {PAPER_THEME_CATALOG.map((paper) => {
                    const isSelected = selectedPaperTheme === paper.id;
                    return (
                      <button
                        key={paper.id}
                        type="button"
                        data-testid={`select-paper-theme-${paper.id}`}
                        onClick={() => {
                          setSelectedPaperTheme(paper.id);
                          playPageTurnSound();
                        }}
                        className={`py-2 px-1.5 rounded-2xl flex flex-col items-center gap-1.5 cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-[#FFFDF8] border border-[#FF8A9E] text-[#9E3E51] font-semibold shadow-2xs'
                            : 'bg-[#FFFDF8]/60 border border-[#ECD8DF] text-[#8C7B7A]'
                        }`}
                      >
                        <span
                          style={{ backgroundColor: paper.swatchColor }}
                          className="w-7 h-5 rounded-md border border-[#E5D0D8] block"
                        />
                        <span className="text-[0.6875rem] whitespace-nowrap">
                          {paper.shortLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Delivery Timing Mode: Instant vs Scheduled Time Capsule */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[#8C7B7A]">投递方式</span>
                  <div className="inline-flex items-center gap-1 bg-[#FFFDF8]/90 p-1 rounded-2xl border border-[#ECD8DF]">
                    <button
                      type="button"
                      onClick={() => setDeliveryMode('instant')}
                      className={`px-2.5 py-1 rounded-xl text-xs cursor-pointer transition-colors whitespace-nowrap ${
                        deliveryMode === 'instant'
                          ? 'bg-[#FFF0F3] text-[#9E3E51] font-semibold'
                          : 'text-[#8C7B7A]'
                      }`}
                    >
                      即刻寄达
                    </button>
                    <button
                      type="button"
                      data-testid="delivery-mode-scheduled-btn"
                      onClick={() => setDeliveryMode('scheduled')}
                      className={`px-2.5 py-1 rounded-xl text-xs cursor-pointer transition-colors whitespace-nowrap ${
                        deliveryMode === 'scheduled'
                          ? 'bg-[#FFF0F3] text-[#9E3E51] font-semibold'
                          : 'text-[#8C7B7A]'
                      }`}
                    >
                      定时慢递
                    </button>
                  </div>
                </div>

                {deliveryMode === 'scheduled' && (
                  <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#FFFDF8]/85 border border-[#ECD8DF] px-3.5 py-2">
                    <span className="text-xs text-[#7A5C61]">约定开启日期</span>
                    <input
                      type="date"
                      aria-label="约定开启日期"
                      value={scheduledDate}
                      min={todayStr}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      className="text-xs text-[#9E3E51] font-semibold bg-transparent focus:outline-none tabular-nums"
                    />
                  </div>
                )}
              </div>

              {writeError && (
                <p className="text-xs text-[#BA1A1A] text-center">
                  {writeError}
                </p>
              )}

              <button
                type="submit"
                data-testid="submit-love-letter-btn"
                className="btn-love-primary w-full py-3 min-h-[46px] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>加盖火漆投递信箱（方糖 +1）</span>
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =====================================================================
       * Modal 3: Lightweight Confirm Delete Letter Modal
       * =================================================================== */}
      <AnimatePresence>
        {pendingDeleteLetter && (
          <motion.div
            key="delete-letter-confirm"
            data-testid="confirm-delete-letter-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setPendingDeleteLetter(null);
              setSwipedLetterId(null);
            }}
            className="fixed inset-0 z-50 bg-[#3B282D]/44 flex items-center justify-center p-5"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[320px] rounded-3xl bg-[#FFFDF9] border border-[#F3DCE2] p-5 text-center space-y-4 shadow-xl"
            >
              <div className="space-y-1">
                <h3 className="typo-headline-sm text-[#4A3439]">
                  移除这封时光信？
                </h3>
                <p className="text-xs text-[#8C7B7A] leading-relaxed">
                  确定要将《{pendingDeleteLetter.title}》从时光信箱中移除吗？
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setPendingDeleteLetter(null);
                    setSwipedLetterId(null);
                  }}
                  className="py-2.5 min-h-[40px] rounded-2xl bg-[#FFF5F7] text-[#7A5C61] text-xs font-medium cursor-pointer"
                >
                  保留信件
                </button>
                <button
                  type="button"
                  data-testid="confirm-delete-letter-btn"
                  onClick={handleConfirmDeleteLetter}
                  className="py-2.5 min-h-[40px] rounded-2xl bg-[#E55B78] text-white text-xs font-semibold cursor-pointer"
                >
                  确认移除
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
