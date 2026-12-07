import React from 'react';
import {
  Compass,
  Heart,
  MessageCircleHeart,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import { NavTabId } from '../types/creamy';
import { useKeyboardOpen } from '../utils/useKeyboardOpen';
import { triggerHaptic } from '../utils/creamySoundAndPhoto';
import type { FestivalThemeId } from '../utils/festivalTheme';

interface LiquidGlassNavProps {
  activeTab: NavTabId;
  onSelectTab: (tab: NavTabId) => void;
  unreadChatCount?: number;
  pendingOrdersCount?: number;
  cartCount: number;
  petMood: number;
  festivalCrest?: string;
  festivalTheme?: FestivalThemeId | null;
}

const NAV_ITEMS: Array<{
  id: NavTabId;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'home', label: '首页', icon: Heart },
  { id: 'chat', label: '聊天', icon: MessageCircleHeart },
  { id: 'order', label: '点单', icon: UtensilsCrossed },
  { id: 'pet', label: '宠物', icon: Sparkles },
  { id: 'more', label: '更多', icon: Compass },
];

export const LiquidGlassNav: React.FC<LiquidGlassNavProps> = React.memo(
  ({
    activeTab,
    onSelectTab,
    unreadChatCount = 0,
    pendingOrdersCount = 0,
    cartCount,
    petMood,
    festivalCrest,
    festivalTheme,
  }) => {
    const isNewYear = festivalTheme === 'newyear';
    const isAnniversary = festivalTheme === 'anniversary';
    // 软键盘弹出时丝滑沉底收起底部导航，收起键盘时回弹浮现，避免瞬间闪灭或悬浮在输入框上方
    const keyboardOpen = useKeyboardOpen();

    const activeIndex = Math.max(
      0,
      NAV_ITEMS.findIndex((item) => item.id === activeTab)
    );

    return (
      <div
        aria-hidden={keyboardOpen || undefined}
        style={{
          transform: keyboardOpen
            ? 'translate3d(-50%, 125%, 0)'
            : 'translate3d(-50%, 0, 0)',
          opacity: keyboardOpen ? 0 : 1,
        }}
        className="fixed bottom-0 left-1/2 w-full max-w-[430px] z-40 px-4 pb-3 pt-1 pointer-events-none transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.32,0.72,0,1)]"
      >
        <nav
          aria-label="底部液态玻璃导航栏"
          className={`liquid-glass-nav creamy-chrome-layer relative w-full rounded-[2rem] px-2 py-1.5 grid grid-cols-5 items-center ${
            keyboardOpen ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
        >
          {/* Sliding Liquid Glass Active Pill (120Hz GPU-Composited Transform) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-1.5 inset-x-2"
          >
            <div
              style={{
                transform: `translate3d(${activeIndex * 100}%, 0, 0)`,
                willChange: 'transform',
              }}
              className="liquid-glass-pill-slider h-full w-1/5 px-0.5 transition-transform duration-220 ease-[cubic-bezier(0.32,0.72,0,1)]"
            >
              <div className="liquid-glass-pill-active w-full h-full rounded-full" />
            </div>
          </div>

          {NAV_ITEMS.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeTab === item.id;

            let badgeValue: string | number | null = null;
            if (item.id === 'chat' && unreadChatCount > 0) {
              badgeValue = unreadChatCount > 99 ? '99+' : unreadChatCount;
            } else if (
              item.id === 'order' &&
              (pendingOrdersCount > 0 || cartCount > 0)
            ) {
              badgeValue = pendingOrdersCount > 0 ? pendingOrdersCount : cartCount;
            } else if (item.id === 'pet' && petMood >= 90) {
              badgeValue = '♡';
            }

            return (
              <button
                key={item.id}
                type="button"
                onPointerDown={(e) => {
                  if (e.button === 0 && !isActive) {
                    triggerHaptic(6);
                    onSelectTab(item.id);
                  }
                }}
                onClick={(e) => {
                  // Keyboard / assistive click fallback (e.detail === 0), pointer taps already switched instantly on pointerdown
                  if (e.detail === 0 || !isActive) {
                    onSelectTab(item.id);
                  }
                }}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
                className={`relative z-10 min-h-[50px] rounded-full flex flex-col items-center justify-center py-1 px-1.5 transition-[color,transform] duration-120 select-none cursor-pointer active:scale-95 ${
                  isNewYear
                    ? isActive
                      ? 'text-[#FFE09E]'
                      : 'text-[#A8A0CA] hover:text-[#FFF7EA]'
                    : isAnniversary
                    ? isActive
                      ? 'text-[#7C203B]'
                      : 'text-[#957C6E] hover:text-[#4A3E3D]'
                    : isActive
                    ? 'text-[#9E3E51]'
                    : 'text-[#8C7B7A] hover:text-[#4A3E3D]'
                }`}
              >
                <div className="relative flex items-center justify-center">
                  <IconComponent
                    className={`w-5 h-5 transition-transform duration-180 ${
                      isNewYear
                        ? isActive
                          ? 'scale-110 text-[#F8CE78] fill-[#F8CE78]/25'
                          : 'text-[#A8A0CA]'
                        : isAnniversary
                        ? isActive
                          ? 'scale-110 text-[#9B2A48] fill-[#E8BA66]/35'
                          : 'text-[#957C6E]'
                        : isActive
                        ? 'scale-110 text-[#FF6584] fill-[#FF8A9E]/30'
                        : 'text-[#8C7B7A]'
                    }`}
                  />
                  {item.id === 'home' && festivalCrest && (
                    <span
                      className="pointer-events-none select-none absolute -top-1.5 -right-2.5 text-[0.625rem] leading-none text-[#F2BA54]"
                      aria-hidden="true"
                    >
                      {festivalCrest}
                    </span>
                  )}
                  {badgeValue !== null && (
                    <span
                      key={`badge-${item.id}-${badgeValue}`}
                      className="creamy-badge-pop absolute -top-1.5 -right-3 min-w-[16px] h-4 px-1 rounded-full bg-[#FF6584] text-[#FFFDF8] typo-label-sm flex items-center justify-center shadow-xs"
                      aria-hidden="true"
                    >
                      {badgeValue}
                    </span>
                  )}
                </div>
                <span
                  className={`mt-0.5 whitespace-nowrap shrink-0 typo-label-md ${
                    isNewYear
                      ? isActive
                        ? 'text-[#FFE6AF] font-bold'
                        : 'text-[#A8A0CA]'
                      : isAnniversary
                      ? isActive
                        ? 'text-[#6A1B33] font-bold'
                        : 'text-[#8B7366]'
                      : isActive
                      ? 'text-[#4A3E3D] font-bold'
                      : 'text-[#8C7B7A]'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
        {/* Mobile Home Indicator Bar */}
        <div
          className={`w-32 h-1 rounded-full mx-auto mt-2 ${
            isNewYear ? 'bg-[#F5D69B]/32' : 'bg-[#4A3E3D]/20'
          }`}
        />
      </div>
    );
  }
);
