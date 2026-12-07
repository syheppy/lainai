import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Edit3,
  Heart,
  Minus,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  CouponEdgeStampId,
  CouponTicketTheme,
  CustomCouponDraft,
  MenuIllustration,
  MenuItem,
} from '../types/creamy';
import {
  ALL_COUPON_ILLUSTRATIONS,
  COUPON_EDGE_STAMPS,
  COUPON_THEME_PALETTES,
} from '../utils/creamyLogic';
import {
  CouponCoverArt,
  CouponEdgeStampIcon,
  MenuFoodIllustration,
} from './CreamyCouponIllustrations';
import { SugarCubeIcon } from './SugarCubeIcon';

interface CouponStudioSecondaryViewProps {
  menu: MenuItem[];
  heartPoints: number;
  partnerAName: string;
  partnerBName: string;
  initialEditMenuId?: string;
  onBack: () => void;
  onCreateCustomCoupon: (draft: CustomCouponDraft) => void;
  onUpdateCustomCoupon: (
    menuId: string,
    updates: Partial<CustomCouponDraft>
  ) => void;
  onDeleteCustomCoupon: (menuId: string) => void;
}

const THEME_KEYS: CouponTicketTheme[] = [
  'rose',
  'peach',
  'matcha',
  'caramel',
  'lavender',
];

const QUICK_PRICES = [0, 1, 2, 3, 5];

const PAPER_EDGE_POSITIONS = [
  'top-12 left-2 -rotate-12',
  'top-12 right-2 rotate-12',
  'bottom-[72px] left-2.5 rotate-6',
  'bottom-[72px] right-2.5 -rotate-8',
];

export const CouponStudioSecondaryView: React.FC<
  CouponStudioSecondaryViewProps
> = ({
  menu,
  partnerBName,
  initialEditMenuId,
  onBack,
  onCreateCustomCoupon,
  onUpdateCustomCoupon,
  onDeleteCustomCoupon,
}) => {
  const [studioTab, setStudioTab] = useState<'create' | 'shelf'>('create');
  const [editingItemId, setEditingItemId] = useState<string | null>(null);

  // WYSIWYG Coupon Paper States
  const [customName, setCustomName] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [customCost, setCustomCost] = useState<number>(3);
  const [customIcon, setCustomIcon] = useState<MenuIllustration>('hug_card');
  const [ticketTheme, setTicketTheme] = useState<CouponTicketTheme>('rose');
  const [edgeStamps, setEdgeStamps] = useState<CouponEdgeStampId[]>([
    'balloon',
    'cat_paw',
  ]);
  const [showAllIcons, setShowAllIcons] = useState(false);

  // Tactile Edge-Glow Feedback State when adjusting coupon configuration
  const [isEdgeGlowing, setIsEdgeGlowing] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const glowTimerRef = useRef<number | null>(null);

  const triggerEdgeGlow = () => {
    setIsEdgeGlowing(true);
    if (glowTimerRef.current) {
      window.clearTimeout(glowTimerRef.current);
    }
    glowTimerRef.current = window.setTimeout(() => {
      setIsEdgeGlowing(false);
    }, 680);
  };

  useEffect(() => {
    return () => {
      if (glowTimerRef.current) {
        window.clearTimeout(glowTimerRef.current);
      }
    };
  }, []);

  const resetStudioForm = () => {
    setEditingItemId(null);
    setCustomName('');
    setCustomDesc('');
    setCustomCost(3);
    setCustomIcon('hug_card');
    setTicketTheme('rose');
    setEdgeStamps(['balloon', 'cat_paw']);
  };

  const openEditStudio = (item: MenuItem) => {
    setEditingItemId(item.id);
    setCustomName(item.name);
    setCustomDesc(item.description);
    setCustomCost(item.heartCost);
    setCustomIcon(item.illustration || 'hug_card');
    setTicketTheme(item.ticketTheme || 'rose');
    setEdgeStamps(item.edgeStamps ?? []);
    setStudioTab('create');
    triggerEdgeGlow();
  };

  useEffect(() => {
    if (initialEditMenuId) {
      const target = menu.find((m) => m.id === initialEditMenuId);
      if (target) {
        openEditStudio(target);
      }
    }
  }, [initialEditMenuId, menu]);

  const toggleEdgeStamp = (stampId: CouponEdgeStampId) => {
    triggerEdgeGlow();
    setEdgeStamps((prev) => {
      if (prev.includes(stampId)) {
        return prev.filter((id) => id !== stampId);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), stampId];
      }
      return [...prev, stampId];
    });
  };

  const currentIllustrationLabel =
    ALL_COUPON_ILLUSTRATIONS.find((o) => o.id === customIcon)?.label ||
    '暖心熊抱';

  const handleSaveCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedName =
      customName.trim() || `${currentIllustrationLabel}特权券`;

    const draft: CustomCouponDraft = {
      name: resolvedName,
      description:
        customDesc.trim() || '专属定制的心意特权券，亮出此券即刻温柔兑现 ♡',
      category: '心动卡券',
      heartCost: Math.max(0, Number(customCost) || 0),
      prepMinutes: 15,
      illustration: customIcon,
      tag: '专属定制',
      coverMode: 'illustration',
      ticketTheme,
      edgeStamps,
      stampText: '凭券兑现',
      validityText: '长期有效',
      maxUses: null,
      assignee: `由 ${partnerBName} 兑现`,
      promiseClause: '凭此券召唤，对方不得以任何理由推脱耍赖 ♡',
    };

    if (editingItemId) {
      onUpdateCustomCoupon(editingItemId, draft);
      resetStudioForm();
      onBack();
    } else {
      onCreateCustomCoupon(draft);
      resetStudioForm();
      onBack();
    }
  };

  const palette =
    COUPON_THEME_PALETTES[ticketTheme] || COUPON_THEME_PALETTES.rose;

  const activeGlow = isEdgeGlowing || isInputFocused;

  return (
    <div
      aria-label="定制心意礼券二级页面"
      data-testid="coupon-studio-secondary-page"
      className="space-y-4 pb-8"
    >
      {/* Minimalist Header & Mode Switcher */}
      <div className="flex items-center justify-between gap-3 px-1">
        <div>
          <h2 className="typo-headline-sm text-[#4A3E3D]">
            {editingItemId ? '修改心意礼券' : '定制心意礼券'}
          </h2>
          <p className="text-xs text-[#9A8987] mt-0.5">
            选画、加盖边缘小印章、提笔写下专属心意
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-full bg-[#FFF5F7] border border-[#F5DCE4] shrink-0">
          <button
            type="button"
            data-testid="studio-tab-create"
            onClick={() => setStudioTab('create')}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
              studioTab === 'create'
                ? 'bg-[#FFFFFF] text-[#9E3E51] font-semibold shadow-2xs'
                : 'text-[#9A7880] hover:text-[#4A3E3D]'
            }`}
          >
            {editingItemId ? '编辑礼券' : '手写新券'}
          </button>
          <button
            type="button"
            data-testid="studio-tab-shelf"
            onClick={() => setStudioTab('shelf')}
            className={`px-3 py-1 rounded-full text-xs font-medium tabular-nums transition-all cursor-pointer ${
              studioTab === 'shelf'
                ? 'bg-[#FFFFFF] text-[#9E3E51] font-semibold shadow-2xs'
                : 'text-[#9A7880] hover:text-[#4A3E3D]'
            }`}
          >
            礼券架 ({menu.length})
          </button>
        </div>
      </div>

      {studioTab === 'create' ? (
        <form onSubmit={handleSaveCoupon} className="space-y-5">
          {/* =================================================================
           * Direct WYSIWYG Perforated Tear-Off Love Coupon Card
           * Steady card posture (no idle bobbing) + subtle edge glow on edit
           * =============================================================== */}
          <article
            data-testid="live-coupon-preview"
            data-glow-active={activeGlow ? 'true' : 'false'}
            style={{
              background: activeGlow
                ? palette.selectedGradient
                : palette.cardGradient,
              borderColor: activeGlow ? palette.selectedBorder : palette.border,
              boxShadow: activeGlow
                ? `0 0 0 3.5px ${palette.swatchColor}30, 0 18px 40px -12px ${palette.swatchColor}42`
                : '0 14px 32px -14px rgba(158, 62, 81, 0.13)',
            }}
            className="relative rounded-[28px] border overflow-hidden transition-all duration-300"
          >
            {/* Subtle luminous edge-glow ring when user adjusts config */}
            <div
              aria-hidden="true"
              data-testid="coupon-edge-glow-ring"
              style={{
                borderColor: palette.selectedBorder,
                opacity: activeGlow ? 0.6 : 0,
              }}
              className="pointer-events-none absolute inset-0 rounded-[28px] border-2 transition-opacity duration-300 z-20"
            />

            {/* Hand-Drawn Decorative Stamps Printed on the Coupon Paper Edges */}
            {edgeStamps.map((stampId, idx) => {
              const stampMeta = COUPON_EDGE_STAMPS.find(
                (s) => s.id === stampId
              );
              return (
                <button
                  key={`${stampId}-${idx}`}
                  type="button"
                  onClick={() => toggleEdgeStamp(stampId)}
                  title={`点击移除边缘「${stampMeta?.label || ''}」印章`}
                  data-testid={`coupon-paper-edge-stamp-${stampId}`}
                  style={{
                    borderColor: palette.selectedBorder,
                  }}
                  className={`absolute ${
                    PAPER_EDGE_POSITIONS[idx % PAPER_EDGE_POSITIONS.length]
                  } z-20 w-8 h-8 rounded-full bg-[#FFFDF9]/92 border border-dashed shadow-2xs flex items-center justify-center cursor-pointer hover:scale-110 active:scale-95 transition-transform`}
                >
                  <CouponEdgeStampIcon type={stampId} className="w-5 h-5" />
                </button>
              );
            })}

            {/* Upper Coupon Section */}
            <div className="p-4.5 pb-3.5 space-y-3.5">
              {/* Top Ticket Meta Row + 5 Paper Theme Swatch Dots */}
              <div className="flex items-center justify-between gap-2">
                <span
                  style={{ color: palette.accentText }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold"
                >
                  <Heart className="w-3.5 h-3.5 text-[#FF8A9E] fill-[#FF8A9E]" />
                  <span>专属心意特权券</span>
                </span>

                <div
                  aria-label="礼券纸张配色"
                  className="flex items-center gap-2 bg-[#FFFDF9]/85 px-2.5 py-1 rounded-full border border-[#F3DCE2]"
                >
                  {THEME_KEYS.map((tKey) => {
                    const p = COUPON_THEME_PALETTES[tKey];
                    const active = ticketTheme === tKey;
                    return (
                      <button
                        key={tKey}
                        type="button"
                        data-testid={`coupon-theme-${tKey}`}
                        onClick={() => {
                          setTicketTheme(tKey);
                          triggerEdgeGlow();
                        }}
                        aria-label={`切换${p.label}票面`}
                        title={p.label}
                        style={{
                          backgroundColor: p.swatchColor,
                        }}
                        className={`w-4 h-4 rounded-full border border-white transition-transform cursor-pointer ${
                          active
                            ? 'scale-125 ring-2 ring-[#E5738A]/50'
                            : 'opacity-75 hover:opacity-100'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              {/* 4:3 Coupon Cover Viewport */}
              <div
                style={{
                  borderColor: activeGlow
                    ? palette.selectedBorder
                    : palette.border,
                }}
                className="relative aspect-[16/11] w-full rounded-2xl overflow-hidden border bg-[#FFF5F7] transition-colors duration-300"
              >
                <CouponCoverArt
                  illustration={customIcon}
                  coverMode="illustration"
                  ticketTheme={ticketTheme}
                  edgeStamps={edgeStamps}
                  stampText="凭券兑现"
                />
              </div>

              {/* 1. Hand-Drawn Coupon Illustration Picker (22 Choices) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[0.6875rem] text-[#8C7B7A] px-0.5">
                  <span>
                    礼券插画 ·{' '}
                    <strong className="font-semibold text-[#9E3E51]">
                      {currentIllustrationLabel}
                    </strong>
                  </span>
                  <button
                    type="button"
                    data-testid="toggle-coupon-illustrations-btn"
                    onClick={() => {
                      setShowAllIcons((prev) => !prev);
                      triggerEdgeGlow();
                    }}
                    className="inline-flex items-center gap-0.5 text-[0.6875rem] font-medium text-[#9E3E51] hover:opacity-80 cursor-pointer"
                  >
                    <span>
                      {showAllIcons
                        ? '收起画廊'
                        : `全部 ${ALL_COUPON_ILLUSTRATIONS.length} 款`}
                    </span>
                    {showAllIcons ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {showAllIcons ? (
                  <div
                    data-testid="coupon-illustration-full-grid"
                    className="grid grid-cols-3 gap-2 max-h-[236px] overflow-y-auto pr-0.5 py-0.5"
                  >
                    {ALL_COUPON_ILLUSTRATIONS.map((opt) => {
                      const isSelected = customIcon === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          data-testid={`custom-coupon-icon-${opt.id}`}
                          onClick={() => {
                            setCustomIcon(opt.id);
                            triggerEdgeGlow();
                          }}
                          className={`p-2 rounded-2xl border flex flex-col items-center gap-1 cursor-pointer transition-all ${
                            isSelected
                              ? 'bg-[#FFFDF9] border-[#FF8A9E] text-[#9E3E51] font-semibold shadow-2xs ring-1 ring-[#FF8A9E]/40'
                              : 'bg-[#FFFDF9]/75 border-[#F2E2DA] text-[#7A6867] hover:bg-[#FFFDF9]'
                          }`}
                        >
                          <div className="w-full aspect-[4/3] rounded-xl overflow-hidden border border-[#F5E8E0] bg-[#FFFDF8]">
                            <MenuFoodIllustration type={opt.id} />
                          </div>
                          <span className="text-[0.6875rem] leading-tight truncate w-full text-center">
                            {opt.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div
                    data-testid="coupon-illustration-strip"
                    className="grid grid-rows-2 grid-flow-col auto-cols-max gap-1.5 overflow-x-auto pb-0.5 no-scrollbar"
                  >
                    {ALL_COUPON_ILLUSTRATIONS.map((opt) => {
                      const isSelected = customIcon === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          data-testid={`custom-coupon-icon-${opt.id}`}
                          onClick={() => {
                            setCustomIcon(opt.id);
                            triggerEdgeGlow();
                          }}
                          className={`px-2.5 py-1 rounded-2xl border flex items-center gap-1.5 shrink-0 cursor-pointer transition-all ${
                            isSelected
                              ? 'bg-[#FFFDF9] border-[#FF8A9E] text-[#9E3E51] font-semibold shadow-2xs ring-1 ring-[#FF8A9E]/35'
                              : 'bg-[#FFFDF9]/65 border-[#F2E2DA] text-[#7A6867] hover:bg-[#FFFDF9]'
                          }`}
                        >
                          <div className="w-6 h-4.5 rounded-md overflow-hidden shrink-0 border border-[#F5E8E0]/80">
                            <MenuFoodIllustration type={opt.id} />
                          </div>
                          <span className="text-xs whitespace-nowrap">
                            {opt.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 2. Healing Hand-Drawn Edge Stamp Icon Library (Balloon, Cat Paw, Star, Milk Tea, etc.) */}
              <div
                aria-label="治愈系边缘装饰图标库"
                data-testid="coupon-edge-stamp-picker"
                className="space-y-1.5 pt-0.5"
              >
                <div className="flex items-center justify-between text-[0.6875rem] text-[#8C7B7A] px-0.5">
                  <span>
                    边缘手绘印章（轻触印在礼券四周 · 已盖 {edgeStamps.length}/4）
                  </span>
                  {edgeStamps.length > 0 && (
                    <button
                      type="button"
                      data-testid="clear-edge-stamps-btn"
                      onClick={() => {
                        setEdgeStamps([]);
                        triggerEdgeGlow();
                      }}
                      className="text-[0.6875rem] text-[#9E3E51] hover:opacity-80 cursor-pointer"
                    >
                      清空
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                  {COUPON_EDGE_STAMPS.map((stamp) => {
                    const isStamped = edgeStamps.includes(stamp.id);
                    return (
                      <button
                        key={stamp.id}
                        type="button"
                        data-testid={`edge-stamp-option-${stamp.id}`}
                        onClick={() => toggleEdgeStamp(stamp.id)}
                        className={`px-2.5 py-1 rounded-full border flex items-center gap-1 shrink-0 cursor-pointer transition-all ${
                          isStamped
                            ? 'bg-[#FFF0F3] border-[#FF8A9E] text-[#9E3E51] font-semibold shadow-2xs'
                            : 'bg-[#FFFDF9]/70 border-[#F2E2DA] text-[#7A6867] hover:bg-[#FFFDF9]'
                        }`}
                      >
                        <CouponEdgeStampIcon
                          type={stamp.id}
                          className="w-4 h-4 shrink-0"
                        />
                        <span className="text-[0.6875rem] whitespace-nowrap">
                          {stamp.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Direct Borderless Coupon Headline & Promise Note Inputs */}
              <div className="space-y-2.5 pt-1 px-0.5">
                <div className="relative flex items-center gap-2 border-b border-dashed border-[#EAD4DC] focus-within:border-[#FF8A9E] pb-2">
                  <input
                    type="text"
                    aria-label="专属卡券名称"
                    data-testid="custom-coupon-name-input"
                    value={customName}
                    onFocus={() => {
                      setIsInputFocused(true);
                      triggerEdgeGlow();
                    }}
                    onBlur={() => setIsInputFocused(false)}
                    onChange={(e) => {
                      setCustomName(e.target.value);
                      triggerEdgeGlow();
                    }}
                    maxLength={18}
                    placeholder={`写下礼券名称（不填默认：${currentIllustrationLabel}特权券）`}
                    className="flex-1 min-w-0 bg-transparent border-0 typo-headline-sm text-[#4A3E3D] placeholder:text-[#8C7B7A]/55 focus:outline-none"
                  />
                  {!customName.trim() && (
                    <button
                      type="button"
                      data-testid="autofill-coupon-name-btn"
                      onClick={() => {
                        setCustomName(`${currentIllustrationLabel}特权券`);
                        triggerEdgeGlow();
                      }}
                      className="px-2 py-0.5 rounded-full bg-[#FFF5F7] border border-[#F3DCE2] text-[0.6875rem] text-[#9E3E51] shrink-0 cursor-pointer hover:bg-[#FFE8EE]"
                    >
                      填入默认名
                    </button>
                  )}
                </div>

                <textarea
                  rows={2}
                  aria-label="卡券简短说明"
                  data-testid="custom-coupon-desc-input"
                  value={customDesc}
                  onFocus={() => {
                    setIsInputFocused(true);
                    triggerEdgeGlow();
                  }}
                  onBlur={() => setIsInputFocused(false)}
                  onChange={(e) => {
                    setCustomDesc(e.target.value);
                    triggerEdgeGlow();
                  }}
                  maxLength={60}
                  placeholder="补一句温柔的兑现说明或小约定（选填，不写也很甜 ♡）..."
                  className="w-full bg-transparent border-0 typo-body-md text-[#554244] placeholder:text-[#8C7B7A]/55 resize-none focus:outline-none leading-relaxed"
                />
              </div>
            </div>

            {/* Middle Perforated Tear-Off Divider with Semicircular Cutout Notches */}
            <div
              aria-hidden="true"
              className="relative flex items-center justify-between py-0.5"
            >
              <span
                style={{
                  borderColor: activeGlow
                    ? palette.selectedBorder
                    : palette.notchBorder,
                }}
                className="w-5 h-5 rounded-full bg-[#FFFDF8] border -ml-2.5 shrink-0 transition-colors duration-300"
              />
              <div
                style={{ borderColor: palette.dashBorder }}
                className="flex-1 border-t border-dashed mx-1.5"
              />
              <span
                style={{
                  borderColor: activeGlow
                    ? palette.selectedBorder
                    : palette.notchBorder,
                }}
                className="w-5 h-5 rounded-full bg-[#FFFDF8] border -mr-2.5 shrink-0 transition-colors duration-300"
              />
            </div>

            {/* Bottom Redemption Ticket Stub: Clean Single-Row Price Pills + Stepper (Label Removed) */}
            <div
              style={{ backgroundColor: palette.stubBg }}
              className="px-4.5 py-3.5 flex items-center justify-between gap-2 flex-wrap"
            >
              {/* Quick Sugar Price Pills */}
              <div className="flex items-center gap-1.5">
                {QUICK_PRICES.map((price) => {
                  const isSelected = customCost === price;
                  return (
                    <button
                      key={price}
                      type="button"
                      data-testid={`custom-coupon-cost-${price}`}
                      onClick={() => {
                        setCustomCost(price);
                        triggerEdgeGlow();
                      }}
                      className={`px-2.5 py-1 rounded-full text-[0.6875rem] font-medium tabular-nums border cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-[#9E3E51] text-white border-[#9E3E51]'
                          : 'bg-[#FFFDF9]/90 text-[#7A6867] border-[#F0DCE2] hover:border-[#FF8A9E]'
                      }`}
                    >
                      {price === 0 ? '免费券' : `${price}糖`}
                    </button>
                  );
                })}
              </div>

              {/* Tactile Stepper on Ticket Stub */}
              <div className="inline-flex items-center gap-1.5 bg-[#FFFDF9] px-2 py-1 rounded-full border border-[#F2DCE2] shadow-2xs ml-auto">
                <button
                  type="button"
                  aria-label="减少所需方糖"
                  onClick={() => {
                    setCustomCost((prev) => Math.max(0, prev - 1));
                    triggerEdgeGlow();
                  }}
                  className="w-6.5 h-6.5 rounded-full bg-[#FFF0F3] text-[#9E3E51] flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>

                <div
                  style={{ color: palette.accentText }}
                  className="min-w-[62px] text-center typo-label-md tabular-nums inline-flex items-center justify-center gap-1"
                >
                  <SugarCubeIcon className="w-3.5 h-3.5 shrink-0" />
                  <span data-testid="custom-coupon-cost-display">
                    {customCost === 0 ? '免费' : `${customCost} 方糖`}
                  </span>
                </div>

                <button
                  type="button"
                  aria-label="增加所需方糖"
                  onClick={() => {
                    setCustomCost((prev) => Math.min(99, prev + 1));
                    triggerEdgeGlow();
                  }}
                  className="w-6.5 h-6.5 rounded-full bg-[#FF8A9E] text-white flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </article>

          {/* Primary Action Button */}
          <div className="flex items-center gap-3">
            {editingItemId && (
              <button
                type="button"
                onClick={resetStudioForm}
                className="px-5 py-3.5 min-h-[48px] rounded-full bg-[#FFF5F7] border border-[#F3DCE2] text-[#7A5C61] typo-label-md cursor-pointer"
              >
                取消编辑
              </button>
            )}
            <button
              type="submit"
              data-testid="submit-custom-coupon-btn"
              className="btn-love-primary flex-1 py-3.5 min-h-[48px] flex items-center justify-center gap-2 cursor-pointer"
            >
              {editingItemId ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>保存礼券修改</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>裁好礼券 · 放入礼券屋</span>
                </>
              )}
            </button>
          </div>
        </form>
      ) : (
        /* Clean Coupon Shelf Management List */
        <div data-testid="coupon-shelf-list" className="space-y-3">
          {menu.map((item) => (
            <div
              key={item.id}
              data-testid={`shelf-coupon-row-${item.id}`}
              className="rounded-3xl bg-[#FFFDF9] border border-[#F2E2DA] p-3.5 flex items-center gap-3.5 shadow-[0_6px_18px_-10px_rgba(158,62,81,0.10)]"
            >
              <div className="w-16 h-12 rounded-2xl bg-[#FFF5F7] border border-[#F3DCE2] flex items-center justify-center shrink-0 overflow-hidden">
                <CouponCoverArt
                  illustration={item.illustration}
                  coverMode={item.coverMode}
                  customCoverUrl={item.customCoverUrl}
                  customCoverEmoji={item.customCoverEmoji}
                  ticketTheme={item.ticketTheme}
                  edgeStamps={item.edgeStamps}
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="typo-label-lg text-[#4A3E3D] truncate">
                    {item.name}
                  </h4>
                  <span className="text-xs font-semibold text-[#9E3E51] tabular-nums shrink-0 inline-flex items-center gap-0.5">
                    <SugarCubeIcon className="w-3 h-3" />
                    <span>
                      {item.heartCost === 0 ? '免费' : `${item.heartCost}糖`}
                    </span>
                  </span>
                </div>
                <p className="text-xs text-[#8C7B7A] truncate mt-0.5">
                  {item.description}
                </p>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  data-testid={`shelf-edit-btn-${item.id}`}
                  onClick={() => openEditStudio(item)}
                  aria-label={`编辑「${item.name}」`}
                  className="w-8 h-8 rounded-full bg-[#FFF5F7] text-[#8E4356] hover:bg-[#FFE8EE] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteCustomCoupon(item.id)}
                  aria-label={`下架「${item.name}」`}
                  className="w-8 h-8 rounded-full bg-[#FFF0F3] text-[#C95673] hover:bg-[#FFE0E8] flex items-center justify-center cursor-pointer transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
