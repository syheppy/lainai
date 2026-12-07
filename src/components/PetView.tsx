import React, { useCallback, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ArrowRight,
  Bath,
  BookOpen,
  Check,
  ChevronRight,
  Compass,
  Cookie,
  Edit3,
  Gift,
  Heart,
  Lock,
  Mail,
  Moon,
  Sparkles,
  Utensils,
  Wand2,
  Wrench,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { triggerHaptic } from '../utils/creamySoundAndPhoto';
import {
  PetAccessory,
  PetActionType,
  PetBodyZone,
  PetDestinationId,
  PetGrowthStage,
  PetNestThemeId,
  PetSpeciesId,
  PetState,
  PetTreatId,
} from '../types/creamy';
import {
  PET_DAILY_ACTION_LIMIT,
  PET_DESTINATIONS_CATALOG,
  PET_MIN_INTERACT_FULLNESS,
  PET_NEST_THEMES,
  PET_SPECIES_CATALOG,
  PET_STAGE_CATALOG,
  PET_STAGE_ORDER,
  PET_TREATS_CATALOG,
  resolvePetStageFromLevel,
} from '../utils/creamyLogic';
import { MochiPetIllustration } from './CreamyPetIllustration';
import { SugarCubeIcon } from './SugarCubeIcon';
import type { ActiveFestivalState } from '../utils/festivalTheme';

interface EvolutionEventData {
  fromStage: PetGrowthStage;
  toStage: PetGrowthStage;
  newLevel: number;
  id: number;
}

interface PetViewProps {
  pet: PetState;
  heartPoints?: number;
  evolutionEvent?: EvolutionEventData | null;
  onDismissEvolution?: () => void;
  onInteractPet: (action: PetActionType) => void;
  onFeedTreat?: (treatId: PetTreatId) => void;
  onTouchBodyZone?: (zone: PetBodyZone) => void;
  onStartTravel?: (destinationId: PetDestinationId) => void;
  onCompleteTravel?: () => void;
  onChangeAccessory: (accessory: PetAccessory) => void;
  onChangeNestTheme?: (themeId: PetNestThemeId) => void;
  onSelectSpecies: (speciesId: PetSpeciesId) => void;
  onSwitchStage: (stage: PetGrowthStage) => void;
  onClaimTask: (taskId: string) => void;
  onRenamePet: (newName: string) => void;
  onOpenPetDiary: () => void;
  festival?: ActiveFestivalState;
}

const ACCESSORIES: Array<{ id: PetAccessory; label: string }> = [
  { id: 'strawberry_beret', label: '草莓帽' },
  { id: 'star_crown', label: '星光冠' },
  { id: 'apricot_bib', label: '围兜' },
  { id: 'peach_ribbon', label: '蝴蝶结' },
  { id: 'none', label: '原味' },
];

type SecondaryTab = 'diary' | 'customize' | 'travel' | 'tasks';

export const PetView: React.FC<PetViewProps> = React.memo(({
  pet,
  heartPoints = 0,
  evolutionEvent = null,
  onDismissEvolution,
  onInteractPet,
  onFeedTreat,
  onTouchBodyZone,
  onStartTravel,
  onCompleteTravel,
  onChangeAccessory,
  onChangeNestTheme,
  onSelectSpecies,
  onSwitchStage,
  onClaimTask,
  onRenamePet,
  onOpenPetDiary,
  festival,
}) => {
  const [isRenaming, setIsRenaming] = useState(false);
  const [nameDraft, setNameDraft] = useState(pet.name);
  const petBounceRef = useRef<HTMLDivElement | null>(null);
  const pulsePetBounce = useCallback(() => {
    const el = petBounceRef.current;
    if (!el) return;
    gsap.fromTo(
      el,
      { scale: 0.94, y: 2 },
      {
        scale: 1,
        y: 0,
        duration: 0.2,
        ease: 'back.out(2)',
        overwrite: true,
        clearProps: 'transform',
      }
    );
  }, []);
  const [activeSubTab, setActiveSubTab] = useState<SecondaryTab>('diary');
  const [subTabDir, setSubTabDir] = useState<-1 | 0 | 1>(0);
  const SUB_TAB_ORDER: SecondaryTab[] = ['diary', 'customize', 'travel', 'tasks'];
  const activeSubTabIdx = Math.max(0, SUB_TAB_ORDER.indexOf(activeSubTab));
  const selectSubTab = (nextTab: SecondaryTab) => {
    if (nextTab === activeSubTab) return;
    const nextIdx = SUB_TAB_ORDER.indexOf(nextTab);
    setSubTabDir(nextIdx > activeSubTabIdx ? 1 : -1);
    setActiveSubTab(nextTab);
  };
  const [selectedTreatId, setSelectedTreatId] =
    useState<PetTreatId>('strawberry_daifuku');
  const [selectedDestId, setSelectedDestId] =
    useState<PetDestinationId>('sakura_post');
  const [lastTouchedZone, setLastTouchedZone] = useState<PetBodyZone | null>(
    null
  );
  const [showMaintenanceModal, setShowMaintenanceModal] = useState<boolean>(true);

  const currentStage: PetGrowthStage =
    pet.stage ?? resolvePetStageFromLevel(pet.level);
  const currentSpecies: PetSpeciesId = pet.speciesId ?? 'mochi_bunny';
  const currentNestThemeId: PetNestThemeId = pet.nestTheme ?? 'sakura_window';
  const activeNestTheme =
    PET_NEST_THEMES.find((t) => t.id === currentNestThemeId) ||
    PET_NEST_THEMES[0];
  const cleanliness = pet.cleanliness ?? 92;
  const expPercent = Math.min(
    100,
    Math.max(4, Math.round((pet.exp / Math.max(1, pet.maxExp)) * 100))
  );

  const activeStageMeta =
    PET_STAGE_CATALOG.find((s) => s.stage === currentStage) ||
    PET_STAGE_CATALOG[0];

  const currentStageIdx = PET_STAGE_ORDER.indexOf(currentStage);
  const nextStageMeta =
    currentStageIdx < PET_STAGE_ORDER.length - 1
      ? PET_STAGE_CATALOG[currentStageIdx + 1]
      : null;

  const fromStageMeta = evolutionEvent
    ? PET_STAGE_CATALOG.find((s) => s.stage === evolutionEvent.fromStage) ||
      PET_STAGE_CATALOG[0]
    : null;
  const toStageMeta = evolutionEvent
    ? PET_STAGE_CATALOG.find((s) => s.stage === evolutionEvent.toStage) ||
      activeStageMeta
    : null;

  const claimableTaskCount = (pet.dailyTasks || []).filter(
    (t) => t.completed && !t.claimed
  ).length;

  const selectedTreat =
    PET_TREATS_CATALOG.find((t) => t.id === selectedTreatId) ||
    PET_TREATS_CATALOG[0];

  const dailyCounts = pet.dailyActionCounts ?? {};
  const postcards = pet.postcards ?? [];
  const activeTravel = pet.travelState?.active ? pet.travelState : null;
  const activeTravelDest = activeTravel
    ? PET_DESTINATIONS_CATALOG.find(
        (d) => d.id === activeTravel.destinationId
      ) || PET_DESTINATIONS_CATALOG[0]
    : null;

  const handleActionClick = (action: PetActionType) => {
    pulsePetBounce();
    onInteractPet(action);
  };

  const handleFeedSelectedTreat = () => {
    pulsePetBounce();
    if (onFeedTreat) {
      onFeedTreat(selectedTreatId);
    } else {
      onInteractPet('feed');
    }
  };

  const handleBodyTouch = (zone: PetBodyZone) => {
    pulsePetBounce();
    setLastTouchedZone(zone);
    onTouchBodyZone?.(zone);
  };

  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (nameDraft.trim()) {
      onRenamePet(nameDraft.trim());
    }
    setIsRenaming(false);
  };

  // Progressive Level Unlocks for Daily Care Actions:
  // Lv.1: 摸摸 | Lv.2: 洗香香 | Lv.3: 陪玩 | Lv.4: 哄睡
  const careActions: Array<{
    action: Extract<PetActionType, 'pet' | 'bath' | 'play' | 'sleep'>;
    label: string;
    unlockLevel: number;
    icon: React.ReactNode;
    testId: string;
  }> = [
    {
      action: 'pet',
      label: '摸摸',
      unlockLevel: 1,
      icon: <Heart className="w-4 h-4 text-[#E06D85]" />,
      testId: 'pet-action-pet',
    },
    {
      action: 'bath',
      label: '洗香香',
      unlockLevel: 2,
      icon: <Bath className="w-4 h-4 text-[#BE5A72]" />,
      testId: 'pet-action-bath',
    },
    {
      action: 'play',
      label: '陪玩',
      unlockLevel: 3,
      icon: <Wand2 className="w-4 h-4 text-[#BE5A72]" />,
      testId: 'pet-action-play',
    },
    {
      action: 'sleep',
      label: '哄睡',
      unlockLevel: 4,
      icon: <Moon className="w-4 h-4 text-[#9E5A6B]" />,
      testId: 'pet-action-sleep',
    },
  ];

  return (
    <div className="space-y-3.5 pb-4">
      {/* Evolution Modal */}
      <AnimatePresence>
        {evolutionEvent && fromStageMeta && toStageMeta && (
          <motion.div
            key={`evo-modal-${evolutionEvent.id}`}
            data-testid="pet-evolution-modal"
            role="dialog"
            aria-modal="true"
            aria-label="宠物进化阶段转换动画"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#4A3439]/48 px-5"
          >
            <motion.div
              initial={{ scale: 0.9, y: 12, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.92, y: 8, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 24 }}
              className="w-full max-w-sm rounded-[26px] p-6 text-center space-y-4 relative overflow-hidden border border-[#F3DCE2]"
              style={{
                background:
                  'linear-gradient(180deg, #FFF6F8 0%, #FFFBF9 65%, #FDF2F5 100%)',
                boxShadow: '0 24px 48px rgba(176, 84, 108, 0.20)',
              }}
            >
              <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FDECEF] text-[#8E4356] text-xs font-medium">
                <Sparkles className="w-3.5 h-3.5 text-[#E06D85]" />
                <span>新形态与新功能解锁</span>
              </div>

              <h3 className="typo-title-md text-[#4A3439]">
                🎉 {pet.name} 进化啦！
              </h3>

              <div
                data-testid="evolution-stage-transition-pill"
                className="inline-flex items-center justify-center gap-2 bg-[#FFFBF9] px-3.5 py-1.5 rounded-2xl border border-[#F3DCE2] mx-auto text-xs"
              >
                <span className="text-[#9A7A82]">{fromStageMeta.label}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#E06D85]" />
                <span className="font-semibold text-[#D95B76]">
                  {toStageMeta.label} (Lv.{evolutionEvent.newLevel})
                </span>
              </div>

              <div className="py-1">
                <MochiPetIllustration
                  accessory={pet.accessory}
                  lastAction={pet.lastAction}
                  speciesId={currentSpecies}
                  stage={evolutionEvent.toStage}
                />
              </div>

              <p className="text-xs font-medium text-[#8E4356]">
                ✨ {toStageMeta.unlockFeature}
              </p>

              <button
                type="button"
                onClick={() => onDismissEvolution?.()}
                data-testid="close-evolution-modal-btn"
                className="w-full py-2.5 min-h-[42px] rounded-2xl text-white text-sm font-semibold cursor-pointer shadow-xs"
                style={{
                  background:
                    'linear-gradient(135deg, #F08A9D 0%, #E06D85 100%)',
                }}
              >
                继续陪伴
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Maintenance Notice Modal (正在维护中温馨弹窗) */}
      <AnimatePresence>
        {showMaintenanceModal && (
          <motion.div
            key="pet-maintenance-modal-backdrop"
            data-testid="pet-maintenance-modal"
            role="dialog"
            aria-modal="true"
            aria-label="宠物页面正在维护中提示"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setShowMaintenanceModal(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-[#4A3439]/48"
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 8 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              className="w-full max-w-[310px] rounded-3xl bg-gradient-to-b from-[#FFFDF9] to-[#FFF6F8] border border-[#F3DCE2] p-6 text-center space-y-4 shadow-[0_24px_50px_-12px_rgba(158,62,81,0.25)] relative overflow-hidden"
            >
              {/* Soft decorative glow */}
              <div className="absolute -top-10 -right-10 w-28 h-28 rounded-full bg-[#FFE5EC]/60 blur-xl pointer-events-none" />
              <div className="absolute -bottom-8 -left-8 w-24 h-24 rounded-full bg-[#FFF0E6]/60 blur-xl pointer-events-none" />

              {/* Cute Maintenance Icon */}
              <div className="relative mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FFE8EE] to-[#FFD5E0] border border-[#F3C4D0] flex items-center justify-center shadow-[0_8px_20px_-6px_rgba(217,83,111,0.2)]">
                <Wrench className="w-8 h-8 text-[#D9536F] animate-pulse" />
                <span className="absolute -bottom-1 -right-1 text-sm">🐾</span>
              </div>

              {/* Text Details */}
              <div className="space-y-1.5 relative z-10">
                <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#FFEAEF] text-[#D9536F] text-[0.6875rem] font-medium tracking-wide">
                  <Sparkles className="w-3 h-3" />
                  <span>萌宠小窝</span>
                </div>
                <h3 className="text-lg font-bold text-[#4A3E3D] tracking-tight">
                  正在维护中
                </h3>
                <p className="text-xs text-[#7A6B6A] leading-relaxed px-1">
                  萌宠小窝正在维护中，更多温馨陪伴与成长玩法正在精心升级，敬请期待哦～ ♡
                </p>
              </div>

              {/* Action Button */}
              <div className="pt-1 relative z-10">
                <button
                  type="button"
                  data-testid="pet-maintenance-dismiss-btn"
                  onClick={() => {
                    triggerHaptic(12);
                    setShowMaintenanceModal(false);
                  }}
                  className="w-full py-2.5 min-h-[42px] rounded-full bg-gradient-to-r from-[#FF7E98] to-[#FF6584] text-white text-xs font-semibold shadow-[0_10px_22px_-6px_rgba(255,101,132,0.4)] cursor-pointer active:scale-96 transition-all"
                >
                  好哒，我知道啦 ♡
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Maintenance Notice Pill */}
      <div
        data-testid="pet-maintenance-pill"
        onClick={() => {
          triggerHaptic(8);
          setShowMaintenanceModal(true);
        }}
        className={`w-full py-2 px-3.5 rounded-2xl border flex items-center justify-between text-xs cursor-pointer active:scale-98 transition-transform ${
          festival?.active && festival.theme === 'newyear'
            ? 'bg-[#1B1F42]/95 border-[#F0CA7E]/34 text-[#FCE0A6] shadow-[0_8px_20px_-6px_rgba(4,6,22,0.52)]'
            : 'bg-gradient-to-r from-[#FFF5F7] via-[#FFF9F6] to-[#FFF5F7] border-[#F3DCE2] text-[#8E4356] shadow-[0_4px_12px_-4px_rgba(158,62,81,0.08)]'
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="text-sm">🚧</span>
          <span
            className={`font-semibold ${
              festival?.active && festival.theme === 'newyear'
                ? 'text-[#FFF7EA]'
                : 'text-[#4A3439]'
            }`}
          >
            萌宠小窝正在维护中
          </span>
        </div>
        <span
          className={`text-[0.6875rem] px-2.5 py-0.5 rounded-full font-medium ${
            festival?.active && festival.theme === 'newyear'
              ? 'text-[#FCE0A6] bg-[#FFF3D6]/14 border border-[#F0CA7E]/38'
              : 'text-[#D9536F] bg-[#FFEAEF]'
          }`}
        >
          查看详情
        </span>
      </div>

      {/* ZONE 1: 极简樱花奶霜舞台 -> 节日专属主题舞台 */}
      {(() => {
        const isNYPet = Boolean(festival?.active && festival.theme === 'newyear');
        const isAnniPet = Boolean(
          festival?.active && festival.theme === 'anniversary'
        );
        const isBdayPet = Boolean(
          festival?.active && festival.theme === 'birthday'
        );
        const isMilePet = Boolean(
          festival?.active && festival.theme === 'milestone'
        );
        const stageBg = isNYPet
          ? 'linear-gradient(175deg, #15193A 0%, #24214C 60%, #34254D 100%)'
          : isAnniPet
          ? 'linear-gradient(175deg, #FFFBF2 0%, #FBF0DC 58%, #F8E5EC 100%)'
          : isBdayPet
          ? 'linear-gradient(175deg, #FFFDF6 0%, #FFF1D6 58%, #FFEAEF 100%)'
          : isMilePet
          ? 'linear-gradient(175deg, #FFFDFB 0%, #FFEBF2 60%, #FFF6EB 100%)'
          : activeNestTheme.gradient;

        return (
      <section
        aria-label="宠物形象主舞台"
        data-testid="pet-stage-zone"
        data-nest-theme={activeNestTheme.id}
        className="rounded-[26px] p-4 space-y-3 text-center relative overflow-hidden border transition-colors"
        style={{
          background: stageBg,
          borderColor: isNYPet
            ? 'rgba(242, 204, 130, 0.45)'
            : isAnniPet
            ? '#E5BE7C'
            : isBdayPet
            ? '#F3C58A'
            : isMilePet
            ? '#F2BCCF'
            : activeNestTheme.borderColor,
          boxShadow: isNYPet
            ? '0 16px 36px -10px rgba(4, 6, 22, 0.65)'
            : '0 8px 24px -8px rgba(190, 105, 128, 0.08)',
        }}
      >
        {/* Festive Stage Backdrop SVG (Lanterns + Moon / Gold Arch / Party Flags / Sakura Canopy) */}
        {festival?.active && (
          <svg
            viewBox="0 0 360 56"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 w-full h-14 opacity-95"
          >
            {isNYPet ? (
              <>
                {/* Midnight Rooftop Hanging Lanterns & Moon */}
                <path
                  d="M0 6 Q90 26 180 8 Q270 26 360 6"
                  fill="none"
                  stroke="#E8C27A"
                  strokeOpacity="0.65"
                  strokeWidth="1.2"
                />
                {[42, 108, 180, 252, 318].map((cx, i) => {
                  const cy = i === 2 ? 12 : 18;
                  const fill = ['#F8CE78', '#FF8FAB', '#FFE19E'][i % 3];
                  return (
                    <g key={cx}>
                      <circle cx={cx} cy={cy + 6} r="10" fill={fill} fillOpacity="0.22" />
                      <rect x={cx - 4} y={cy} width="8" height="10" rx="3.5" fill={fill} />
                    </g>
                  );
                })}
              </>
            ) : isBdayPet ? (
              <>
                <path
                  d="M0 4 Q90 24 180 8 Q270 24 360 4"
                  fill="none"
                  stroke="#D9A06C"
                  strokeWidth="1.2"
                />
                {[30, 74, 118, 162, 206, 250, 294, 336].map((cx, i) => (
                  <polygon
                    key={cx}
                    points={`${cx - 10},12 ${cx + 10},12 ${cx},26`}
                    fill={['#FF8DA6', '#F8CA6E', '#95D5B8', '#C7B4EE'][i % 4]}
                    fillOpacity="0.82"
                  />
                ))}
              </>
            ) : (
              <>
                <path
                  d="M0 4 Q90 22 180 6 Q270 22 360 4"
                  fill="none"
                  stroke={isAnniPet ? '#DFB460' : '#E89EB5'}
                  strokeWidth="1.2"
                  strokeDasharray="3 2"
                />
                {[36, 86, 138, 180, 224, 276, 324].map((cx, i) => {
                  const cy = i % 2 === 0 ? 12 : 9;
                  const fill = isAnniPet
                    ? ['#EAB95F', '#C8486B', '#F6D58F'][i % 3]
                    : ['#FF92B2', '#F5C470', '#FFC0D3'][i % 3];
                  return (
                    <g key={cx}>
                      <circle cx={cx} cy={cy} r="4.8" fill={fill} fillOpacity="0.28" />
                      <circle cx={cx} cy={cy} r="2.4" fill={fill} />
                    </g>
                  );
                })}
              </>
            )}
          </svg>
        )}

        {/* Compact Header */}
        <div className="flex items-center justify-between gap-2 text-left relative z-10 pt-1">
          <div className="flex items-center gap-1.5 min-w-0">
            <h2
              className={`typo-title-md truncate ${
                isNYPet ? 'text-[#FFF7EA]' : 'text-[#4A3439]'
              }`}
            >
              {pet.name}
            </h2>
            <button
              type="button"
              onClick={() => {
                setNameDraft(pet.name);
                setIsRenaming((v) => !v);
              }}
              aria-label="修改宠物昵称"
              className={`w-6 h-6 rounded-full flex items-center justify-center cursor-pointer shrink-0 ${
                isNYPet
                  ? 'text-[#C4BCE0] hover:text-[#FFF7EA]'
                  : 'text-[#9A7A82] hover:text-[#4A3439]'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
            <span
              data-testid="pet-stage-badge"
              className={`text-xs whitespace-nowrap ${
                isNYPet ? 'text-[#FCE0A6]' : 'text-[#8E4356]'
              }`}
            >
              Lv.{pet.level} · {activeStageMeta.label}
            </span>
          </div>

          <span
            data-testid="pet-nest-theme-badge"
            className={`text-[0.6875rem] px-2 py-0.5 rounded-full border whitespace-nowrap shrink-0 ${
              isNYPet
                ? 'text-[#FCE0A6] bg-[#FFF3D6]/12 border-[#F0CA7E]/45'
                : 'text-[#8E4356] bg-[#FFFBF9]/80 border-[#F3DCE2]'
            }`}
          >
            {isNYPet
              ? '🎆 跨年星夜阳台'
              : isAnniPet
              ? '🥂 周年金阁'
              : isBdayPet
              ? '🎂 生日派对屋'
              : isMilePet
              ? '🌸 樱花茶室'
              : activeNestTheme.badgeText}
          </span>
        </div>

        {isRenaming && (
          <form
            onSubmit={handleRenameSubmit}
            className="flex items-center gap-2 bg-[#FFFBF9] p-2 rounded-2xl border border-[#F3DCE2] relative z-10"
          >
            <input
              type="text"
              aria-label="输入宠物新名字"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              placeholder="输入新名字..."
              className="creamy-input flex-1 px-3 py-1 text-xs"
            />
            <button
              type="submit"
              className="px-3 py-1 rounded-xl bg-[#E5738A] text-white text-xs font-medium cursor-pointer shrink-0"
            >
              保存
            </button>
          </form>
        )}

        {/* Center Pet Stage */}
        <div className="py-1 flex flex-col items-center justify-center relative">
          {festival?.active && (
            <div
              data-testid="pet-festival-greeting"
              className={`relative z-10 mb-1.5 px-3 py-1 rounded-full text-[0.6875rem] font-medium border max-w-[290px] truncate ${
                isNYPet
                  ? 'bg-[#111532]/82 border-[#F0CA7E]/48 text-[#FCE2AC]'
                  : isAnniPet
                  ? 'bg-[#5E1D31] border-[#E8C07A]/65 text-[#FFF6E5]'
                  : 'bg-[#FFF8EA]/95 border-[#ECD2A2] text-[#7D5124]'
              }`}
            >
              {festival.petGreeting}
            </div>
          )}
          <div
            data-testid="pet-speech-bubble"
            className={`relative z-10 inline-block max-w-[260px] rounded-2xl px-3.5 py-1.5 text-xs border mb-2 shadow-2xs truncate ${
              isNYPet
                ? 'bg-[#161A3A]/92 text-[#FFF7EA] border-[#F0CA7E]/32'
                : 'bg-[#FFFBF9]/95 text-[#6B4C53] border-[#F3DCE2]'
            }`}
          >
            “{pet.statusBubble}”
          </div>

          <motion.div
            ref={petBounceRef}
            key={`${currentSpecies}-${currentStage}`}
            initial={{ scale: 0.95, rotate: currentStage === 'egg' ? -2 : 0 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => handleBodyTouch('head')}
            className="relative z-10 cursor-pointer select-none"
          >
            {/* Floating Festive Headpiece Emblem Above Mochi */}
            {festival?.active && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 text-lg leading-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)]"
              >
                {isNYPet
                  ? '🎆'
                  : isAnniPet
                  ? '👑'
                  : isBdayPet
                  ? '🎉'
                  : '🌸'}
              </span>
            )}
            <MochiPetIllustration
              accessory={pet.accessory}
              lastAction={pet.lastAction}
              speciesId={currentSpecies}
              stage={currentStage}
            />
          </motion.div>

          {/* Compact 3-Button Touch Strip */}
          <div
            aria-label="部位触碰小彩蛋"
            data-testid="pet-body-touch-strip"
            className={`relative z-10 mt-1.5 inline-flex items-center gap-1 p-1 rounded-full border ${
              isNYPet
                ? 'bg-[#141835]/90 border-[#F0CA7E]/32'
                : 'bg-[#FFFBF9]/90 border-[#F3DCE2]'
            }`}
          >
            <button
              type="button"
              onClick={() => handleBodyTouch('head')}
              data-testid="pet-body-head"
              className={`px-2.5 py-0.5 rounded-full text-[0.6875rem] font-medium transition-colors cursor-pointer ${
                isNYPet
                  ? lastTouchedZone === 'head'
                    ? 'bg-[#F8CE78]/25 text-[#FCE2AC]'
                    : 'text-[#D6CEE8] hover:bg-white/10'
                  : lastTouchedZone === 'head'
                  ? 'bg-[#FCE4EA] text-[#8E4356]'
                  : 'text-[#6B4C53] hover:bg-[#FDF2F5]'
              }`}
            >
              摸头
            </button>
            <button
              type="button"
              onClick={() => handleBodyTouch('cheek')}
              data-testid="pet-body-cheek"
              className={`px-2.5 py-0.5 rounded-full text-[0.6875rem] font-medium transition-colors cursor-pointer ${
                isNYPet
                  ? lastTouchedZone === 'cheek'
                    ? 'bg-[#F8CE78]/25 text-[#FCE2AC]'
                    : 'text-[#D6CEE8] hover:bg-white/10'
                  : lastTouchedZone === 'cheek'
                  ? 'bg-[#FCE4EA] text-[#8E4356]'
                  : 'text-[#6B4C53] hover:bg-[#FDF2F5]'
              }`}
            >
              戳脸
            </button>
            <button
              type="button"
              onClick={() => handleBodyTouch('belly')}
              data-testid="pet-body-belly"
              className={`px-2.5 py-0.5 rounded-full text-[0.6875rem] font-medium transition-colors cursor-pointer ${
                isNYPet
                  ? lastTouchedZone === 'belly'
                    ? 'bg-[#F8CE78]/25 text-[#FCE2AC]'
                    : 'text-[#D6CEE8] hover:bg-white/10'
                  : lastTouchedZone === 'belly'
                  ? 'bg-[#FCE4EA] text-[#8E4356]'
                  : 'text-[#6B4C53] hover:bg-[#FDF2F5]'
              }`}
            >
              挠肚
            </button>
          </div>
        </div>

        {/* Compact Status & EXP Strip */}
        <div
          aria-label="宠物属性状态区"
          data-testid="pet-attributes-zone"
          className={`relative z-10 rounded-2xl border p-3 space-y-2.5 text-left ${
            isNYPet
              ? 'bg-[#141836]/92 border-[#F0CA7E]/30'
              : 'bg-[#FFFBF9]/95 border-[#F3DCE2]'
          }`}
        >
          <div data-testid="pet-exp-card" className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span
                className={`font-medium truncate ${
                  isNYPet ? 'text-[#DED6F0]' : 'text-[#6B4C53]'
                }`}
              >
                {nextStageMeta
                  ? `下级解锁：${nextStageMeta.unlockFeature.replace('解锁', '')}`
                  : '已解锁全部 6 阶形态'}
              </span>
              <span
                data-testid="pet-level-exp"
                className={`tabular-nums font-semibold whitespace-nowrap shrink-0 ${
                  isNYPet ? 'text-[#FCE0A6]' : 'text-[#8E4356]'
                }`}
              >
                <span data-testid="pet-exp-percent">
                  EXP {pet.exp}/{pet.maxExp}
                </span>
              </span>
            </div>

            <div
              role="progressbar"
              aria-label="宠物经验值进度条"
              aria-valuenow={pet.exp}
              aria-valuemin={0}
              aria-valuemax={pet.maxExp}
              data-testid="pet-exp-progressbar"
              className={`w-full h-1.5 rounded-full overflow-hidden ${
                isNYPet ? 'bg-[#292D56]' : 'bg-[#F7E4E8]'
              }`}
            >
              <div
                className="w-full h-full rounded-full origin-left transition-transform duration-300 ease-out"
                style={{
                  transform: `scaleX(${expPercent / 100})`,
                  background: isNYPet
                    ? 'linear-gradient(90deg, #A3AEF8 0%, #F8CE78 100%)'
                    : 'linear-gradient(90deg, #F296A8 0%, #E06D85 100%)',
                }}
              />
            </div>
          </div>

          <div
            className={`pt-2 border-t grid grid-cols-4 gap-1 text-center text-xs ${
              isNYPet ? 'border-[#F0CA7E]/22' : 'border-[#F4DCE2]/70'
            }`}
          >
            <div data-testid="pet-status-card-fullness">
              <span
                className={`mr-1 ${
                  isNYPet ? 'text-[#B8AFD6]' : 'text-[#9A7A82]'
                }`}
              >
                饱食
              </span>
              <span
                data-testid="pet-fullness-val"
                className={`font-semibold tabular-nums ${
                  isNYPet ? 'text-[#FFF7EA]' : 'text-[#4A3439]'
                }`}
              >
                {pet.fullness}%
              </span>
            </div>
            <div data-testid="pet-status-card-mood">
              <span
                className={`mr-1 ${
                  isNYPet ? 'text-[#B8AFD6]' : 'text-[#9A7A82]'
                }`}
              >
                心情
              </span>
              <span
                data-testid="pet-mood-val"
                className={`font-semibold tabular-nums ${
                  isNYPet ? 'text-[#FF98B4]' : 'text-[#D95B76]'
                }`}
              >
                {pet.mood}%
              </span>
            </div>
            <div>
              <span
                className={`mr-1 ${
                  isNYPet ? 'text-[#B8AFD6]' : 'text-[#9A7A82]'
                }`}
              >
                清洁
              </span>
              <span
                data-testid="pet-cleanliness-val"
                className={`font-semibold tabular-nums ${
                  isNYPet ? 'text-[#FFF7EA]' : 'text-[#4A3439]'
                }`}
              >
                {cleanliness}%
              </span>
            </div>
            <div>
              <span
                className={`mr-1 ${
                  isNYPet ? 'text-[#B8AFD6]' : 'text-[#9A7A82]'
                }`}
              >
                元气
              </span>
              <span
                data-testid="pet-energy-val"
                className={`font-semibold tabular-nums ${
                  isNYPet ? 'text-[#FFF7EA]' : 'text-[#4A3439]'
                }`}
              >
                {pet.energy}%
              </span>
            </div>
          </div>
        </div>
      </section>
        );
      })()}

      {/* ZONE 2: 简洁投喂与逐级解锁互动区 (每项每日限 1 次) */}
      <section
        aria-label="宠物互动操作区"
        data-testid="pet-actions-zone"
        className="rounded-[26px] bg-[#FFFBF9] border border-[#F4DCE2] p-4 space-y-3"
        style={{
          boxShadow: '0 8px 24px -8px rgba(190, 105, 128, 0.07)',
        }}
      >
        <div className="flex items-center justify-between gap-2 px-0.5">
          <span className="text-xs font-semibold text-[#6E565B]">
            甜点投喂与日常照料
          </span>
          <span
            data-testid="pet-sugar-balance"
            className="px-2.5 py-0.5 rounded-full bg-[#FFF5F7] border border-[#F3DCE2] text-[#9E3E51] text-xs font-semibold tabular-nums inline-flex items-center gap-1 shrink-0"
          >
            <SugarCubeIcon className="w-3.5 h-3.5 shrink-0" />
            <span>持有 {heartPoints} 方糖</span>
          </span>
        </div>

        {/* Dessert Selector (Sakura Jelly & Caramel Pudding unlock at Lv.3) */}
        <div className="space-y-2">
          <div className="grid grid-cols-3 gap-2">
            {PET_TREATS_CATALOG.map((treat) => {
              const unlocked = pet.level >= treat.minLevel;
              const isSelected = selectedTreatId === treat.id;
              return (
                <button
                  key={treat.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => unlocked && setSelectedTreatId(treat.id)}
                  data-testid={`select-treat-${treat.id}`}
                  className={`p-2 rounded-2xl text-left transition-all border ${
                    !unlocked
                      ? 'bg-[#FDF4F6]/60 border-[#F3DCE2]/70 opacity-65 cursor-not-allowed'
                      : isSelected
                      ? 'bg-[#FDF2F5] border-[#E5738A] cursor-pointer'
                      : 'bg-[#FFFBF9] border-[#F3DCE2] hover:bg-[#FFF6F8] cursor-pointer'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-xs">
                    <span className="font-semibold text-[#4A3439] truncate">
                      {treat.name}
                    </span>
                    {unlocked ? (
                      <span className="text-[0.625rem] text-[#8E4356] tabular-nums shrink-0">
                        -{treat.sugarCost}糖
                      </span>
                    ) : (
                      <Lock className="w-3 h-3 text-[#9A7A82] shrink-0" />
                    )}
                  </div>
                  <p className="text-[0.625rem] text-[#9A7A82] mt-0.5 truncate">
                    {unlocked ? treat.subtitle : `Lv.${treat.minLevel} 解锁`}
                  </p>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleFeedSelectedTreat}
            data-testid="pet-feed-btn"
            className="w-full py-2.5 px-4 min-h-[42px] rounded-2xl text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap"
            style={{
              background: 'linear-gradient(135deg, #F08A9D 0%, #E06D85 100%)',
            }}
          >
            <Utensils className="w-3.5 h-3.5 shrink-0" />
            <span>
              投喂{selectedTreat.name} (-{selectedTreat.sugarCost}方糖 · EXP+
              {selectedTreat.expGain})
            </span>
          </button>
        </div>

        {/* 4 Daily Care Buttons (Progressive Unlock Lv.1 -> Lv.4, 1/day limit) */}
        <div className="grid grid-cols-4 gap-2 pt-1">
          {careActions.map((item) => {
            const unlocked = pet.level >= item.unlockLevel;
            const used = dailyCounts[item.action] ?? 0;
            const remaining = Math.max(0, PET_DAILY_ACTION_LIMIT - used);
            const isCapReached = remaining === 0;

            return (
              <button
                key={item.action}
                type="button"
                disabled={!unlocked}
                onClick={() => unlocked && handleActionClick(item.action)}
                data-testid={item.testId}
                className={`py-2 px-1 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-colors ${
                  !unlocked
                    ? 'bg-[#FDF4F6]/60 border-[#F3DCE2]/70 text-[#B0959C] cursor-not-allowed'
                    : isCapReached
                    ? 'bg-[#FDF2F5]/75 border-[#F3DCE2] text-[#8E6D74] cursor-pointer'
                    : 'bg-[#FFFBF9] hover:bg-[#FFF6F8] border-[#F3DCE2] text-[#4A3439] cursor-pointer'
                }`}
              >
                {unlocked ? (
                  item.icon
                ) : (
                  <Lock className="w-3.5 h-3.5 text-[#B0959C]" />
                )}
                <span className="text-xs font-medium">{item.label}</span>
                <span
                  data-testid={`${item.testId}-quota`}
                  className="text-[0.625rem] text-[#9A7A82] tabular-nums whitespace-nowrap"
                >
                  {!unlocked
                    ? `Lv.${item.unlockLevel}解锁`
                    : isCapReached
                    ? '已互动'
                    : `今日1/1`}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ZONE 3: 精简四合一抽屉（6阶形态图鉴 / 装扮 / 旅行 / 合养） */}
      <section
        aria-label="萌宠更多功能"
        data-testid="pet-drawer-zone"
        className="rounded-[26px] bg-[#FFFBF9] border border-[#F4DCE2] p-4 space-y-3"
        style={{
          boxShadow: '0 8px 24px -8px rgba(190, 105, 128, 0.07)',
        }}
      >
        <div
          role="tablist"
          aria-label="宠物扩展面板切换"
          className="relative grid grid-cols-4 p-1 rounded-2xl bg-[#FDF4F6] border border-[#F3DCE2]"
        >
          {/* 120Hz Sliding Active Pill */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-1 inset-x-1"
          >
            <div
              style={{
                transform: `translate3d(${activeSubTabIdx * 100}%, 0, 0)`,
              }}
              className="h-full w-1/4 px-0.5 transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)]"
            >
              <div className="w-full h-full rounded-xl bg-[#FFFBF9] shadow-2xs border border-[#F3DCE2]" />
            </div>
          </div>

          <button
            type="button"
            role="tab"
            aria-selected={activeSubTab === 'diary'}
            onClick={() => selectSubTab('diary')}
            data-testid="pet-subtab-diary"
            className={`relative z-10 py-1.5 px-1 rounded-xl text-xs font-medium transition-colors cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap ${
              activeSubTab === 'diary'
                ? 'text-[#8E4356] font-semibold'
                : 'text-[#9A7A82]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-[#E06D85] shrink-0" />
            <span>图鉴</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeSubTab === 'customize'}
            onClick={() => selectSubTab('customize')}
            data-testid="pet-subtab-customize"
            className={`relative z-10 py-1.5 px-1 rounded-xl text-xs font-medium transition-colors cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap ${
              activeSubTab === 'customize'
                ? 'text-[#8E4356] font-semibold'
                : 'text-[#9A7A82]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#E06D85] shrink-0" />
            <span>装扮</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeSubTab === 'travel'}
            onClick={() => selectSubTab('travel')}
            data-testid="pet-subtab-travel"
            className={`relative z-10 py-1.5 px-1 rounded-xl text-xs font-medium transition-colors cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap ${
              activeSubTab === 'travel'
                ? 'text-[#8E4356] font-semibold'
                : 'text-[#9A7A82]'
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-[#E06D85] shrink-0" />
            <span>旅行</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeSubTab === 'tasks'}
            onClick={() => selectSubTab('tasks')}
            data-testid="pet-subtab-tasks"
            className={`relative z-10 py-1.5 px-1 rounded-xl text-xs font-medium transition-colors cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap ${
              activeSubTab === 'tasks'
                ? 'text-[#8E4356] font-semibold'
                : 'text-[#9A7A82]'
            }`}
          >
            <Gift className="w-3.5 h-3.5 text-[#E06D85] shrink-0" />
            <span>合养</span>
            {claimableTaskCount > 0 && (
              <span className="creamy-badge-pop w-4 h-4 shrink-0 rounded-full bg-[#E06D85] text-white text-[0.625rem] inline-flex items-center justify-center">
                {claimableTaskCount}
              </span>
            )}
          </button>
        </div>

        <motion.div
          key={`pet-subpanel-${activeSubTab}`}
          initial={subTabDir !== 0 ? { opacity: 0.86, x: subTabDir * 12 } : false}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        >
        {/* Tab 1: 6-Stage Evolution Compendium & Unlock Roadmap */}
        {activeSubTab === 'diary' && (
          <div className="space-y-3 pt-0.5">
            <div className="grid grid-cols-3 gap-2">
              {PET_STAGE_CATALOG.map((stageItem) => {
                const unlocked = pet.level >= stageItem.minLevel;
                const active = currentStage === stageItem.stage;
                return (
                  <button
                    key={stageItem.stage}
                    type="button"
                    onClick={() => onSwitchStage(stageItem.stage)}
                    data-testid={`stage-tab-${stageItem.stage}`}
                    className={`p-2.5 rounded-2xl border text-left transition-all cursor-pointer space-y-0.5 ${
                      active
                        ? 'bg-[#FDF2F5] border-[#E5738A]'
                        : unlocked
                        ? 'bg-[#FFFBF9] border-[#F3DCE2]'
                        : 'bg-[#FDF4F6]/50 border-[#F3DCE2]/60 opacity-70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-xs">
                      <span className="font-semibold text-[#4A3439] truncate">
                        {stageItem.label}
                      </span>
                      <span className="text-[0.625rem] text-[#8E4356] shrink-0">
                        Lv.{stageItem.minLevel}
                      </span>
                    </div>
                    <p className="text-[0.625rem] text-[#9A7A82] truncate">
                      {stageItem.unlockFeature.replace('解锁', '')}
                    </p>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onOpenPetDiary}
              aria-label="打开小窝成长手记二级页面"
              className="w-full py-2 rounded-2xl bg-[#FCE8EE] text-[#8E4356] text-xs font-medium inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <span>成长手记 ({pet.diary.length})</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Tab 2: Customize (Nest Theme + Headwear Lv.2 + Species Lv.4) */}
        {activeSubTab === 'customize' && (
          <div className="space-y-3 pt-0.5">
            {/* Nest Background Theme Switcher */}
            <div className="space-y-1.5">
              <div className="text-[0.6875rem] font-medium text-[#8E4356]">
                小窝背景主题
              </div>
              <div className="grid grid-cols-3 gap-2">
                {PET_NEST_THEMES.map((theme) => {
                  const unlocked = pet.level >= theme.minLevel;
                  const active = currentNestThemeId === theme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => onChangeNestTheme?.(theme.id)}
                      data-testid={`select-nest-theme-${theme.id}`}
                      className={`p-2 rounded-2xl text-left border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#FDF2F5] border-[#E5738A]'
                          : unlocked
                          ? 'bg-[#FFFBF9] border-[#F3DCE2]'
                          : 'bg-[#FDF4F6]/60 border-[#F3DCE2]/60 opacity-70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 text-xs">
                        <span className="font-semibold text-[#4A3439] truncate">
                          {theme.name}
                        </span>
                        {!unlocked && (
                          <Lock className="w-3 h-3 text-[#9A7A82] shrink-0" />
                        )}
                      </div>
                      <p className="text-[0.625rem] text-[#9A7A82] truncate mt-0.5">
                        {unlocked ? theme.shortDesc : `Lv.${theme.minLevel} 解锁`}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {pet.level < 2 ? (
              <div className="rounded-2xl bg-[#FDF4F6] border border-[#F3DCE2] p-3 text-center text-xs text-[#8E4356]">
                🔒 升至 Lv.2（破壳幼崽）解锁「头饰装扮」
              </div>
            ) : (
              <div className="grid grid-cols-5 gap-1.5">
                {ACCESSORIES.map((acc) => {
                  const active = pet.accessory === acc.id;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => onChangeAccessory(acc.id)}
                      className={`py-1.5 px-1 rounded-xl text-xs font-medium cursor-pointer whitespace-nowrap border ${
                        active
                          ? 'bg-[#E5738A] text-white border-[#E5738A]'
                          : 'bg-[#FFFBF9] text-[#6B4C53] border-[#F3DCE2]'
                      }`}
                    >
                      {acc.label}
                    </button>
                  );
                })}
              </div>
            )}

            {pet.level < 4 ? (
              <div className="rounded-2xl bg-[#FDF4F6] border border-[#F3DCE2] p-3 text-center text-xs text-[#8E4356]">
                🔒 升至 Lv.4（元气少年）解锁「萌宠品种切换」
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {PET_SPECIES_CATALOG.map((sp) => {
                  const active = currentSpecies === sp.id;
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => onSelectSpecies(sp.id)}
                      data-testid={`select-species-${sp.id}`}
                      className={`p-2.5 rounded-2xl text-left border cursor-pointer ${
                        active
                          ? 'bg-[#FDF2F5] border-[#E5738A]'
                          : 'bg-[#FFFBF9] border-[#F3DCE2]'
                      }`}
                    >
                      <div className="text-xs font-semibold text-[#4A3439]">
                        {sp.breed}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Outing Travel (Unlocks at Lv.5) */}
        {activeSubTab === 'travel' && (
          <div className="space-y-3 pt-0.5">
            {pet.level < 5 ? (
              <div className="rounded-2xl bg-[#FDF4F6] border border-[#F3DCE2] p-4 text-center space-y-1">
                <div className="text-xs font-semibold text-[#8E4356]">
                  🔒 Lv.5（樱花仙子）解锁「外出小旅行」
                </div>
                <p className="text-[0.6875rem] text-[#9A7A82]">
                  慢慢陪伴长大后，萌宠会去邮局与草坪寄回明信片与糖果纸条
                </p>
              </div>
            ) : activeTravel && activeTravelDest ? (
              <div
                data-testid="pet-travel-active-card"
                className="rounded-2xl bg-[#FDF2F5] border border-[#F3DCE2] p-3.5 space-y-2.5 text-center"
              >
                <div className="text-xs font-medium text-[#8E4356]">
                  🎒 正在「{activeTravelDest.name}」散步
                </div>
                <button
                  type="button"
                  onClick={() => onCompleteTravel?.()}
                  data-testid="pet-travel-complete-btn"
                  className="w-full py-2 px-4 rounded-xl text-white text-xs font-semibold cursor-pointer"
                  style={{
                    background:
                      'linear-gradient(135deg, #F08A9D 0%, #E06D85 100%)',
                  }}
                >
                  迎回并拆开明信片 (+15 EXP · 附赠奇遇纸条)
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="grid grid-cols-3 gap-2">
                  {PET_DESTINATIONS_CATALOG.map((dest) => {
                    const active = selectedDestId === dest.id;
                    return (
                      <button
                        key={dest.id}
                        type="button"
                        onClick={() => setSelectedDestId(dest.id)}
                        data-testid={`travel-dest-${dest.id}`}
                        className={`p-2.5 rounded-2xl text-center border cursor-pointer ${
                          active
                            ? 'bg-[#FDF2F5] border-[#E5738A]'
                            : 'bg-[#FFFBF9] border-[#F3DCE2]'
                        }`}
                      >
                        <div className="text-xs font-semibold text-[#4A3439]">
                          {dest.name}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => onStartTravel?.(selectedDestId)}
                  data-testid="pet-travel-start-btn"
                  className="w-full py-2 rounded-2xl bg-[#FCE8EE] text-[#8E4356] text-xs font-semibold cursor-pointer"
                >
                  出发去散步
                </button>
              </div>
            )}

            {postcards.length > 0 && (
              <div className="rounded-2xl bg-[#FFFBF9] border border-[#F3DCE2] p-3 space-y-1.5">
                <div className="flex items-center justify-between text-[0.6875rem] text-[#8E4356]">
                  <span className="font-medium flex items-center gap-1 truncate">
                    <Mail className="w-3.5 h-3.5 text-[#E06D85] shrink-0" />
                    <span className="truncate">{postcards[0].title}</span>
                  </span>
                  <span className="text-[#9A7A82] shrink-0">
                    {postcards[0].souvenir}
                  </span>
                </div>
                <p className="text-xs text-[#6B4C53] truncate">
                  “{postcards[0].message}”
                </p>
                {postcards[0].surpriseNote && (
                  <div
                    data-testid="pet-travel-surprise-badge"
                    className="rounded-xl bg-[#FDF2F5] px-2.5 py-1 text-[0.6875rem] text-[#8E4356] truncate"
                  >
                    🍬 奇遇联动：已捎回 1 张情话纸条存入「恋爱糖果罐」
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Compact Co-Parenting Tasks */}
        {activeSubTab === 'tasks' && (
          <div className="space-y-2 pt-0.5">
            {(pet.dailyTasks || []).map((task) => (
              <div
                key={task.id}
                className="rounded-2xl bg-[#FFFBF9] border border-[#F3DCE2] px-3 py-2.5 flex items-center justify-between gap-2 text-xs"
              >
                <span className="text-[#4A3439] font-medium truncate">
                  {task.title} (+{task.rewardExp} EXP)
                </span>

                {task.claimed ? (
                  <span className="text-[#9A7A82] inline-flex items-center gap-0.5 shrink-0">
                    <Check className="w-3.5 h-3.5" />
                    <span>已领</span>
                  </span>
                ) : task.completed ? (
                  <button
                    type="button"
                    onClick={() => onClaimTask(task.id)}
                    data-testid={`claim-pet-task-${task.id}`}
                    className="px-3 py-1 rounded-xl bg-[#E5738A] text-white text-xs font-medium cursor-pointer shrink-0"
                  >
                    领取
                  </button>
                ) : (
                  <span className="text-[#9A7A82] shrink-0">待完成</span>
                )}
              </div>
            ))}
          </div>
        )}
        </motion.div>
      </section>
    </div>
  );
});
