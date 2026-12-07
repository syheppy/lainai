import React from 'react';
import { Check, RotateCcw, Sparkles, X } from 'lucide-react';
import { KitchenOrder, PartnerRole } from '../types/creamy';
import { isOrderClosedForHistory } from '../utils/creamyLogic';
import { SugarCubeIcon } from './SugarCubeIcon';

interface OrderTicketCardProps {
  order: KitchenOrder;
  myRole: PartnerRole;
  partnerAName: string;
  partnerBName: string;
  onAcceptOrder?: (orderId: string) => void;
  onCompleteOrder?: (orderId: string) => void;
  onCloseOrder?: (orderId: string) => void;
  onWithdrawOrder?: (orderId: string) => void;
  onDeleteOrder?: (orderId: string) => void;
  showDeleteButton?: boolean;
  onLongPressBind?: Record<string, unknown>;
}

export const OrderTicketCard: React.FC<OrderTicketCardProps> = ({
  order,
  myRole,
  partnerAName,
  partnerBName,
  onAcceptOrder,
  onCompleteOrder,
  onCloseOrder,
  onWithdrawOrder,
  onDeleteOrder,
  showDeleteButton = false,
  onLongPressBind,
}) => {
  const requesterName =
    order.fromRole === 'A'
      ? partnerAName
      : order.fromRole === 'B'
      ? partnerBName
      : '';
  const targetName =
    order.fromRole === 'A'
      ? partnerBName
      : order.fromRole === 'B'
      ? partnerAName
      : 'TA';

  const hasExplicitOrigin = order.fromRole === 'A' || order.fromRole === 'B';
  const isFulfiller = hasExplicitOrigin && order.fromRole !== myRole;
  const isRequester = !hasExplicitOrigin || order.fromRole === myRole;
  const isClosed = isOrderClosedForHistory(order);

  const directionLabel = hasExplicitOrigin
    ? isFulfiller
      ? `${requesterName} 点给你的`
      : `你点给 ${targetName}`
    : '双人心意兑现单';

  const statusMeta = (() => {
    if (order.status === '已取消') {
      return {
        text: '已退回取消',
        className: 'bg-[#F5F1F2] border-[#E7DFE1] text-[#8E7D80]',
      };
    }
    if (order.status === '已温柔兑现') {
      return {
        text: isClosed ? '已兑现 ✓' : 'TA已兑现 ✨',
        className: 'bg-[#ECF9F1] border-[#BDE4CD] text-[#2D7A50]',
      };
    }
    if (order.status === '甜蜜兑现中') {
      return {
        text: '甜蜜兑现中',
        className: 'bg-[#FFEBF0] border-[#F6C2D0] text-[#B84360]',
      };
    }
    return {
      text: isFulfiller ? '待你接单' : '待对方接单',
      className: 'bg-[#FFF4DC] border-[#F6DFB0] text-[#9B6823]',
    };
  })();

  const canQuickCloseTopRight =
    !isClosed &&
    Boolean(onCloseOrder) &&
    (order.status === '已温柔兑现' || !hasExplicitOrigin);

  return (
    <article
      {...(onLongPressBind || {})}
      data-testid={`order-ticket-${order.id}`}
      className={`creamy-card p-4 sm:p-5 space-y-3 select-none transition-opacity ${
        isClosed
          ? 'bg-[#FFFDFB]/88 border border-[#F2E6E1] opacity-90'
          : 'bg-[#FFFDF9] border border-[#F3DCE2] shadow-xs'
      }`}
    >
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className={`px-2 py-0.5 rounded-full text-[0.6875rem] font-medium whitespace-nowrap truncate ${
              isClosed
                ? 'bg-[#F8F3F1] text-[#8C7B7A]'
                : isFulfiller
                ? 'bg-[#FFF0F4] text-[#B84360] border border-[#F6C8D4]'
                : 'bg-[#FFF6EB] text-[#9A5E28] border border-[#F5DFC2]'
            }`}
          >
            {directionLabel}
          </span>
          <span className="text-[0.6875rem] text-[#B09896] tabular-nums truncate">
            {order.createdAt}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className={`px-2.5 py-0.5 rounded-full border text-[0.6875rem] font-semibold whitespace-nowrap ${statusMeta.className}`}
          >
            {statusMeta.text}
          </span>

          {canQuickCloseTopRight && onCloseOrder && (
            <button
              type="button"
              aria-label={`关闭心意单 ${order.id}`}
              onClick={(e) => {
                e.stopPropagation();
                onCloseOrder(order.id);
              }}
              className="w-6 h-6 rounded-full bg-[#FFF2F5] border border-[#F3DCE2] text-[#9E5266] hover:bg-[#FFE4EC] flex items-center justify-center cursor-pointer active:scale-92"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {showDeleteButton && onDeleteOrder && (
            <button
              type="button"
              aria-label={`删除记录 ${order.id}`}
              onClick={(e) => {
                e.stopPropagation();
                onDeleteOrder(order.id);
              }}
              className="w-6 h-6 rounded-full bg-[#FFF0F3] border border-[#F5C2CE] text-[#D9536F] flex items-center justify-center cursor-pointer active:scale-92"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Items List */}
      <div className="space-y-1.5 border-y border-[#F5E8E0] py-2.5">
        {order.items.map((item, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between text-sm text-[#4A3E3D]"
          >
            <span className="font-medium">
              {item.name} × {item.quantity}
            </span>
            <span className="tabular-nums text-xs text-[#8C7B7A]">
              {item.heartCost === 0
                ? '免费'
                : `${item.heartCost * item.quantity} 方糖`}
            </span>
          </div>
        ))}
      </div>

      {/* Note + Sugar Summary */}
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-[#6B5759] truncate">
          备注：「{order.sweetNote}」
        </p>
        <span className="text-xs font-semibold text-[#9E3E51] shrink-0 inline-flex items-center gap-1 tabular-nums">
          <SugarCubeIcon className="w-3.5 h-3.5" />
          <span>{order.totalHearts} 方糖</span>
        </span>
      </div>

      {/* Role-Specific Interactive Redemption Actions (Only when Open/Active) */}
      {!isClosed && (
        <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
          {isFulfiller && order.status === '待TA接单' && (
            <>
              {onWithdrawOrder ? (
                <button
                  type="button"
                  onClick={() => onWithdrawOrder(order.id)}
                  className="px-2.5 py-1.5 rounded-full text-[0.6875rem] text-[#9E7882] hover:text-[#D9536F] hover:bg-[#FFF5F7] inline-flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>暂缓退回</span>
                </button>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-2 ml-auto">
                {onAcceptOrder && (
                  <button
                    type="button"
                    onClick={() => onAcceptOrder(order.id)}
                    className="px-3.5 py-1.5 rounded-full bg-[#FFF5F7] border border-[#F3C5D1] text-[#9E3E51] text-xs font-medium hover:bg-[#FFEBF0] cursor-pointer active:scale-95 transition-transform"
                  >
                    先接单
                  </button>
                )}
                {onCompleteOrder && (
                  <button
                    type="button"
                    onClick={() => onCompleteOrder(order.id)}
                    className="btn-love-primary px-4 py-1.5 min-h-[34px] text-xs inline-flex items-center gap-1 cursor-pointer active:scale-95 transition-transform"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>立即兑现</span>
                  </button>
                )}
              </div>
            </>
          )}

          {isFulfiller && order.status === '甜蜜兑现中' && (
            <>
              <span className="text-[0.6875rem] text-[#A87A86]">
                完成后点右侧按钮即可自动完结此单
              </span>
              {onCompleteOrder && (
                <button
                  type="button"
                  onClick={() => onCompleteOrder(order.id)}
                  className="btn-love-primary px-4 py-1.5 min-h-[34px] text-xs inline-flex items-center gap-1 ml-auto cursor-pointer active:scale-95 transition-transform"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>已完成兑现</span>
                </button>
              )}
            </>
          )}

          {!isFulfiller && isRequester && order.status === '待TA接单' && (
            <>
              {onWithdrawOrder && (
                <button
                  type="button"
                  onClick={() => onWithdrawOrder(order.id)}
                  className="px-3 py-1.5 rounded-full bg-[#FFFDF8] border border-[#EAD4DA] text-[0.6875rem] font-medium text-[#8E5B66] hover:border-[#D9536F] hover:text-[#D9536F] inline-flex items-center gap-1 cursor-pointer active:scale-95 transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>
                    {order.totalHearts > 0 ? '撤回并退方糖' : '撤回此单'}
                  </span>
                </button>
              )}
              {onCloseOrder && (
                <button
                  type="button"
                  onClick={() => onCloseOrder(order.id)}
                  className="px-3 py-1.5 rounded-full bg-[#FFF5F7] border border-[#F3DCE2] text-[0.6875rem] font-medium text-[#9E3E51] hover:bg-[#FFEBF0] ml-auto inline-flex items-center gap-1 cursor-pointer active:scale-95 transition-colors"
                >
                  <Check className="w-3 h-3" />
                  <span>{hasExplicitOrigin ? '对方已兑现 · 关单' : '完成并关闭'}</span>
                </button>
              )}
            </>
          )}

          {!isFulfiller && isRequester && order.status === '甜蜜兑现中' && (
            <>
              <span className="text-[0.6875rem] text-[#9E7882]">
                {targetName} 正在为你准备中…
              </span>
              {onCloseOrder && (
                <button
                  type="button"
                  onClick={() => onCloseOrder(order.id)}
                  className="px-3.5 py-1.5 rounded-full bg-[#FFF5F7] border border-[#F3C5D1] text-[#9E3E51] text-xs font-medium hover:bg-[#FFEBF0] ml-auto inline-flex items-center gap-1 cursor-pointer active:scale-95 transition-transform"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>确认已兑现 · 关闭</span>
                </button>
              )}
            </>
          )}

          {isRequester && order.status === '已温柔兑现' && onCloseOrder && (
            <>
              <span className="text-[0.6875rem] font-medium text-[#2F7D54] inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                <span>{targetName} 已温柔兑现完毕 ♡</span>
              </span>
              <button
                type="button"
                onClick={() => onCloseOrder(order.id)}
                className="px-4 py-1.5 rounded-full bg-[#2F7D54] hover:bg-[#276B47] text-white text-xs font-semibold inline-flex items-center gap-1 ml-auto shadow-2xs cursor-pointer active:scale-95 transition-transform"
              >
                <Check className="w-3.5 h-3.5" />
                <span>收到并关闭</span>
              </button>
            </>
          )}
        </div>
      )}
    </article>
  );
};
