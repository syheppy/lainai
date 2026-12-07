import React, { useState } from 'react';
import { Check, Heart, Trash2 } from 'lucide-react';
import { PlanItem } from '../../types/creamy';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';

/* ============================================================================
 * 4. 心愿详情二级页 (PlanDetailSecondaryView - 极简便签阅读与随手改写)
 * ========================================================================== */
export const PlanDetailSecondaryView: React.FC<{
  plan: PlanItem;
  onBack: () => void;
  onTogglePlan: (id: string) => void;
  onUpdatePlan: (plan: PlanItem) => void;
  onDeletePlan?: (id: string) => void;
}> = ({ plan, onTogglePlan, onUpdatePlan, onDeletePlan }) => {
  const [title, setTitle] = useState(plan.title);
  const [note, setNote] = useState(plan.note);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePlan({
      ...plan,
      title: title.trim() || plan.title,
      note: note.trim() || plan.note,
    });
  };

  return (
    <div aria-label="心愿详情二级页面" className="space-y-6 pb-6">
      <form onSubmit={handleSave} className="space-y-6">
        {/* Single Minimalist Stationery Note Paper */}
        <div
          className="rounded-3xl p-6 hairline-frame space-y-5"
          style={{
            background:
              'linear-gradient(175deg, #FFFDF8 0%, #FFF9F5 70%, #FFECCC/35 100%)',
            boxShadow: 'var(--shadow-resting)',
          }}
        >
          <div className="flex items-center justify-between gap-2 text-[#9E3E51] typo-label-sm">
            <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
              <Heart className="w-3.5 h-3.5 text-[#FF8A9E] fill-[#FF8A9E] shrink-0" />
              <span className="truncate">
                {plan.completed ? '✨ 已携手达成的心愿' : '🌱 正在期待实现中'}
              </span>
            </span>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onTogglePlan(plan.id)}
                className={`px-3.5 py-1.5 rounded-full typo-label-sm flex items-center gap-1 cursor-pointer transition-all ${
                  plan.completed
                    ? 'bg-[#FF6584] text-white'
                    : 'bg-[#FFF5F7] border border-[#FF8A9E] text-[#9E3E51]'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                <span>{plan.completed ? '已达成' : '点亮达成'}</span>
              </button>

              {onDeletePlan && (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  aria-label="移出该心愿"
                  title="移出心愿"
                  className="w-7 h-7 rounded-full text-[#C4AEB2] hover:text-[#D9536F] hover:bg-[#FFF0F3] active:scale-92 flex items-center justify-center cursor-pointer transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <input
            type="text"
            aria-label="心愿名称"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-transparent border-0 border-b border-dashed border-[#F5E8E0] pb-3.5 typo-headline-md text-[#4A3E3D] focus:outline-none focus:border-[#FF8A9E]"
          />

          <textarea
            rows={6}
            aria-label="心愿随笔"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="随手补充关于这个心愿的悄悄话..."
            className="w-full bg-transparent border-0 typo-body-lg text-[#554244] resize-none focus:outline-none leading-relaxed"
          />
        </div>

        <button
          type="submit"
          className="btn-love-primary w-full py-3.5 min-h-[48px] flex items-center justify-center gap-2 cursor-pointer"
        >
          <Check className="w-4 h-4" />
          <span>保存便签</span>
        </button>
      </form>

      {onDeletePlan && (
        <ConfirmDeleteModal
          open={confirmDelete}
          title="移出这个恋爱心愿？"
          itemName={plan.title}
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => {
            setConfirmDelete(false);
            onDeletePlan(plan.id);
          }}
        />
      )}
    </div>
  );
};
