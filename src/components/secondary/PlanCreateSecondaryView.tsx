import React, { useState } from 'react';
import { Heart, Sparkles } from 'lucide-react';
import { PlanItem } from '../../types/creamy';
import { SecondaryHeaderBar } from './SecondaryHeaderBar';

/* ============================================================================
 * 3. 新建心愿二级页 (PlanCreateSecondaryView - 极简一张便签纸，告别填表感)
 * ========================================================================== */
export const PlanCreateSecondaryView: React.FC<{
  partnerAName?: string;
  partnerBName?: string;
  onBack: () => void;
  onSavePlan: (plan: Omit<PlanItem, 'id' | 'completed'>) => void;
}> = ({
  partnerAName = '阿泽',
  partnerBName = '小糯',
  onBack,
  onSavePlan,
}) => {
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('写下一句你们想一起做的事吧 ♡');
      return;
    }
    onSavePlan({
      title: title.trim(),
      note: note.trim() || '一起慢慢实现的小确幸 ♡',
      targetDate: '随时出发',
      category: '心愿手账',
      assignee: `${partnerAName} & ${partnerBName}`,
      priority: '心动心愿',
    });
  };

  return (
    <div aria-label="新建心愿二级页面" className="space-y-6 pb-6">
      <SecondaryHeaderBar subtitle="心愿便签纸" onBack={onBack} />

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Single Minimalist Stationery Note Paper */}
        <div
          className="rounded-3xl p-6 hairline-frame space-y-5"
          style={{
            background:
              'linear-gradient(175deg, #FFFDF8 0%, #FFF9F5 70%, #FFECCC/35 100%)',
            boxShadow: 'var(--shadow-resting)',
          }}
        >
          <div className="flex items-center justify-between text-[#9E3E51] typo-label-sm">
            <span className="inline-flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5 text-[#FF8A9E] fill-[#FF8A9E]" />
              <span>
                {partnerAName} &amp; {partnerBName}的心愿便签
              </span>
            </span>
            <span className="text-[#8C7B7A]">No. 520</span>
          </div>

          {/* Direct Borderless Headline Input on the Paper */}
          <input
            type="text"
            aria-label="心愿或约会主题"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setError('');
            }}
            placeholder="写下一件想一起做的事..."
            className="w-full bg-transparent border-0 border-b border-dashed border-[#F5E8E0] pb-3.5 typo-headline-md text-[#4A3E3D] placeholder:text-[#8C7B7A]/55 focus:outline-none focus:border-[#FF8A9E]"
          />

          {/* Direct Borderless Free-Writing Canvas */}
          <textarea
            rows={6}
            aria-label="心愿随笔"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="在这里随手记下一点小灵感或悄悄话（不写也可以直接许愿 ♡）..."
            className="w-full bg-transparent border-0 typo-body-lg text-[#554244] placeholder:text-[#8C7B7A]/55 resize-none focus:outline-none leading-relaxed"
          />
        </div>

        {error && (
          <p className="typo-body-sm text-[#BA1A1A] text-center">{error}</p>
        )}

        <button
          type="submit"
          className="btn-love-primary w-full py-3.5 min-h-[48px] flex items-center justify-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>折好便签 · 许下心愿</span>
        </button>
      </form>
    </div>
  );
};
