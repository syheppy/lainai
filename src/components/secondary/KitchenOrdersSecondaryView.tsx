import React, { useState } from 'react';
import { Send, Trash2 } from 'lucide-react';
import { CartItem, KitchenOrder, MenuItem, PartnerRole } from '../../types/creamy';
import {
  calculateCartTotals,
  isOrderActiveForRole,
} from '../../utils/creamyLogic';
import { OrderTicketCard } from '../OrderTicketCard';
import { SugarCubeIcon } from '../SugarCubeIcon';
import { ConfirmDeleteModal, useLongPressTrigger } from './ConfirmDeleteModal';
import { SecondaryHeaderBar } from './SecondaryHeaderBar';

/* ============================================================================
 * 6. 兑现账单与历史记录二级页 (KitchenOrdersSecondaryView)
 * ========================================================================== */
export const KitchenOrdersSecondaryView: React.FC<{
  cart: CartItem[];
  menu: MenuItem[];
  orders: KitchenOrder[];
  heartPoints?: number;
  myRole?: PartnerRole;
  partnerAName?: string;
  partnerBName?: string;
  onBack: () => void;
  onSubmitOrder: (sweetNote: string) => void;
  onAcceptOrder?: (orderId: string) => void;
  onCompleteOrder?: (orderId: string) => void;
  onCloseOrder?: (orderId: string) => void;
  onWithdrawOrder?: (orderId: string) => void;
  onDeleteOrder?: (orderId: string) => void;
  onClearCompletedOrders?: () => void;
}> = ({
  cart,
  menu,
  orders,
  heartPoints = 0,
  myRole = 'B',
  partnerAName = '阿泽',
  partnerBName = '小糯',
  onBack,
  onSubmitOrder,
  onAcceptOrder,
  onCompleteOrder,
  onCloseOrder,
  onWithdrawOrder,
  onDeleteOrder,
  onClearCompletedOrders,
}) => {
  const [sweetNote, setSweetNote] = useState('');
  const [isManaging, setIsManaging] = useState(false);
  const [pendingDeleteOrder, setPendingDeleteOrder] =
    useState<KitchenOrder | null>(null);
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);

  const { bindLongPress } = useLongPressTrigger<KitchenOrder>((order) => {
    if (onDeleteOrder) setPendingDeleteOrder(order);
  });

  const { totalItems, totalHearts } = calculateCartTotals(cart, menu);
  const activeOrders = orders.filter((o) => isOrderActiveForRole(o, myRole));
  const historyOrders = orders.filter((o) => !isOrderActiveForRole(o, myRole));

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (totalItems === 0) return;
    onSubmitOrder(sweetNote.trim() || '现在就要兑现，不许耍赖哦 ♡');
    setSweetNote('');
  };

  return (
    <div aria-label="兑现账单二级页面" className="space-y-6 pb-6">
      <SecondaryHeaderBar subtitle="心意单进度与历史兑现记录" onBack={onBack} />

      {/* Current Cart Checkout Box */}
      {totalItems > 0 && (
        <section className="creamy-milestone-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="typo-headline-sm text-[#4A3E3D]">待下单心意篮</h2>
            <span className="typo-label-lg text-[#9E3E51] inline-flex items-center gap-1 tabular-nums">
              <SugarCubeIcon className="w-4 h-4" />
              <span>
                {totalItems} 张 · 需 {totalHearts} / 持有 {heartPoints} 方糖
              </span>
            </span>
          </div>

          <div className="space-y-2 bg-[#FFFDF8]/90 rounded-2xl p-3.5 hairline-frame">
            {cart.map((c) => {
              const m = menu.find((item) => item.id === c.menuId);
              if (!m) return null;
              return (
                <div
                  key={c.menuId}
                  className="flex items-center justify-between typo-body-md text-[#4A3E3D]"
                >
                  <span>
                    {m.name} × {c.quantity}
                  </span>
                  <span className="tabular-nums text-[#9E3E51]">
                    {m.heartCost * c.quantity} 方糖
                  </span>
                </div>
              );
            })}
          </div>

          <form onSubmit={handleCheckout} className="space-y-3">
            <input
              type="text"
              value={sweetNote}
              onChange={(e) => setSweetNote(e.target.value)}
              placeholder="给TA写一句撒娇或小情绪备注..."
              className="creamy-input w-full px-4 py-2.5"
            />
            <button
              type="submit"
              className="btn-love-primary w-full py-3 min-h-[44px] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>确认支付 {totalHearts} 方糖下单</span>
            </button>
          </form>
        </section>
      )}

      {/* Section 1: Active Open Orders */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="typo-label-lg text-[#4A3E3D]">
            进行中的心意单（{activeOrders.length}）
          </h3>
          {activeOrders.length > 0 && (
            <span className="text-[0.6875rem] text-[#9E7882]">
              对方完成后将自动移入下方历史记录
            </span>
          )}
        </div>

        {activeOrders.length === 0 ? (
          <div className="creamy-card p-5 text-center bg-[#FFFDF9] space-y-1">
            <p className="text-sm font-medium text-[#5E4B4C]">
              当前没有待处理的心意单 ♡
            </p>
            <p className="text-xs text-[#A2888A]">
              所有心意都已经温柔兑现完毕啦
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {activeOrders.map((order) => (
              <OrderTicketCard
                key={order.id}
                order={order}
                myRole={myRole}
                partnerAName={partnerAName}
                partnerBName={partnerBName}
                onAcceptOrder={onAcceptOrder}
                onCompleteOrder={onCompleteOrder}
                onCloseOrder={onCloseOrder}
                onWithdrawOrder={onWithdrawOrder}
              />
            ))}
          </div>
        )}
      </section>

      {/* Section 2: Fulfilled / Cancelled History */}
      {historyOrders.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2 px-1">
            <h3 className="typo-label-lg text-[#7A6668]">
              历史兑现记录（{historyOrders.length}）
            </h3>
            <div className="flex items-center gap-2">
              {onClearCompletedOrders && (
                <button
                  type="button"
                  onClick={() => setConfirmClearHistory(true)}
                  className="px-2.5 py-1 text-xs rounded-full bg-[#FFF5F7] text-[#B85D73] hover:bg-[#FFE8EE] inline-flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>清空记录</span>
                </button>
              )}
              {onDeleteOrder && (
                <button
                  type="button"
                  onClick={() => setIsManaging((prev) => !prev)}
                  className={`px-2.5 py-1 text-xs rounded-full cursor-pointer transition-colors ${
                    isManaging
                      ? 'text-[#D9536F] bg-[#FFF0F3] font-medium'
                      : 'text-[#B5A1A3] hover:text-[#8C7B7A]'
                  }`}
                >
                  {isManaging ? '完成' : '整理'}
                </button>
              )}
            </div>
          </div>

          <div className="space-y-3">
            {historyOrders.map((order) => (
              <OrderTicketCard
                key={order.id}
                order={order}
                myRole={myRole}
                partnerAName={partnerAName}
                partnerBName={partnerBName}
                showDeleteButton={isManaging}
                onDeleteOrder={
                  onDeleteOrder
                    ? () => setPendingDeleteOrder(order)
                    : undefined
                }
                onLongPressBind={onDeleteOrder ? bindLongPress(order) : undefined}
              />
            ))}
          </div>
        </section>
      )}

      <ConfirmDeleteModal
        open={Boolean(pendingDeleteOrder)}
        title="删除这条历史兑现记录？"
        itemName={
          pendingDeleteOrder
            ? pendingDeleteOrder.items.map((i) => i.name).join('、') ||
              pendingDeleteOrder.sweetNote
            : undefined
        }
        onCancel={() => setPendingDeleteOrder(null)}
        onConfirm={() => {
          if (pendingDeleteOrder && onDeleteOrder) {
            onDeleteOrder(pendingDeleteOrder.id);
          }
          setPendingDeleteOrder(null);
        }}
      />

      <ConfirmDeleteModal
        open={confirmClearHistory}
        title="清空全部已完成的历史记录？"
        itemName={`共 ${historyOrders.length} 条已完结/已退回记录`}
        onCancel={() => setConfirmClearHistory(false)}
        onConfirm={() => {
          onClearCompletedOrders?.();
          setConfirmClearHistory(false);
        }}
      />
    </div>
  );
};
