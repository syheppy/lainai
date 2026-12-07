import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CalendarHeart,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Heart,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CustomAnniversaryItem, PlanItem } from '../types/creamy';
import {
  calculateDaysTogether,
  calculateNextMilestone,
  getTodayDateString,
} from '../utils/creamyLogic';
import { playPageTurnSound } from '../utils/creamySoundAndPhoto';

export { SugarCubeIcon } from './SugarCubeIcon';

interface CalendarSecondaryViewProps {
  currentAnniversaryDate: string;
  currentAnniversaryTitle?: string;
  customAnniversaries?: CustomAnniversaryItem[];
  plans: PlanItem[];
  onSaveDate: (
    newDate: string,
    newTitle?: string,
    nextCustomAnniversaries?: CustomAnniversaryItem[],
    silent?: boolean
  ) => void;
  onClose: () => void;
}

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

// Swipe thresholds (in px)
const SWIPE_REVEAL_THRESHOLD = -32;
const SWIPE_AUTO_CONFIRM_THRESHOLD = -68;

function parseDateParts(dateStr: string): {
  year: number;
  month: number;
  day: number;
} {
  const parts = dateStr.split('-').map(Number);
  if (parts.length === 3 && !parts.some(Number.isNaN)) {
    return { year: parts[0], month: parts[1], day: parts[2] };
  }
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  };
}

function formatYMD(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(
    2,
    '0'
  )}`;
}

/**
 * Light book-page-turn animation variants for switching year/month in the journal calendar
 */
const PAGE_TURN_VARIANTS = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? 22 : -22,
    rotateY: direction > 0 ? -15 : 15,
    rotateZ: direction > 0 ? 0.6 : -0.6,
    scale: 0.98,
    transformOrigin: direction > 0 ? 'left center' : 'right center',
  }),
  center: {
    opacity: 1,
    x: 0,
    rotateY: 0,
    rotateZ: 0,
    scale: 1,
    transformOrigin: 'center center',
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? -20 : 20,
    rotateY: direction > 0 ? 13 : -13,
    rotateZ: direction > 0 ? -0.5 : 0.5,
    scale: 0.98,
    transformOrigin: direction > 0 ? 'left center' : 'right center',
  }),
};

export const CalendarSecondaryView: React.FC<CalendarSecondaryViewProps> = ({
  currentAnniversaryDate,
  currentAnniversaryTitle = '相恋纪念',
  customAnniversaries = [],
  plans,
  onSaveDate,
  onClose,
}) => {
  const todayStr = useMemo(() => getTodayDateString(), []);
  const todayParts = useMemo(() => parseDateParts(todayStr), [todayStr]);
  const titleInputRef = useRef<HTMLInputElement | null>(null);
  const newTitleInputRef = useRef<HTMLInputElement | null>(null);

  // Build unified list of anniversaries where the matching item is active
  const initialList = useMemo<CustomAnniversaryItem[]>(() => {
    const baseTitle = currentAnniversaryTitle.trim() || '相恋纪念';
    const existingMatch = customAnniversaries.find(
      (item) => item.title === baseTitle && item.date === currentAnniversaryDate
    );
    if (existingMatch) {
      return customAnniversaries;
    }
    const primaryItem: CustomAnniversaryItem = {
      id: 'primary-anniv',
      title: baseTitle,
      date: currentAnniversaryDate,
    };
    const filtered = customAnniversaries.filter(
      (item) => item.id !== 'primary-anniv' && item.title !== baseTitle
    );
    return [primaryItem, ...filtered];
  }, [currentAnniversaryDate, currentAnniversaryTitle, customAnniversaries]);

  const [items, setItems] = useState<CustomAnniversaryItem[]>(initialList);
  const [activeId, setActiveId] = useState<string>(() => {
    const baseTitle = currentAnniversaryTitle.trim() || '相恋纪念';
    const match = initialList.find(
      (item) => item.title === baseTitle && item.date === currentAnniversaryDate
    );
    return match ? match.id : initialList[0].id;
  });

  // Self-contained Add New Anniversary Modal state (Name + Date together, no scrolling needed)
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [newAnnivTitle, setNewAnnivTitle] = useState<string>('');
  const [newYear, setNewYear] = useState<number>(todayParts.year);
  const [newMonth, setNewMonth] = useState<number>(todayParts.month);
  const [newDay, setNewDay] = useState<number>(todayParts.day);

  // Track which anniversary card is currently swiped open & which crossed the delete threshold
  const [swipedItemId, setSwipedItemId] = useState<string | null>(null);
  const [thresholdReachedId, setThresholdReachedId] = useState<string | null>(
    null
  );
  const [pendingDeleteItem, setPendingDeleteItem] =
    useState<CustomAnniversaryItem | null>(null);

  const activeItem = useMemo(
    () => items.find((i) => i.id === activeId) || items[0],
    [items, activeId]
  );

  const initialParts = useMemo(
    () => parseDateParts(activeItem.date),
    [activeItem.date]
  );
  const [viewYear, setViewYear] = useState<number>(initialParts.year);
  const [viewMonth, setViewMonth] = useState<number>(initialParts.month);
  // Page turn direction: 1 = forward (flip right-to-left), -1 = backward (flip left-to-right)
  const [pageDirection, setPageDirection] = useState<number>(1);
  // Pulse key triggered when user taps a day cell
  const [lastTappedDate, setLastTappedDate] = useState<string | null>(null);

  const selectedDateStr = activeItem.date;
  const anniversaryTitle = activeItem.title;

  const daysInMonth = new Date(viewYear, viewMonth, 0).getDate();
  const firstDayWeekday = new Date(viewYear, viewMonth - 1, 1).getDay();

  const previewDaysTogether = calculateDaysTogether(selectedDateStr, todayStr);
  const previewMilestone = calculateNextMilestone(previewDaysTogether);

  // Subtle dot markers on calendar for saved anniversaries & plans
  const markedDatesSet = useMemo(() => {
    const set = new Set<string>();
    for (const p of plans) {
      set.add(p.targetDate);
    }
    for (const item of items) {
      set.add(item.date);
    }
    return set;
  }, [plans, items]);

  const syncCalendarView = (ymd: string) => {
    const parsed = parseDateParts(ymd);
    const currentYm = viewYear * 12 + viewMonth;
    const targetYm = parsed.year * 12 + parsed.month;
    if (targetYm !== currentYm) {
      setPageDirection(targetYm > currentYm ? 1 : -1);
    }
    setViewYear(parsed.year);
    setViewMonth(parsed.month);
  };

  // Real-time sync helper so all changes immediately persist without a redundant bottom Save button
  const commitChanges = (
    nextDate: string,
    nextTitle: string,
    nextList: CustomAnniversaryItem[],
    silent = false
  ) => {
    const cleanTitle = nextTitle.trim() || '相恋纪念';
    onSaveDate(nextDate, cleanTitle, nextList, silent);
  };

  const handleSelectAnniversaryCard = (item: CustomAnniversaryItem) => {
    if (swipedItemId === item.id) {
      setSwipedItemId(null);
      return;
    }
    playPageTurnSound();
    setSwipedItemId(null);
    setActiveId(item.id);
    syncCalendarView(item.date);
    commitChanges(item.date, item.title, items, false);
  };

  const handleUpdateActiveTitle = (newTitle: string) => {
    const nextList = items.map((item) =>
      item.id === activeItem.id ? { ...item, title: newTitle } : item
    );
    setItems(nextList);
    commitChanges(activeItem.date, newTitle, nextList, true);
  };

  const handleSelectDay = (day: number) => {
    const formatted = formatYMD(viewYear, viewMonth, day);
    if (formatted > todayStr) return;
    playPageTurnSound();
    setLastTappedDate(formatted);
    const nextList = items.map((item) =>
      item.id === activeItem.id ? { ...item, date: formatted } : item
    );
    setItems(nextList);
    commitChanges(formatted, activeItem.title, nextList, false);
  };

  // Self-contained Add New Modal helpers
  const maxDaysInNewMonth = new Date(newYear, newMonth, 0).getDate();
  const clampedNewDay = Math.min(newDay, maxDaysInNewMonth);
  const rawNewDateStr = formatYMD(newYear, newMonth, clampedNewDay);
  const composedNewDateStr =
    rawNewDateStr > todayStr ? todayStr : rawNewDateStr;
  const newModalPreviewDays = calculateDaysTogether(
    composedNewDateStr,
    todayStr
  );

  const handleOpenAddModal = () => {
    setSwipedItemId(null);
    const parts = parseDateParts(activeItem.date);
    setNewAnnivTitle('');
    setNewYear(parts.year);
    setNewMonth(parts.month);
    setNewDay(parts.day);
    setIsAddModalOpen(true);
    window.setTimeout(() => {
      newTitleInputRef.current?.focus();
    }, 40);
  };

  const handleNativeDateChangeInModal = (val: string) => {
    if (!val) return;
    const safeVal = val > todayStr ? todayStr : val;
    const parts = parseDateParts(safeVal);
    setNewYear(parts.year);
    setNewMonth(parts.month);
    setNewDay(parts.day);
  };

  const handleStepNewMonth = (delta: number) => {
    let y = newYear;
    let m = newMonth + delta;
    if (m < 1) {
      y -= 1;
      m = 12;
    } else if (m > 12) {
      y += 1;
      m = 1;
    }
    if (y > todayParts.year || (y === todayParts.year && m > todayParts.month)) {
      return;
    }
    setNewYear(y);
    setNewMonth(m);
  };

  const handleStepNewDay = (delta: number) => {
    const maxD = new Date(newYear, newMonth, 0).getDate();
    let d = clampedNewDay + delta;
    if (d < 1) d = maxD;
    if (d > maxD) d = 1;
    const candidate = formatYMD(newYear, newMonth, d);
    if (candidate > todayStr) {
      setNewDay(todayParts.day);
      return;
    }
    setNewDay(d);
  };

  const handleConfirmAddNew = () => {
    const cleanTitle = newAnnivTitle.trim() || `专属纪念日 ${items.length + 1}`;
    const newId = `custom-anniv-${Date.now()}`;
    const newItem: CustomAnniversaryItem = {
      id: newId,
      title: cleanTitle,
      date: composedNewDateStr,
    };
    const nextList = [newItem, ...items];
    setItems(nextList);
    setActiveId(newId);
    setIsAddModalOpen(false);
    setNewAnnivTitle('');
    syncCalendarView(composedNewDateStr);
    commitChanges(composedNewDateStr, cleanTitle, nextList, false);
  };

  const handleRequestDeleteItem = (item: CustomAnniversaryItem) => {
    if (items.length <= 1) return;
    setPendingDeleteItem(item);
  };

  const handleCancelDeleteItem = () => {
    setPendingDeleteItem(null);
    setSwipedItemId(null);
    setThresholdReachedId(null);
  };

  const handleConfirmDeleteItem = () => {
    if (!pendingDeleteItem || items.length <= 1) {
      setPendingDeleteItem(null);
      return;
    }
    const targetId = pendingDeleteItem.id;
    const remaining = items.filter((i) => i.id !== targetId);
    setItems(remaining);
    setPendingDeleteItem(null);
    setSwipedItemId(null);
    setThresholdReachedId(null);

    const nextActive =
      activeItem.id === targetId ? remaining[0] : activeItem;
    setActiveId(nextActive.id);
    syncCalendarView(nextActive.date);
    commitChanges(nextActive.date, nextActive.title, remaining, false);
  };

  const handlePrevYear = () => {
    playPageTurnSound();
    setPageDirection(-1);
    setViewYear((y) => y - 1);
  };

  const handleNextYear = () => {
    playPageTurnSound();
    setPageDirection(1);
    setViewYear((y) => y + 1);
  };

  const handlePrevMonth = () => {
    playPageTurnSound();
    setPageDirection(-1);
    if (viewMonth === 1) {
      setViewYear((y) => y - 1);
      setViewMonth(12);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    playPageTurnSound();
    setPageDirection(1);
    if (viewMonth === 12) {
      setViewYear((y) => y + 1);
      setViewMonth(1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const pageKey = `${viewYear}-${String(viewMonth).padStart(2, '0')}`;
  const canDeleteItems = items.length > 1;

  return (
    <div aria-label="方糖日历修改二级界面" className="space-y-5 pb-6 relative">
      {/* 1. Editorial Hero Preview & Inline Title Card (Steady, Non-Jittering) */}
      <section
        aria-label="所选纪念日实时预览"
        className="rounded-3xl p-6 hairline-frame space-y-4"
        style={{
          background:
            'linear-gradient(155deg, #FFF5F7 0%, #FFECCC 65%, #FFFDF8 100%)',
          boxShadow: 'var(--shadow-resting)',
        }}
      >
        {/* Row 1: Inline Editable Anniversary Title + Selected Date */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 min-w-0 flex-1 group">
            <input
              ref={titleInputRef}
              type="text"
              value={anniversaryTitle}
              maxLength={10}
              onChange={(e) => handleUpdateActiveTitle(e.target.value)}
              placeholder="输入纪念日名称"
              aria-label="纪念日名称输入"
              data-testid="custom-anniversary-title-input"
              className="w-36 sm:w-44 bg-transparent border-b border-transparent focus:border-[#FF8A9E] focus:outline-none text-[#4A3E3D] typo-label-lg truncate py-0.5 transition-colors"
            />
            <button
              type="button"
              onClick={() => {
                titleInputRef.current?.focus();
                titleInputRef.current?.select();
              }}
              aria-label="编辑纪念日名称"
              className="p-1 text-[#8C7B7A] hover:text-[#9E3E51] cursor-pointer shrink-0 transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          </div>

          <span
            data-testid="calendar-selected-date"
            className="px-3 py-1 rounded-full bg-[#FFFDF8]/90 hairline-frame text-[#9E3E51] typo-label-md tabular-nums shrink-0"
          >
            {selectedDateStr}
          </span>
        </div>

        {/* Row 2: Prominent Days + Minimal Countdown */}
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 pt-0.5">
          <div className="typo-display-lg text-[#4A3E3D] whitespace-nowrap tabular-nums">
            Day {previewDaysTogether}
          </div>
          <span className="typo-body-sm text-[#8C7B7A] whitespace-nowrap tabular-nums">
            距 {previewMilestone.targetDays} 天还有{' '}
            <strong className="text-[#9E3E51] font-semibold">
              {previewMilestone.daysRemaining}
            </strong>{' '}
            天
          </span>
        </div>

        {/* Row 3: Slim Progress Bar */}
        <div
          className="w-full h-2 rounded-full bg-[#FFFDF8] overflow-hidden"
          style={{ boxShadow: 'var(--shadow-plush-inset)' }}
        >
          <div
            className="h-full rounded-full transition-all duration-300 ease-out"
            style={{
              width: `${previewMilestone.progressPercent}%`,
              background: 'linear-gradient(90deg, #FF8A9E 0%, #FF6584 100%)',
            }}
          />
        </div>
      </section>

      {/* 2. Unified Minimalist Journal Calendar Card */}
      <div className="relative">
        {/* Subtle stacked journal page edge underneath for tactile depth */}
        <div
          aria-hidden="true"
          className="absolute inset-x-3 -bottom-1.5 h-4 rounded-b-3xl bg-[#FFF9F2] border border-[#F2E2D9] opacity-80 pointer-events-none"
        />

        <section
          aria-label="日历与专属纪念日面板"
          data-testid="custom-anniversary-section"
          className="relative creamy-card p-6 space-y-5 overflow-hidden"
        >
          {/* Custom Anniversary Section with Scrollable Rounded-Card List & Self-Contained Add Button */}
          <div className="space-y-3 pb-4 border-b border-[#F5E8E0]">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="typo-label-lg text-[#4A3E3D] whitespace-nowrap">
                  专属纪念日
                </h3>
                <p className="text-xs text-[#8C7B7A] mt-0.5 whitespace-nowrap">
                  点选切换首页展示 · 左滑删除 · 下方日历可微调日期
                </p>
              </div>

              <button
                type="button"
                onClick={handleOpenAddModal}
                data-testid="save-to-custom-anniv-btn"
                aria-label="新增自定义纪念日"
                className="px-3 py-1.5 min-h-[34px] rounded-full bg-[#FFF5F7] hover:bg-[#FFE8EE] border border-[#F5DCE4] text-[#9E3E51] typo-label-sm inline-flex items-center gap-1 whitespace-nowrap cursor-pointer shrink-0 active:scale-95 transition-all"
              >
                <Plus className="w-3.5 h-3.5 text-[#FF6584]" />
                <span>新增</span>
              </button>
            </div>

            {/* Scrollable Rounded-Card List with Threshold Left-Swipe to Confirm Delete */}
            <div
              data-testid="custom-anniv-scroll-list"
              className="max-h-[152px] overflow-y-auto pr-0.5 space-y-2 no-scrollbar"
            >
              <AnimatePresence initial={false}>
                {items.map((item) => {
                  const isActive = item.id === activeItem.id;
                  const isSwiped =
                    swipedItemId === item.id ||
                    pendingDeleteItem?.id === item.id;
                  const isOverThreshold = thresholdReachedId === item.id;
                  const itemDays = calculateDaysTogether(item.date, todayStr);

                  return (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: -6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, height: 0, scale: 0.95 }}
                      transition={{ duration: 0.22, ease: 'easeOut' }}
                      className="relative rounded-2xl overflow-hidden select-none"
                    >
                      {/* Underneath Right-Side Delete Action Layer (Revealed on Left Swipe) */}
                      {canDeleteItems && (
                        <div
                          className={`absolute inset-y-0 right-0 w-24 flex items-center justify-end pr-3 rounded-r-2xl transition-colors duration-200 ${
                            isOverThreshold ? 'bg-[#E94E6B]' : 'bg-[#FF6584]'
                          }`}
                        >
                          <button
                            type="button"
                            data-testid={`delete-anniv-btn-${item.id}`}
                            aria-label={`删除 ${item.title}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRequestDeleteItem(item);
                            }}
                            className="h-full px-1.5 text-white typo-label-sm inline-flex items-center gap-1 cursor-pointer active:scale-95"
                          >
                            <motion.span
                              animate={{
                                scale: isOverThreshold ? 1.18 : 1,
                                rotate: isOverThreshold ? -8 : 0,
                              }}
                              transition={{
                                type: 'spring',
                                stiffness: 450,
                                damping: 22,
                              }}
                              className="inline-flex items-center"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </motion.span>
                            <span>
                              {isOverThreshold ? '松手删除' : '删除'}
                            </span>
                          </button>
                        </div>
                      )}

                      {/* Foreground Swipeable Rounded Card */}
                      <motion.div
                        data-testid={`custom-anniv-item-${item.id}`}
                        data-no-swipe-back={isSwiped ? 'true' : undefined}
                        drag={canDeleteItems ? 'x' : false}
                        dragDirectionLock
                        dragConstraints={{ left: -96, right: 0 }}
                        dragElastic={{ left: 0.22, right: 0.04 }}
                        animate={{ x: isSwiped && canDeleteItems ? -78 : 0 }}
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 34,
                        }}
                        onDragStart={() => {
                          if (swipedItemId && swipedItemId !== item.id) {
                            setSwipedItemId(null);
                          }
                        }}
                        onDrag={(_, info) => {
                          if (!canDeleteItems) return;
                          if (info.offset.x <= SWIPE_AUTO_CONFIRM_THRESHOLD) {
                            if (thresholdReachedId !== item.id) {
                              setThresholdReachedId(item.id);
                            }
                          } else if (thresholdReachedId === item.id) {
                            setThresholdReachedId(null);
                          }
                        }}
                        onDragEnd={(_, info) => {
                          if (!canDeleteItems) return;
                          setThresholdReachedId(null);
                          if (
                            info.offset.x <= SWIPE_AUTO_CONFIRM_THRESHOLD ||
                            info.velocity.x < -380
                          ) {
                            setSwipedItemId(item.id);
                            handleRequestDeleteItem(item);
                            return;
                          }
                          if (info.offset.x <= SWIPE_REVEAL_THRESHOLD) {
                            setSwipedItemId(item.id);
                          } else {
                            setSwipedItemId(null);
                          }
                        }}
                        onClick={() => handleSelectAnniversaryCard(item)}
                        className={`relative z-10 rounded-2xl px-3.5 py-2.5 border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                          isActive
                            ? 'bg-[#FFF5F7] border-[#FF8A9E]'
                            : 'bg-[#FFFDF8] border-[#F5E8E0] hover:border-[#F3DCE2]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <span
                            className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                              isActive
                                ? 'bg-[#FF8A9E] text-white'
                                : 'bg-[#FFF5F7] text-[#FF8A9E]'
                            }`}
                          >
                            <Heart
                              className={`w-3.5 h-3.5 ${
                                isActive ? 'fill-white' : 'fill-[#FF8A9E]/30'
                              }`}
                            />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="typo-label-md text-[#4A3E3D] truncate">
                                {item.title.trim() || '未命名'}
                              </span>
                              {isActive && (
                                <span className="px-1.5 py-0.2 rounded-full bg-[#FFE4EA] text-[#9E3E51] text-[0.625rem] font-semibold leading-tight shrink-0">
                                  首页展示
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[#8C7B7A] tabular-nums">
                              {item.date}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`typo-label-md tabular-nums ${
                              isActive ? 'text-[#9E3E51]' : 'text-[#8C7B7A]'
                            }`}
                          >
                            Day {itemDays}
                          </span>
                        </div>
                      </motion.div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>

          {/* Sleek Combined Year & Month Header with Flip Micro-Transition */}
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-1">
              <motion.button
                type="button"
                whileTap={{ scale: 0.88, x: -2 }}
                onClick={handlePrevYear}
                aria-label="上一年"
                className="w-8 h-8 rounded-full text-[#8C7B7A] hover:bg-[#FFF5F7] hover:text-[#4A3E3D] flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronsLeft className="w-4 h-4" />
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.88, x: -2 }}
                onClick={handlePrevMonth}
                aria-label="上个月"
                className="w-8 h-8 rounded-full text-[#4A3E3D] hover:bg-[#FFF5F7] flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </motion.button>
            </div>

            <div className="relative h-7 flex items-center justify-center overflow-hidden min-w-[120px]">
              <AnimatePresence mode="wait" custom={pageDirection} initial={false}>
                <motion.h2
                  key={pageKey}
                  custom={pageDirection}
                  initial={{
                    opacity: 0,
                    y: pageDirection > 0 ? 10 : -10,
                    rotateX: pageDirection > 0 ? -25 : 25,
                  }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  exit={{
                    opacity: 0,
                    y: pageDirection > 0 ? -10 : 10,
                    rotateX: pageDirection > 0 ? 25 : -25,
                  }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="typo-headline-sm text-[#4A3E3D] tabular-nums tracking-wider select-none"
                >
                  {viewYear} . {String(viewMonth).padStart(2, '0')}
                </motion.h2>
              </AnimatePresence>
            </div>

            <div className="flex items-center gap-1">
              <motion.button
                type="button"
                whileTap={{ scale: 0.88, x: 2 }}
                onClick={handleNextMonth}
                aria-label="下个月"
                className="w-8 h-8 rounded-full text-[#4A3E3D] hover:bg-[#FFF5F7] flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.88, x: 2 }}
                onClick={handleNextYear}
                aria-label="下一年"
                className="w-8 h-8 rounded-full text-[#8C7B7A] hover:bg-[#FFF5F7] hover:text-[#4A3E3D] flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronsRight className="w-4 h-4" />
              </motion.button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1.5 text-center">
            {WEEKDAYS.map((w) => (
              <div
                key={w}
                className="typo-label-sm text-[#B09E9D] py-1 select-none"
              >
                {w}
              </div>
            ))}
          </div>

          {/* Book-Page-Turn Animated Calendar Sheet */}
          <div
            data-testid="calendar-page-turn-stage"
            style={{ perspective: '1100px' }}
            className="relative"
          >
            <AnimatePresence mode="wait" custom={pageDirection} initial={false}>
              <motion.div
                key={pageKey}
                custom={pageDirection}
                variants={PAGE_TURN_VARIANTS}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{
                  duration: 0.3,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ transformStyle: 'preserve-3d' }}
                className="relative grid grid-cols-7 gap-2"
              >
                {/* Subtle paper-turn light sweep overlay */}
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0.35 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 0.32, ease: 'easeOut' }}
                  className="pointer-events-none absolute inset-0 rounded-2xl z-20"
                  style={{
                    background:
                      pageDirection > 0
                        ? 'linear-gradient(90deg, rgba(255,236,204,0.35) 0%, rgba(255,253,248,0) 65%)'
                        : 'linear-gradient(270deg, rgba(255,236,204,0.35) 0%, rgba(255,253,248,0) 65%)',
                  }}
                />

                {Array.from({ length: firstDayWeekday }).map((_, idx) => (
                  <div key={`empty-${idx}`} className="h-10" aria-hidden="true" />
                ))}

                {Array.from({ length: daysInMonth }).map((_, idx) => {
                  const dayNum = idx + 1;
                  const cellDateStr = formatYMD(viewYear, viewMonth, dayNum);
                  const isSelected = cellDateStr === selectedDateStr;
                  const isToday = cellDateStr === todayStr;
                  const isFuture = cellDateStr > todayStr;
                  const isMarked = markedDatesSet.has(cellDateStr);
                  const wasJustTapped = lastTappedDate === cellDateStr;

                  return (
                    <motion.button
                      key={cellDateStr}
                      type="button"
                      disabled={isFuture}
                      whileHover={
                        !isFuture && !isSelected ? { scale: 1.06, y: -1 } : undefined
                      }
                      whileTap={!isFuture ? { scale: 0.9 } : undefined}
                      onClick={() => handleSelectDay(dayNum)}
                      aria-label={`选择日期 ${cellDateStr}`}
                      aria-pressed={isSelected}
                      className={`relative h-10 rounded-2xl flex flex-col items-center justify-center typo-label-md tabular-nums transition-colors ${
                        isFuture
                          ? 'text-[#D8CCC9] cursor-not-allowed opacity-45'
                          : isSelected
                          ? 'text-[#FFFFFF] font-semibold cursor-pointer'
                          : isToday
                          ? 'bg-[#FFF5F7] text-[#9E3E51] border border-[#FF8A9E]/60 font-semibold cursor-pointer'
                          : 'text-[#4A3E3D] hover:bg-[#FFF5F7]/80 cursor-pointer'
                      }`}
                    >
                      {/* Smooth spring selection background */}
                      {isSelected && (
                        <motion.span
                          layoutId="calendar-selected-day-bg"
                          transition={{
                            type: 'spring',
                            stiffness: 440,
                            damping: 30,
                          }}
                          className="absolute inset-0 rounded-2xl bg-[#FF8A9E] shadow-xs"
                        />
                      )}

                      {/* Soft ripple ring when freshly tapped */}
                      {isSelected && wasJustTapped && (
                        <motion.span
                          key={`ripple-${cellDateStr}`}
                          aria-hidden="true"
                          initial={{ scale: 0.82, opacity: 0.55 }}
                          animate={{ scale: 1.38, opacity: 0 }}
                          transition={{ duration: 0.42, ease: 'easeOut' }}
                          className="pointer-events-none absolute inset-0 rounded-2xl border border-[#FF8A9E]"
                        />
                      )}

                      <motion.span
                        animate={
                          isSelected
                            ? { scale: [0.92, 1.08, 1], y: [0, -1, 0] }
                            : { scale: 1, y: 0 }
                        }
                        transition={{ duration: 0.24, ease: 'easeOut' }}
                        className="relative z-10 flex flex-col items-center justify-center"
                      >
                        <span>{dayNum}</span>
                        {isSelected ? (
                          <motion.span
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{
                              type: 'spring',
                              stiffness: 500,
                              damping: 24,
                            }}
                            className="w-1 h-1 rounded-full bg-white mt-0.5"
                          />
                        ) : isMarked ? (
                          <span className="w-1 h-1 rounded-full bg-[#FF8A9E] mt-0.5" />
                        ) : null}
                      </motion.span>
                    </motion.button>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>
      </div>

      {/* Self-Contained Add Custom Anniversary Modal (Name + Date Picker in one place, zero scrolling required) */}
      <AnimatePresence>
        {isAddModalOpen && (
          <motion.div
            data-testid="add-custom-anniv-modal"
            role="dialog"
            aria-modal="true"
            aria-label="新增专属纪念日"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setIsAddModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center px-6 bg-[#4A3E3D]/34"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 8 }}
              transition={{
                type: 'spring',
                stiffness: 450,
                damping: 30,
              }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[330px] rounded-3xl p-5 bg-[#FFFDF8] border border-[#F5DCE4] shadow-lg space-y-4"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-[#FFF0F3] flex items-center justify-center text-[#FF6584]">
                    <CalendarHeart className="w-4 h-4" />
                  </span>
                  <h4 className="typo-label-lg text-[#4A3E3D]">新增专属纪念日</h4>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FFF5F7] text-[#9E3E51] text-xs font-semibold tabular-nums">
                  Day {newModalPreviewDays}
                </span>
              </div>

              {/* 1. Name Input */}
              <div className="space-y-1.5">
                <label className="block text-xs text-[#8C7B7A]">
                  纪念日名称
                </label>
                <input
                  ref={newTitleInputRef}
                  type="text"
                  value={newAnnivTitle}
                  maxLength={10}
                  onChange={(e) => setNewAnnivTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleConfirmAddNew();
                    }
                  }}
                  placeholder="例如：初次相遇 / 领证纪念"
                  aria-label="新纪念日名称"
                  className="w-full h-10 px-3.5 rounded-2xl bg-[#FFF9FB] border border-[#F5DCE4] focus:border-[#FF8A9E] focus:outline-none text-[#4A3E3D] typo-body-md"
                />
              </div>

              {/* 2. Self-Contained Date Picker (Stepper + Native Date Input) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs text-[#8C7B7A]">纪念日日期</label>
                  <input
                    type="date"
                    value={composedNewDateStr}
                    max={todayStr}
                    onChange={(e) => handleNativeDateChangeInModal(e.target.value)}
                    aria-label="选择新纪念日日期"
                    className="text-xs text-[#9E3E51] bg-[#FFF5F7] px-2.5 py-1 rounded-full border border-[#F5DCE4] tabular-nums cursor-pointer focus:outline-none"
                  />
                </div>

                {/* Tactile Year / Month / Day Quick Steppers */}
                <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                  {/* Year Stepper */}
                  <div className="rounded-2xl bg-[#FFF9FB] border border-[#F5E8E0] px-2 py-1.5 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setNewYear((y) => Math.max(1990, y - 1))}
                      className="w-5 h-5 rounded-full text-[#8C7B7A] hover:bg-[#FFF0F3] flex items-center justify-center cursor-pointer"
                    >
                      -
                    </button>
                    <span className="text-xs font-semibold text-[#4A3E3D] tabular-nums">
                      {newYear}年
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setNewYear((y) => Math.min(todayParts.year, y + 1))
                      }
                      className="w-5 h-5 rounded-full text-[#8C7B7A] hover:bg-[#FFF0F3] flex items-center justify-center cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  {/* Month Stepper */}
                  <div className="rounded-2xl bg-[#FFF9FB] border border-[#F5E8E0] px-2 py-1.5 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => handleStepNewMonth(-1)}
                      className="w-5 h-5 rounded-full text-[#8C7B7A] hover:bg-[#FFF0F3] flex items-center justify-center cursor-pointer"
                    >
                      -
                    </button>
                    <span className="text-xs font-semibold text-[#4A3E3D] tabular-nums">
                      {String(newMonth).padStart(2, '0')}月
                    </span>
                    <button
                      type="button"
                      onClick={() => handleStepNewMonth(1)}
                      className="w-5 h-5 rounded-full text-[#8C7B7A] hover:bg-[#FFF0F3] flex items-center justify-center cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  {/* Day Stepper */}
                  <div className="rounded-2xl bg-[#FFF9FB] border border-[#F5E8E0] px-2 py-1.5 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => handleStepNewDay(-1)}
                      className="w-5 h-5 rounded-full text-[#8C7B7A] hover:bg-[#FFF0F3] flex items-center justify-center cursor-pointer"
                    >
                      -
                    </button>
                    <span className="text-xs font-semibold text-[#4A3E3D] tabular-nums">
                      {String(clampedNewDay).padStart(2, '0')}日
                    </span>
                    <button
                      type="button"
                      onClick={() => handleStepNewDay(1)}
                      className="w-5 h-5 rounded-full text-[#8C7B7A] hover:bg-[#FFF0F3] flex items-center justify-center cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 h-10 rounded-full bg-[#FFF5F7] hover:bg-[#FFE8EE] text-[#8C7B7A] hover:text-[#4A3E3D] typo-label-md cursor-pointer active:scale-95 transition-all"
                >
                  取消
                </button>
                <button
                  type="button"
                  data-testid="confirm-add-anniv-btn"
                  onClick={handleConfirmAddNew}
                  className="flex-1 h-10 rounded-full bg-[#FF8A9E] hover:bg-[#FF6584] text-white typo-label-md shadow-2xs cursor-pointer active:scale-95 transition-all"
                >
                  确认添加
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightweight Floating Confirm-Delete Popover Modal */}
      <AnimatePresence>
        {pendingDeleteItem && (
          <motion.div
            data-testid="confirm-delete-anniv-modal"
            role="dialog"
            aria-modal="true"
            aria-label="确认删除纪念日"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={handleCancelDeleteItem}
            className="fixed inset-0 z-50 flex items-center justify-center px-6 bg-[#4A3E3D]/34"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 8 }}
              transition={{
                type: 'spring',
                stiffness: 460,
                damping: 30,
              }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[300px] rounded-3xl p-5 bg-[#FFFDF8] border border-[#F5DCE4] shadow-lg text-center space-y-4"
            >
              <div className="w-10 h-10 mx-auto rounded-full bg-[#FFF0F3] border border-[#F5DCE4] flex items-center justify-center text-[#FF6584]">
                <Trash2 className="w-4 h-4" />
              </div>

              <div className="space-y-1">
                <h4 className="typo-label-lg text-[#4A3E3D]">
                  移除「{pendingDeleteItem.title.trim() || '未命名'}」？
                </h4>
                <p className="typo-body-sm text-[#8C7B7A] tabular-nums">
                  {pendingDeleteItem.date} · 将从专属纪念日簿中移除
                </p>
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  data-testid="cancel-delete-anniv-btn"
                  onClick={handleCancelDeleteItem}
                  className="flex-1 h-9 rounded-full bg-[#FFF5F7] hover:bg-[#FFE8EE] text-[#8C7B7A] hover:text-[#4A3E3D] typo-label-md cursor-pointer active:scale-95 transition-all"
                >
                  保留
                </button>
                <button
                  type="button"
                  data-testid="confirm-delete-anniv-btn"
                  onClick={handleConfirmDeleteItem}
                  className="flex-1 h-9 rounded-full bg-[#FF6584] hover:bg-[#F25576] text-white typo-label-md shadow-2xs cursor-pointer active:scale-95 transition-all"
                >
                  确认删除
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
