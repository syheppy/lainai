import React, { useState } from 'react';
import { Check, ChevronRight, Heart, Plus, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { PlanCategory, PlanItem } from '../types/creamy';
import { filterPlans } from '../utils/creamyLogic';
import {
  ConfirmDeleteModal,
  useLongPressTrigger,
} from './secondary/ConfirmDeleteModal';

interface PlanViewProps {
  plans: PlanItem[];
  onTogglePlan: (id: string) => void;
  onOpenCreatePlan: () => void;
  onOpenPlanDetail: (planId: string) => void;
  onDeletePlan?: (id: string) => void;
}

export const PlanView: React.FC<PlanViewProps> = ({
  plans,
  onTogglePlan,
  onOpenCreatePlan,
  onOpenPlanDetail,
  onDeletePlan,
}) => {
  const [selectedCategory, setSelectedCategory] =
    useState<PlanCategory>('全部计划');
  const [isManaging, setIsManaging] = useState(false);
  const [pendingDeletePlan, setPendingDeletePlan] = useState<PlanItem | null>(
    null
  );

  const { bindLongPress, wasLongPressed } = useLongPressTrigger<PlanItem>(
    (item) => {
      if (onDeletePlan) setPendingDeletePlan(item);
    }
  );

  const completedCount = plans.filter((p) => p.completed).length;
  const totalCount = plans.length;
  const progressPercent =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
  const visiblePlans = filterPlans(plans, selectedCategory);

  return (
    <div className="space-y-6">
      {/* Airy Summary Card */}
      <section
        aria-label="恋爱百事清单进度"
        className="creamy-milestone-card p-6 space-y-4"
      >
        <div className="flex items-baseline justify-between">
          <div>
            <p className="typo-body-sm text-[#6E6148]">恋爱愿望达成率</p>
            <h1
              data-testid="plan-progress-text"
              className="typo-display-lg text-[#4A3E3D] mt-0.5"
            >
              {progressPercent}%
            </h1>
          </div>

          <span className="px-3.5 py-1.5 rounded-full bg-[#FFFDF8] hairline-frame typo-label-md text-[#9E3E51] tabular-nums">
            已达成 {completedCount} / {totalCount}
          </span>
        </div>

        <div
          className="w-full h-2.5 rounded-full bg-[#FFFDF8] overflow-hidden"
          style={{ boxShadow: 'var(--shadow-plush-inset)' }}
        >
          <div
            className="h-full rounded-full transition-[width] duration-300 ease-out"
            style={{
              width: `${progressPercent}%`,
              background: 'linear-gradient(90deg, #FF8A9E 0%, #FF6584 100%)',
            }}
          />
        </div>
      </section>

      {/* Effortless Status Filter + Discreet Manage + Add Wish Button */}
      <div className="flex items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="规划状态筛选"
          className="flex items-center gap-1.5"
        >
          {(
            [
              { id: '全部计划', short: '全部' },
              { id: '待实现', short: '待实现' },
              { id: '已达成', short: '已达成' },
            ] as const
          ).map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat.id)}
                className={`${
                  active ? 'chip-filter-active' : 'chip-filter'
                } px-3.5 py-1.5 min-h-[34px] cursor-pointer whitespace-nowrap shrink-0`}
              >
                {cat.short}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onDeletePlan && totalCount > 0 && (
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
            onClick={onOpenCreatePlan}
            aria-label="新建恋爱心愿"
            className="btn-love-primary px-4 py-1.5 min-h-[34px] flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>写心愿</span>
          </button>
        </div>
      </div>

      {/* Breathable Checklist Cards */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedCategory}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-3.5"
        >
          {visiblePlans.map((item, idx) => (
            <div
              key={item.id}
              {...(onDeletePlan ? bindLongPress(item) : {})}
              className={`creamy-card ${
                idx >= 6 ? 'creamy-list-row-deferred' : ''
              } p-5 flex items-center gap-4 transition-[transform,opacity] duration-180 select-none ${
                item.completed ? 'bg-[#FFFDF8]/80 opacity-85' : 'bg-[#FFFFFF]'
              }`}
            >
              <button
                type="button"
                role="checkbox"
                aria-checked={item.completed}
                aria-label={`切换心愿「${item.title}」完成状态`}
                onClick={() => onTogglePlan(item.id)}
                className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-[transform,background-color,border-color,color] duration-180 active:scale-95 cursor-pointer shrink-0 ${
                  item.completed
                    ? 'bg-[#FF6584] text-[#FFFFFF] border border-[#FF6584]'
                    : 'bg-[#FFFDF8] text-[#FF8A9E] border-[1.5px] border-[#F5E8E0]'
                }`}
              >
                {item.completed ? (
                  <Check className="w-4 h-4 stroke-[2.6]" />
                ) : (
                  <Heart className="w-4 h-4 text-[#FF8A9E]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  if (wasLongPressed()) return;
                  onOpenPlanDetail(item.id);
                }}
                aria-label={`查看心愿「${item.title}」详情`}
                className="flex-1 min-w-0 flex items-center justify-between gap-2 text-left cursor-pointer"
              >
                <div className="min-w-0 space-y-1">
                  <h3
                    className={`typo-label-lg truncate ${
                      item.completed
                        ? 'line-through text-[#8C7B7A]'
                        : 'text-[#4A3E3D]'
                    }`}
                  >
                    {item.title}
                  </h3>
                  <p className="typo-body-sm text-[#8C7B7A] truncate">
                    {item.note || '写给我们的恋爱心愿 ♡'}
                  </p>
                </div>
                {!isManaging && (
                  <ChevronRight className="w-4 h-4 text-[#8C7B7A] shrink-0" />
                )}
              </button>

              {isManaging && onDeletePlan && (
                <button
                  type="button"
                  onClick={() => setPendingDeletePlan(item)}
                  aria-label={`移出心愿「${item.title}」`}
                  className="w-7 h-7 rounded-full bg-[#FFF0F3] text-[#D9536F] hover:bg-[#FFE2E9] flex items-center justify-center shrink-0 cursor-pointer active:scale-92 transition-[transform,background-color] duration-150"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </motion.div>
      </AnimatePresence>

      {onDeletePlan && (
        <ConfirmDeleteModal
          open={Boolean(pendingDeletePlan)}
          title="移出这个恋爱心愿？"
          itemName={pendingDeletePlan?.title}
          onCancel={() => setPendingDeletePlan(null)}
          onConfirm={() => {
            if (pendingDeletePlan) {
              onDeletePlan(pendingDeletePlan.id);
            }
            setPendingDeletePlan(null);
          }}
        />
      )}
    </div>
  );
};
