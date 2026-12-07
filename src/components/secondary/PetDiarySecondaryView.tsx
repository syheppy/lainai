import React, { useState } from 'react';
import { BookOpen, X } from 'lucide-react';
import { PetState } from '../../types/creamy';
import { MochiPetIllustration } from '../CreamyPetIllustration';
import { ConfirmDeleteModal, useLongPressTrigger } from './ConfirmDeleteModal';
import { SecondaryHeaderBar } from './SecondaryHeaderBar';

type DiaryEntry = PetState['diary'][number];

/* ============================================================================
 * 7. 萌宠成长手记二级页 (PetDiarySecondaryView)
 * ========================================================================== */
export const PetDiarySecondaryView: React.FC<{
  pet: PetState;
  onBack: () => void;
  onAddPetDiaryNote: (text: string) => void;
  onDeletePetDiary?: (entryId: string) => void;
}> = ({ pet, onBack, onAddPetDiaryNote, onDeletePetDiary }) => {
  const [customNote, setCustomNote] = useState('');
  const [isManaging, setIsManaging] = useState(false);
  const [pendingDeleteEntry, setPendingDeleteEntry] =
    useState<DiaryEntry | null>(null);

  const { bindLongPress } = useLongPressTrigger<DiaryEntry>((entry) => {
    if (onDeletePetDiary) setPendingDeleteEntry(entry);
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customNote.trim()) return;
    onAddPetDiaryNote(customNote.trim());
    setCustomNote('');
  };

  return (
    <div aria-label="萌宠成长手记二级页面" className="space-y-5 pb-6">
      <SecondaryHeaderBar subtitle={`${pet.name} · ${pet.breed}`} onBack={onBack} />

      {/* Pet Profile Summary Card */}
      <div className="creamy-milestone-card p-5 flex items-center gap-4">
        <div className="w-20 h-20 rounded-2xl bg-[#FFFDF8] hairline-frame flex items-center justify-center overflow-hidden shrink-0">
          <div className="scale-55">
            <MochiPetIllustration
              accessory={pet.accessory}
              lastAction={pet.lastAction}
              speciesId={pet.speciesId}
              stage={pet.stage}
            />
          </div>
        </div>
        <div className="space-y-1 flex-1">
          <div className="flex items-center justify-between">
            <h2 className="typo-headline-sm text-[#4A3E3D]">{pet.name}</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-[#FFFDF8] hairline-frame typo-label-sm text-[#FF6584]">
              Lv.{pet.level}
            </span>
          </div>
          <p className="typo-body-sm text-[#6E6148]">{pet.breed}</p>
          <p className="typo-body-sm text-[#9E3E51]">
            当前成长值 EXP {pet.exp} / {pet.maxExp}
          </p>
        </div>
      </div>

      {/* Add Custom Pet Diary Form */}
      <form
        onSubmit={handleSubmit}
        className="creamy-card p-4 flex items-center gap-2"
      >
        <input
          type="text"
          aria-label="记录萌宠新动态"
          value={customNote}
          onChange={(e) => setCustomNote(e.target.value)}
          placeholder="记录一条糯米布丁今天的可爱瞬间..."
          className="creamy-input flex-1 px-4 py-2"
        />
        <button
          type="submit"
          className="btn-love-primary px-4 py-2 min-h-[40px] cursor-pointer shrink-0"
        >
          记入手册
        </button>
      </form>

      {/* Full Chronological Diary Timeline */}
      <section className="creamy-card p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="typo-label-lg text-[#4A3E3D] flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-[#FF8A9E]" />
            <span>全部小窝成长手记（{pet.diary.length}）</span>
          </h3>
          {onDeletePetDiary && pet.diary.length > 0 && (
            <button
              type="button"
              onClick={() => setIsManaging((prev) => !prev)}
              className={`px-2 py-1 text-xs rounded-full cursor-pointer transition-colors ${
                isManaging
                  ? 'text-[#D9536F] bg-[#FFF0F3] font-medium'
                  : 'text-[#B5A1A3] hover:text-[#8C7B7A]'
              }`}
            >
              {isManaging ? '完成' : '整理'}
            </button>
          )}
        </div>

        <div className="space-y-3">
          {pet.diary.map((entry) => (
            <div
              key={entry.id}
              {...(onDeletePetDiary ? bindLongPress(entry) : {})}
              className="rounded-2xl bg-[#FFFDF8] hairline-frame p-4 flex items-start justify-between gap-3 select-none"
            >
              <div className="space-y-1 min-w-0 flex-1">
                <p className="typo-body-md text-[#4A3E3D]">{entry.text}</p>
                <span className="typo-body-sm text-[#8C7B7A]">
                  记录于 {entry.time}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="px-2.5 py-1 rounded-full bg-[#FFF5F7] text-[#FF6584] typo-label-sm">
                  +{entry.intimacyDelta} 亲密
                </span>
                {isManaging && onDeletePetDiary && (
                  <button
                    type="button"
                    aria-label="移出这条成长手记"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPendingDeleteEntry(entry);
                    }}
                    className="w-6 h-6 rounded-full bg-[#FFF0F3] border border-[#F5C2CE] text-[#D9536F] flex items-center justify-center cursor-pointer active:scale-95"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <ConfirmDeleteModal
        open={Boolean(pendingDeleteEntry)}
        title="移出这条成长手记？"
        itemName={pendingDeleteEntry?.text}
        onCancel={() => setPendingDeleteEntry(null)}
        onConfirm={() => {
          if (pendingDeleteEntry && onDeletePetDiary) {
            onDeletePetDiary(pendingDeleteEntry.id);
          }
          setPendingDeleteEntry(null);
        }}
      />
    </div>
  );
};
