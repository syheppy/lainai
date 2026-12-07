import React, { useState } from 'react';
import {
  Lock,
  MessageCircleHeart,
  Plus,
  Sparkles,
  Unlock,
  X,
} from 'lucide-react';
import { CoupleQAItem } from '../../types/creamy';
import { ConfirmDeleteModal, useLongPressTrigger } from './ConfirmDeleteModal';
import { SecondaryHeaderBar } from './SecondaryHeaderBar';

export const CoupleQASecondaryView: React.FC<{
  qaList: CoupleQAItem[];
  myRole?: 'A' | 'B';
  partnerAName?: string;
  partnerBName?: string;
  onBack: () => void;
  onAnswerQA: (qaId: string, answerText: string) => void;
  onAddQuestion: (questionText: string, myAnswerText: string) => void;
  onDeleteQA?: (qaId: string) => void;
}> = ({
  qaList,
  myRole = 'B',
  partnerAName = '阿泽',
  partnerBName = '小糯',
  onBack,
  onAnswerQA,
  onAddQuestion,
  onDeleteQA,
}) => {
  const [answerDrafts, setAnswerDrafts] = useState<Record<string, string>>({});
  const [newQuestion, setNewQuestion] = useState('');
  const [newMyAnswer, setNewMyAnswer] = useState('');
  const [isManaging, setIsManaging] = useState(false);
  const [pendingDeleteQA, setPendingDeleteQA] = useState<CoupleQAItem | null>(
    null
  );

  const { bindLongPress } = useLongPressTrigger<CoupleQAItem>((item) => {
    if (onDeleteQA) setPendingDeleteQA(item);
  });

  const handleUnlockSubmit = (e: React.FormEvent, qaId: string) => {
    e.preventDefault();
    const text = (answerDrafts[qaId] || '').trim();
    if (!text) return;
    onAnswerQA(qaId, text);
    setAnswerDrafts((prev) => ({ ...prev, [qaId]: '' }));
  };

  const handleCreateQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim()) return;
    onAddQuestion(
      newQuestion.trim(),
      newMyAnswer.trim() || '只要是和你一起度过的时刻，全都超级喜欢 ♡'
    );
    setNewQuestion('');
    setNewMyAnswer('');
  };

  return (
    <div aria-label="默契问答室二级页面" className="space-y-4 pb-6">
      <SecondaryHeaderBar
        subtitle="灵魂一问 · 双人同步揭晓"
        onBack={onBack}
        rightBadge={
          onDeleteQA && qaList.length > 0 ? (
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
          ) : undefined
        }
      />

      {/* Questions List (Pending first, then Unlocked) */}
      <div className="space-y-3.5">
        {qaList.length === 0 && (
          <div className="rounded-[26px] bg-[#FFFBF9] border border-[#F3DCE2] p-6 text-center text-xs text-[#9A7A82]">
            问答室暂时还没有题目，在下方发起第一道灵魂提问吧 ♡
          </div>
        )}
        {qaList.map((item) => (
          <article
            key={item.id}
            data-testid={`qa-card-${item.id}`}
            {...(onDeleteQA ? bindLongPress(item) : {})}
            className="rounded-[26px] p-5 space-y-3.5 border transition-all select-none"
            style={{
              background: item.unlocked
                ? '#FFFBF9'
                : 'linear-gradient(180deg, #FFF6F8 0%, #FFFBF9 65%, #FDF2F5 100%)',
              borderColor: item.unlocked ? '#F3DCE2' : '#E8B8C6',
              boxShadow: '0 8px 24px -10px rgba(190, 105, 128, 0.08)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#8E4356] flex items-center gap-1.5">
                <MessageCircleHeart className="w-3.5 h-3.5 text-[#E06D85]" />
                <span>{item.date}</span>
              </span>
              <div className="flex items-center gap-1.5">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[0.6875rem] font-medium inline-flex items-center gap-1 ${
                    item.unlocked
                      ? 'bg-[#FDF2F5] text-[#8E4356] border border-[#F3DCE2]'
                      : 'bg-[#E5738A] text-white'
                  }`}
                >
                  {item.unlocked ? (
                    <>
                      <Unlock className="w-3 h-3 text-[#E06D85]" />
                      <span>已揭晓 · +2糖</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3 h-3" />
                      <span>待你作答</span>
                    </>
                  )}
                </span>
                {isManaging && onDeleteQA && (
                  <button
                    type="button"
                    aria-label={`移出问答「${item.question}」`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setPendingDeleteQA(item);
                    }}
                    className="w-6 h-6 rounded-full bg-[#FFF0F3] border border-[#F5C2CE] text-[#D9536F] flex items-center justify-center cursor-pointer active:scale-95"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <h2 className="typo-title-md text-[#4A3439] leading-snug">
              Q：{item.question}
            </h2>

            {item.unlocked ? (
              <div className="grid grid-cols-1 gap-2.5 pt-0.5">
                <div className="rounded-2xl bg-[#FDF2F5]/75 border border-[#F3DCE2] p-3.5 space-y-1">
                  <div className="flex items-center justify-between text-[0.6875rem] font-semibold text-[#8E4356]">
                    <span>{partnerAName}的信笺</span>
                    <span className="text-[#D95B76]">♡ 契合印章</span>
                  </div>
                  <p className="text-xs text-[#4A3439] leading-relaxed">
                    {item.partnerAAnswer}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#FFFDFC] border border-[#F3DCE2] p-3.5 space-y-1">
                  <div className="text-[0.6875rem] font-semibold text-[#D95B76]">
                    {partnerBName}的信笺
                  </div>
                  <p className="text-xs text-[#4A3439] leading-relaxed">
                    {item.partnerBAnswer}
                  </p>
                </div>
              </div>
            ) : (
              (() => {
                const myExisting =
                  myRole === 'A'
                    ? item.partnerAAnswer.trim()
                    : item.partnerBAnswer.trim();
                const taExisting =
                  myRole === 'A'
                    ? item.partnerBAnswer.trim()
                    : item.partnerAAnswer.trim();
                const taName = myRole === 'A' ? partnerBName : partnerAName;

                return (
                  <form
                    onSubmit={(e) => handleUnlockSubmit(e, item.id)}
                    className="space-y-2.5 pt-0.5"
                  >
                    <div className="rounded-2xl bg-[#FDF2F5]/80 border border-dashed border-[#E8B8C6] px-3.5 py-2.5 flex items-center justify-between text-xs text-[#8E4356]">
                      <span>
                        {taExisting
                          ? `🔒 ${taName}的答案已封存`
                          : myExisting
                          ? `💌 你的答案已封存 · 等待${taName}作答`
                          : `⏳ 等待你们写下答案`}
                      </span>
                      <span className="text-[0.6875rem] text-[#9A7A82]">
                        双人答完同步揭晓
                      </span>
                    </div>

                    <input
                      type="text"
                      aria-label="填写你的默契回答"
                      value={answerDrafts[item.id] || ''}
                      onChange={(e) =>
                        setAnswerDrafts((prev) => ({
                          ...prev,
                          [item.id]: e.target.value,
                        }))
                      }
                      placeholder={
                        myExisting
                          ? `已填「${myExisting}」，可重新修改...`
                          : '写下你的回答，揭晓双方心意...'
                      }
                      className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FFFDFC] border border-[#F3DCE2] text-xs text-[#4A3439] placeholder:text-[#B0959C] focus:outline-none focus:border-[#E5738A]"
                    />

                    <button
                      type="submit"
                      className="w-full py-2.5 min-h-[42px] rounded-2xl text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                      style={{
                        background:
                          'linear-gradient(135deg, #F08A9D 0%, #E06D85 100%)',
                      }}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>
                        {taExisting
                          ? '解锁双人答案（方糖 +2）'
                          : myExisting
                          ? '更新我的封存答案'
                          : '封存我的回答 · 等待TA揭晓'}
                      </span>
                    </button>
                  </form>
                );
              })()
            )}
          </article>
        ))}
      </div>

      {/* Ask a New Question Card */}
      <form
        onSubmit={handleCreateQuestion}
        className="rounded-[26px] bg-[#FFFBF9] border border-[#F3DCE2] p-4 space-y-2.5"
      >
        <h3 className="text-xs font-semibold text-[#8E4356]">
          + 发起新提问
        </h3>
        <input
          type="text"
          aria-label="新灵魂提问题目"
          value={newQuestion}
          onChange={(e) => setNewQuestion(e.target.value)}
          placeholder="输入你想问 TA 的问题..."
          className="w-full px-3.5 py-2 rounded-2xl bg-[#FFFDFC] border border-[#F3DCE2] text-xs text-[#4A3439] placeholder:text-[#B0959C] focus:outline-none focus:border-[#E5738A]"
        />
        <input
          type="text"
          aria-label="我的回答"
          value={newMyAnswer}
          onChange={(e) => setNewMyAnswer(e.target.value)}
          placeholder="顺便写下你的答案（选填）..."
          className="w-full px-3.5 py-2 rounded-2xl bg-[#FFFDFC] border border-[#F3DCE2] text-xs text-[#4A3439] placeholder:text-[#B0959C] focus:outline-none focus:border-[#E5738A]"
        />
        <button
          type="submit"
          className="w-full py-2 min-h-[38px] rounded-2xl bg-[#FCE8EE] text-[#8E4356] text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-[#E06D85]" />
          <span>收录进问答室</span>
        </button>
      </form>

      <ConfirmDeleteModal
        open={Boolean(pendingDeleteQA)}
        title="移出这道默契问答？"
        itemName={pendingDeleteQA?.question}
        onCancel={() => setPendingDeleteQA(null)}
        onConfirm={() => {
          if (pendingDeleteQA && onDeleteQA) {
            onDeleteQA(pendingDeleteQA.id);
          }
          setPendingDeleteQA(null);
        }}
      />
    </div>
  );
};
