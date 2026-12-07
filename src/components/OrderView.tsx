import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronRight, Minus, Plus, Send, Sparkles } from 'lucide-react';
import {
  CartItem,
  CouponTicketTheme,
  KitchenOrder,
  MenuItem,
  PartnerRole,
} from '../types/creamy';
import {
  COUPON_THEME_PALETTES,
  calculateCartTotals,
  isOrderActiveForRole,
  isOrderAwaitingMyFulfillment,
} from '../utils/creamyLogic';
import { CouponCoverArt } from './CreamyCouponIllustrations';
import { OrderTicketCard } from './OrderTicketCard';
import { SugarCubeIcon } from './SugarCubeIcon';
import { preloadImageDecode } from '../utils/viewPreloader';
import {
  ConfirmDeleteModal,
  useLongPressTrigger,
} from './secondary/ConfirmDeleteModal';
import { SmoothCollapse } from './SmoothUI';
import type { ActiveFestivalState } from '../utils/festivalTheme';

interface OrderViewProps {
  menu: MenuItem[];
  cart: CartItem[];
  orders: KitchenOrder[];
  heartPoints: number;
  myRole?: PartnerRole;
  partnerAName?: string;
  partnerBName?: string;
  onAddToCart: (menuId: string) => void;
  onDecreaseFromCart: (menuId: string) => void;
  onSubmitOrder: (sweetNote: string) => void;
  onAcceptOrder?: (orderId: string) => void;
  onCompleteOrder?: (orderId: string) => void;
  onCloseOrder?: (orderId: string) => void;
  onWithdrawOrder?: (orderId: string) => void;
  onOpenCouponStudio: (editMenuId?: string) => void;
  onOpenMenuDetail: (menuId: string) => void;
  onDeleteCoupon?: (menuId: string) => void;
  onOpenKitchenOrders: () => void;
  festival?: ActiveFestivalState;
}

export const OrderView: React.FC<OrderViewProps> = React.memo(({
  menu,
  cart,
  orders,
  heartPoints,
  myRole = 'B',
  partnerAName = '阿泽',
  partnerBName = '小糯',
  onAddToCart,
  onDecreaseFromCart,
  onSubmitOrder,
  onAcceptOrder,
  onCompleteOrder,
  onCloseOrder,
  onWithdrawOrder,
  onOpenCouponStudio,
  onOpenMenuDetail,
  onDeleteCoupon,
  onOpenKitchenOrders,
  festival,
}) => {
  const [sweetNote, setSweetNote] = useState('');
  const [pendingDeleteCoupon, setPendingDeleteCoupon] =
    useState<MenuItem | null>(null);

  const { bindLongPress, wasLongPressed } = useLongPressTrigger<MenuItem>(
    (item) => {
      if (onDeleteCoupon) setPendingDeleteCoupon(item);
    }
  );

  const { totalItems, totalHearts, itemsWithDetails } = calculateCartTotals(
    cart,
    menu
  );

  const activeOrders = orders.filter((o) => isOrderActiveForRole(o, myRole));
  const pendingForMeCount = orders.filter((o) =>
    isOrderAwaitingMyFulfillment(o, myRole)
  ).length;
  const historyCount = Math.max(0, orders.length - activeOrders.length);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (totalItems === 0) return;
    onSubmitOrder(sweetNote.trim() || '现在就要兑现，不许耍赖哦 ♡');
    setSweetNote('');
  };

  const getCartQuantity = (menuId: string): number => {
    return cart.find((c) => c.menuId === menuId)?.quantity ?? 0;
  };

  const isNYOrder = Boolean(festival?.active && festival.theme === 'newyear');
  const isAnniOrder = Boolean(
    festival?.active && festival.theme === 'anniversary'
  );

  return (
    <div className="space-y-6 pb-4">
      {/* Sticky Top Selected-Items Checkout Bar — Smoothly expands/collapses without jarring jumps */}
      <div
        className="sticky z-20"
        style={{ top: 'calc(var(--safe-top, 0px) + 8px)' }}
      >
        <section
          aria-label={totalItems > 0 ? '甜蜜点单篮' : '甜蜜点单篮空状态'}
          data-testid={totalItems > 0 ? 'sticky-checkout-bar' : undefined}
          className={`${
            totalItems > 0
              ? 'creamy-milestone-card p-4 shadow-lg'
              : `creamy-card px-4 py-3.5 ${
                  isNYOrder ? 'bg-[#1C2042]/98' : 'bg-[#FFFDF8]/98'
                }`
          } creamy-chrome-layer transition-colors duration-150`}
          style={
            totalItems > 0
              ? {
                  background: isNYOrder
                    ? 'linear-gradient(145deg, rgba(28, 32, 66, 0.96) 0%, rgba(44, 34, 72, 0.96) 100%)'
                    : 'linear-gradient(145deg, rgba(255, 253, 248, 0.96) 0%, rgba(255, 236, 204, 0.96) 100%)',
                }
              : undefined
          }
        >
          {totalItems > 0 ? (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2 h-2 rounded-full bg-[#FF6584] shrink-0 creamy-badge-pop" />
                <h2
                  className={`typo-label-lg shrink-0 ${
                    isNYOrder ? 'text-[#FFF7EA]' : 'text-[#4A3E3D]'
                  }`}
                >
                  已选心意篮
                </h2>
                <span
                  data-testid="order-sugar-balance"
                  className={`px-2 py-0.5 rounded-full border text-[0.6875rem] font-medium tabular-nums inline-flex items-center gap-1 shrink-0 ${
                    isNYOrder
                      ? 'bg-[#151836] border-[#F0CA7E]/38 text-[#FCE0A6]'
                      : 'bg-[#FFFDF8]/90 border-[#F3DCE2] text-[#8C7B7A]'
                  }`}
                >
                  <SugarCubeIcon className="w-3 h-3 shrink-0" />
                  <span>持有 {heartPoints}</span>
                </span>
              </div>
              <span
                key={`cart-sum-${totalItems}-${totalHearts}`}
                data-testid="cart-summary-badge"
                className={`creamy-badge-pop typo-label-sm tabular-nums inline-flex items-center gap-1 shrink-0 ${
                  isNYOrder ? 'text-[#F8CE78]' : 'text-[#9E3E51]'
                }`}
              >
                <SugarCubeIcon className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {totalItems} 张 · 需 {totalHearts} 方糖
                </span>
              </span>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  data-testid="order-sugar-balance"
                  className={`px-2.5 py-1 rounded-full border text-xs font-semibold tabular-nums inline-flex items-center gap-1.5 shrink-0 ${
                    isNYOrder
                      ? 'bg-[#FFF3D6]/12 border-[#F0CA7E]/42 text-[#FCE0A6]'
                      : 'bg-[#FFF5F7] border-[#F5DCE4] text-[#9E3E51]'
                  }`}
                >
                  <SugarCubeIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>{heartPoints} 方糖</span>
                </span>
                <span
                  className={`typo-body-sm truncate ${
                    isNYOrder ? 'text-[#C4BCE0]' : 'text-[#8C7B7A]'
                  }`}
                >
                  挑一张心意券向 TA 兑现偏爱吧 ♡
                </span>
              </div>
              {activeOrders.length > 0 ? (
                <button
                  type="button"
                  onClick={onOpenKitchenOrders}
                  className="px-2.5 py-1 rounded-full bg-[#FFEAF0] border border-[#F6C4D1] text-[0.6875rem] font-semibold text-[#B84360] shrink-0 cursor-pointer active:scale-95 transition-transform"
                >
                  待兑现({activeOrders.length})
                </button>
              ) : orders.length > 0 ? (
                <button
                  type="button"
                  onClick={onOpenKitchenOrders}
                  className="text-[0.6875rem] text-[#9E7882] hover:text-[#8E4356] shrink-0 cursor-pointer"
                >
                  历史({orders.length})
                </button>
              ) : null}
            </div>
          )}

          <SmoothCollapse open={totalItems > 0} unmountOnExit durationMs={225}>
            <div className="pt-3 space-y-3">
              {/* Selected Item List */}
              <div className="flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar">
                <AnimatePresence initial={false}>
                  {itemsWithDetails.map((entry) => (
                    <motion.div
                      key={entry.id}
                      initial={{ opacity: 0, scale: 0.86 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.86 }}
                      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-2xl border text-xs shrink-0 ${
                        isNYOrder
                          ? 'bg-[#161A38] border-[#F0CA7E]/30 text-[#FFF7EA]'
                          : 'bg-[#FFFDF8] border-[#F5E8E0] text-[#4A3E3D]'
                      }`}
                    >
                      <span className="font-medium">{entry.name}</span>
                      <span
                        className={`tabular-nums font-semibold ${
                          isNYOrder ? 'text-[#F8CE78]' : 'text-[#9E3E51]'
                        }`}
                      >
                        ×{entry.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDecreaseFromCart(entry.id)}
                        aria-label={`从已选心意栏减少「${entry.name}」`}
                        className="w-4 h-4 rounded-full bg-[#FFF0F3] text-[#9E3E51] flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
                      >
                        <Minus className="w-2.5 h-2.5" />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {/* Quick Note + Submit Button */}
              <form onSubmit={handleCheckout} className="flex items-center gap-2">
                <input
                  type="text"
                  aria-label="给TA的撒娇备注"
                  value={sweetNote}
                  onChange={(e) => setSweetNote(e.target.value)}
                  placeholder="写一句撒娇或小情绪备注..."
                  className={`creamy-input flex-1 px-3.5 py-2 text-sm ${
                    isNYOrder ? 'bg-[#141833]' : 'bg-[#FFFDF8]'
                  }`}
                />
                <button
                  type="submit"
                  className="btn-love-primary px-4 py-2 min-h-[38px] flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>方糖下单</span>
                </button>
              </form>
            </div>
          </SmoothCollapse>
        </section>
      </div>

      {/* Inline Active Orders Workspace (Immediate One-Tap Fulfill / Close / Withdraw) */}
      <SmoothCollapse
        open={activeOrders.length > 0}
        unmountOnExit
        durationMs={240}
      >
        <section
          aria-label="进行中的心意兑现单"
          data-testid="active-orders-workspace"
          className="space-y-3"
        >
          <div className="flex items-center justify-between px-1">
            <h2 className="typo-label-lg text-[#8E4356]">
              {pendingForMeCount > 0
                ? `💌 有心意单等你兑现（${pendingForMeCount}）`
                : `🌸 进行中的心意单（${activeOrders.length}）`}
            </h2>
            <button
              type="button"
              onClick={onOpenKitchenOrders}
              className="text-xs text-[#B07A88] hover:text-[#9E3E51] inline-flex items-center gap-0.5 cursor-pointer"
            >
              <span>全部管理</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-3">
            <AnimatePresence initial={false}>
              {activeOrders.map((order) => (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 8, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.97 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                >
                  <OrderTicketCard
                    order={order}
                    myRole={myRole}
                    partnerAName={partnerAName}
                    partnerBName={partnerBName}
                    onAcceptOrder={onAcceptOrder}
                    onCompleteOrder={onCompleteOrder}
                    onCloseOrder={onCloseOrder}
                    onWithdrawOrder={onWithdrawOrder}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </section>
      </SmoothCollapse>

      {/* Minimalist Breathable Section Header + Custom Coupon Secondary View Trigger */}
      {festival?.active && (
        <section
          aria-label="节日特别营业横幅"
          data-testid="order-festival-ribbon"
          className={`relative overflow-hidden rounded-3xl px-4 py-3.5 border flex items-center justify-between gap-3 ${
            isNYOrder
              ? 'bg-gradient-to-r from-[#1A1E44] via-[#282352] to-[#3B254E] border-[#F0CA7E]/50 shadow-[0_12px_28px_-8px_rgba(4,6,22,0.58)]'
              : isAnniOrder
              ? 'bg-gradient-to-r from-[#5E1D31] via-[#75263E] to-[#4F172A] border-[#EBC67E]/65 shadow-[0_12px_28px_-8px_rgba(92,22,44,0.34)]'
              : 'bg-gradient-to-r from-[#FFF6E4] via-[#FFFDF8] to-[#FFEFF4] border-[#ECCB96]'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span
              aria-hidden="true"
              className={`w-10 h-10 rounded-2xl flex items-center justify-center text-lg shrink-0 border ${
                isNYOrder || isAnniOrder
                  ? 'bg-[#FFF3D6]/14 border-[#F2CA7E]/55 text-[#FDE0A4]'
                  : 'bg-[#FFF1D6] border-[#E8BE78] text-[#9A6328]'
              }`}
            >
              {festival.theme === 'newyear'
                ? '🎆'
                : festival.theme === 'birthday'
                ? '🎂'
                : festival.theme === 'milestone'
                ? '🌸'
                : '🥂'}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span
                  className={`text-xs font-bold truncate ${
                    isNYOrder || isAnniOrder
                      ? 'text-[#FFF7EA]'
                      : 'text-[#6E4720]'
                  }`}
                >
                  {festival.orderRibbonTitle}
                </span>
                <Sparkles className="w-3.5 h-3.5 text-[#F6C86E] shrink-0" />
              </div>
              <p
                className={`text-[0.6875rem] truncate mt-0.5 ${
                  isNYOrder || isAnniOrder
                    ? 'text-[#DED2EC]'
                    : 'text-[#8C7B7A]'
                }`}
              >
                {festival.orderRibbonSub}
              </p>
            </div>
          </div>
        </section>
      )}

      <div className="flex items-end justify-between gap-3 px-1">
        <div className="space-y-0.5">
          <h2
            className={`typo-headline-sm tracking-wide ${
              isNYOrder ? 'text-[#FFF7EA]' : 'text-[#4A3E3D]'
            }`}
          >
            {isNYOrder
              ? '✦ 跨年金券阁'
              : isAnniOrder
              ? '🥂 周年金箔礼券屋'
              : '心意礼券屋'}
          </h2>
          <p
            className={`text-xs tabular-nums ${
              isNYOrder ? 'text-[#C2B9DF]' : 'text-[#9A8987]'
            }`}
          >
            共 {menu.length} 张撕线礼券 · 凭方糖向 TA 兑现专属偏爱
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenCouponStudio()}
          data-testid="open-custom-coupon-btn"
          className={`px-3.5 py-2 min-h-[36px] rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap active:scale-95 transition-[transform,background-color] duration-150 shadow-2xs ${
            isNYOrder
              ? 'bg-[#1D2144] hover:bg-[#252956] border-[#F0CA7E]/45 text-[#FCE0A6]'
              : 'bg-[#FFF5F7] hover:bg-[#FFE8EE] border-[#F3C5D1] text-[#9E3E51]'
          }`}
        >
          <Plus
            className={`w-3.5 h-3.5 ${
              isNYOrder ? 'text-[#F8CE78]' : 'text-[#E06D85]'
            }`}
          />
          <span>定制心意券</span>
        </button>
      </div>

      {/* 2-Column Tactile Perforated Tear-Off Love Coupon Grid */}
      <div
        data-testid="perforated-coupon-grid"
        className="grid grid-cols-2 gap-4 items-stretch"
      >
        {menu.map((item, idx) => {
          const qty = getCartQuantity(item.id);
          const isSelectedInCart = qty > 0;
          const themeKey: CouponTicketTheme = item.ticketTheme ?? 'rose';
          const palette =
            COUPON_THEME_PALETTES[themeKey] || COUPON_THEME_PALETTES.rose;

          return (
            <article
              key={item.id}
              data-morph-target={`menu:${item.id}`}
              data-testid={`coupon-card-${item.id}`}
              style={{
                background: isNYOrder
                  ? isSelectedInCart
                    ? 'linear-gradient(180deg, #252854 0%, #312656 100%)'
                    : 'linear-gradient(180deg, #1B1F42 0%, #222349 100%)'
                  : isSelectedInCart
                  ? 'linear-gradient(180deg, #FFFDF9 0%, #FFF4F7 100%)'
                  : palette.cardGradient,
                borderColor: isNYOrder
                  ? isSelectedInCart
                    ? '#F8CE78'
                    : 'rgba(242, 204, 130, 0.34)'
                  : isAnniOrder
                  ? isSelectedInCart
                    ? '#D89E4A'
                    : '#E5C38A'
                  : isSelectedInCart
                  ? '#FF8A9E'
                  : palette.border,
                boxShadow: isNYOrder
                  ? '0 12px 28px -10px rgba(4, 6, 22, 0.62)'
                  : isSelectedInCart
                  ? '0 12px 26px -10px rgba(229, 101, 132, 0.22)'
                  : '0 10px 24px -10px rgba(158, 62, 81, 0.11)',
              }}
              className={`creamy-coupon-card ${
                idx >= 4 ? 'creamy-coupon-deferred' : ''
              } relative rounded-[24px] border flex flex-col justify-between overflow-hidden`}
            >
              {/* Upper Main Coupon Stub (Clickable for Detail) */}
              <button
                type="button"
                {...(onDeleteCoupon ? bindLongPress(item) : {})}
                onPointerDown={() => {
                  if (item.customCoverUrl) {
                    preloadImageDecode(item.customCoverUrl);
                  }
                }}
                onClick={() => {
                  if (wasLongPressed()) return;
                  onOpenMenuDetail(item.id);
                }}
                aria-label={`查看「${item.name}」心意详情`}
                className="p-3.5 pb-3 space-y-2.5 text-left cursor-pointer group flex-1 flex flex-col select-none"
              >
                <div
                  data-morph-media={`menu:${item.id}`}
                  style={{
                    borderColor: isNYOrder
                      ? 'rgba(242, 204, 130, 0.32)'
                      : palette.border,
                  }}
                  className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden border bg-[#FFF5F7]"
                >
                  <CouponCoverArt
                    illustration={item.illustration}
                    coverMode={item.coverMode}
                    customCoverUrl={item.customCoverUrl}
                    customCoverEmoji={item.customCoverEmoji}
                    ticketTheme={themeKey}
                    edgeStamps={item.edgeStamps}
                  />
                </div>

                <div className="space-y-1 px-0.5 pt-0.5 flex-1">
                  <h3
                    className={`typo-label-lg truncate transition-colors ${
                      isNYOrder
                        ? 'text-[#FFF7EA] group-hover:text-[#FCE0A6]'
                        : 'text-[#4A3E3D] group-hover:text-[#9E3E51]'
                    }`}
                  >
                    {item.name}
                  </h3>
                  <p
                    className={`text-[0.6875rem] leading-relaxed line-clamp-2 ${
                      isNYOrder ? 'text-[#BEB6DC]' : 'text-[#8C7B7A]'
                    }`}
                  >
                    {item.description}
                  </p>
                </div>
              </button>

              {/* Middle Perforated Tear-Off Line with Semicircular Ticket Cutout Notches */}
              <div
                aria-hidden="true"
                className="relative flex items-center justify-between py-0.5"
              >
                <span
                  style={{
                    borderColor: isNYOrder
                      ? 'rgba(242, 204, 130, 0.34)'
                      : palette.notchBorder,
                  }}
                  className={`w-3.5 h-3.5 rounded-full border -ml-2 shrink-0 ${
                    isNYOrder ? 'bg-[#141833]' : 'bg-[#FFFDF8]'
                  }`}
                />
                <div
                  style={{
                    borderColor: isNYOrder
                      ? 'rgba(242, 204, 130, 0.35)'
                      : palette.dashBorder,
                  }}
                  className="flex-1 border-t border-dashed mx-1"
                />
                <span
                  style={{
                    borderColor: isNYOrder
                      ? 'rgba(242, 204, 130, 0.34)'
                      : palette.notchBorder,
                  }}
                  className={`w-3.5 h-3.5 rounded-full border -mr-2 shrink-0 ${
                    isNYOrder ? 'bg-[#141833]' : 'bg-[#FFFDF8]'
                  }`}
                />
              </div>

              {/* Bottom Redemption Stub (Sugar Cube Price + Stepper Controls) */}
              <div
                style={{
                  backgroundColor: isNYOrder
                    ? 'rgba(14, 17, 40, 0.48)'
                    : palette.stubBg,
                }}
                className="px-3.5 pt-2 pb-3 flex items-center justify-between gap-1.5"
              >
                <span
                  style={{ color: isNYOrder ? '#FCE0A6' : palette.accentText }}
                  className="typo-label-md tabular-nums inline-flex items-center gap-1"
                >
                  <SugarCubeIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {item.heartCost === 0 ? '免费' : `${item.heartCost} 方糖`}
                  </span>
                </span>

                <div className="flex items-center gap-1">
                  <AnimatePresence initial={false}>
                    {qty > 0 && (
                      <motion.div
                        key={`stepper-${item.id}`}
                        initial={{ opacity: 0, scale: 0.8, x: 6 }}
                        animate={{ opacity: 1, scale: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.8, x: 6 }}
                        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                        className="flex items-center gap-1"
                      >
                        <button
                          type="button"
                          onClick={() => onDecreaseFromCart(item.id)}
                          aria-label={`减少「${item.name}」数量`}
                          className="w-7 h-7 rounded-full bg-[#FFECCC] text-[#4A3E3D] flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span
                          key={`qty-${item.id}-${qty}`}
                          className={`creamy-badge-pop w-4 text-center typo-label-md tabular-nums ${
                            isNYOrder ? 'text-[#FFF7EA]' : 'text-[#4A3E3D]'
                          }`}
                        >
                          {qty}
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <button
                    type="button"
                    onClick={() => onAddToCart(item.id)}
                    aria-label={`点单「${item.name}」`}
                    className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer active:scale-95 transition-[transform,background-color] duration-150 shadow-2xs ${
                      isNYOrder
                        ? 'bg-gradient-to-br from-[#F5C76C] to-[#E58A54] text-[#1D1322]'
                        : 'bg-[#FF8A9E] hover:bg-[#FF738B] text-[#FFFFFF]'
                    }`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* History & Archive Entry Card (Quiet summary when all active orders are completed/closed) */}
      {historyCount > 0 && (
        <button
          type="button"
          onClick={onOpenKitchenOrders}
          aria-label="打开历史兑现记录页面"
          className="w-full creamy-card px-5 py-4 flex items-center justify-between gap-3 text-left bg-[#FFFDFB]/90 cursor-pointer active:scale-[0.99] transition-transform"
        >
          <div className="min-w-0 space-y-0.5">
            <p className="typo-label-md text-[#5E4B4C]">
              历史心意兑现记录 · 共 {historyCount} 笔
            </p>
            <p className="text-xs text-[#A2888A] truncate">
              {activeOrders.length === 0
                ? '当前没有待处理的心意单，点击可查看或清理历史'
                : '查看往期已完成或已退回的心意券记录'}
            </p>
          </div>
          <span className="text-xs text-[#9E7882] shrink-0 inline-flex items-center gap-0.5">
            <span>查看</span>
            <ChevronRight className="w-4 h-4" />
          </span>
        </button>
      )}

      <ConfirmDeleteModal
        open={Boolean(pendingDeleteCoupon)}
        title="下架这张心意礼券？"
        itemName={pendingDeleteCoupon?.name}
        onCancel={() => setPendingDeleteCoupon(null)}
        onConfirm={() => {
          if (pendingDeleteCoupon && onDeleteCoupon) {
            onDeleteCoupon(pendingDeleteCoupon.id);
          }
          setPendingDeleteCoupon(null);
        }}
      />
    </div>
  );
});
