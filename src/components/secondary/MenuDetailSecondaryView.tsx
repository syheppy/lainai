import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Clock,
  Edit3,
  Minus,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  CouponCoverMode,
  CouponTicketTheme,
  CustomCouponDraft,
  MenuIllustration,
  MenuItem,
} from '../../types/creamy';
import {
  ALL_COUPON_ILLUSTRATIONS,
  COUPON_THEME_PALETTES,
} from '../../utils/creamyLogic';
import { CouponCoverArt } from '../CreamyCouponIllustrations';
import { SugarCubeIcon } from '../SugarCubeIcon';
import {
  playStampPressSound,
  processPolaroidPhotoFile,
} from '../../utils/creamySoundAndPhoto';
import { uploadPhotoApi } from '../../utils/cloudSync';
import { SecondaryHeaderBar } from './SecondaryHeaderBar';

/* ============================================================================
 * 5. 心意详情二级页 (MenuDetailSecondaryView)
 * ========================================================================== */
export const MenuDetailSecondaryView: React.FC<{
  item: MenuItem;
  quantity: number;
  heartPoints?: number;
  onBack: () => void;
  onAdd: (id: string) => void;
  onDecrease: (id: string) => void;
  onUpdateMenuItem?: (id: string, draft: Partial<CustomCouponDraft>) => void;
  onDeleteMenuItem?: (id: string) => void;
  onOpenKitchenOrders: () => void;
}> = ({
  item,
  quantity,
  heartPoints = 0,
  onBack,
  onAdd,
  onDecrease,
  onUpdateMenuItem,
  onDeleteMenuItem,
  onOpenKitchenOrders,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Edit Form States
  const [editName, setEditName] = useState(item.name);
  const [editDesc, setEditDesc] = useState(item.description);
  const [editCost, setEditCost] = useState<number>(item.heartCost);
  const [editTheme, setEditTheme] = useState<CouponTicketTheme>(
    item.ticketTheme ?? 'rose'
  );
  const [editCoverMode, setEditCoverMode] = useState<CouponCoverMode>(
    item.coverMode ?? 'illustration'
  );
  const [editIllustration, setEditIllustration] = useState<MenuIllustration>(
    item.illustration
  );
  const [editCoverUrl, setEditCoverUrl] = useState<string>(
    item.customCoverUrl ?? ''
  );
  const [editEmoji, setEditEmoji] = useState<string>(
    item.customCoverEmoji ?? '💆‍♀️'
  );
  const [editStamp, setEditStamp] = useState<string>(
    item.stampText ?? item.tag ?? '专属定制'
  );
  const [editAssignee, setEditAssignee] = useState<string>(
    item.assignee ?? 'TA 专属兑现'
  );
  const [editValidity, setEditValidity] = useState<string>(
    item.validityText ?? '永久有效'
  );
  const [editMaxUses, setEditMaxUses] = useState<number | null>(
    item.maxUses ?? null
  );
  const [editPrepMinutes, setEditPrepMinutes] = useState<number>(
    item.prepMinutes || 15
  );
  const [editPromiseClause, setEditPromiseClause] = useState<string>(
    item.promiseClause ?? '凭此券召唤，对方不得以任何理由推脱耍赖 ♡'
  );

  const detailFileInputRef = useRef<HTMLInputElement | null>(null);

  const themeKey: CouponTicketTheme = isEditing
    ? editTheme
    : item.ticketTheme ?? 'rose';
  const palette =
    COUPON_THEME_PALETTES[themeKey] || COUPON_THEME_PALETTES.rose;

  const isSoldOut =
    typeof item.maxUses === 'number' &&
    item.maxUses > 0 &&
    item.orderedCount >= item.maxUses;

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await processPolaroidPhotoFile(file, 720, 0.82);
      setEditCoverUrl(dataUrl);
      setEditCoverMode('photo');
      uploadPhotoApi(dataUrl).then((remoteUrl) => {
        if (remoteUrl) {
          setEditCoverUrl(remoteUrl);
        }
      });
    } catch {
      // ignore
    }
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return;
    playStampPressSound();
    onUpdateMenuItem?.(item.id, {
      name: editName.trim(),
      description: editDesc.trim() || item.description,
      heartCost: editCost,
      prepMinutes: editPrepMinutes,
      ticketTheme: editTheme,
      coverMode:
        editCoverMode === 'photo' && !editCoverUrl
          ? 'illustration'
          : editCoverMode,
      illustration: editIllustration,
      customCoverUrl: editCoverMode === 'photo' ? editCoverUrl : undefined,
      customCoverEmoji: editCoverMode === 'emoji' ? editEmoji : undefined,
      stampText: editStamp.trim() || '专属定制',
      assignee: editAssignee.trim() || 'TA 专属兑现',
      validityText: editValidity.trim() || '永久有效',
      maxUses: editMaxUses,
      promiseClause: editPromiseClause.trim(),
    });
    setIsEditing(false);
  };

  return (
    <div aria-label="心意详情二级页面" className="space-y-5 pb-6">
      <div data-morph-detail-chrome="true">
        <SecondaryHeaderBar subtitle="专属心意礼券" onBack={onBack} />
      </div>

      <article
        data-morph-hero-card="true"
        data-no-pull-dismiss={isEditing ? 'true' : undefined}
        style={{
          background: palette.cardGradient,
          borderColor: palette.border,
        }}
        className="relative rounded-[28px] border shadow-[0_14px_32px_-12px_rgba(158,62,81,0.14)] overflow-hidden"
      >
        <div className="p-5 pb-4 space-y-4">
          <div
            data-morph-hero-media="true"
            className="aspect-[4/3] w-full rounded-2xl overflow-hidden border"
            style={{ borderColor: palette.border }}
          >
            <CouponCoverArt
              illustration={isEditing ? editIllustration : item.illustration}
              coverMode={isEditing ? editCoverMode : item.coverMode}
              customCoverUrl={isEditing ? editCoverUrl : item.customCoverUrl}
              customCoverEmoji={isEditing ? editEmoji : item.customCoverEmoji}
              ticketTheme={themeKey}
              stampText={
                isEditing ? editStamp : item.stampText || item.tag || '心意特权'
              }
            />
          </div>

          <div className="space-y-2.5 px-1 pt-1">
            <div className="flex items-center justify-between gap-2 text-xs text-[#8C7B7A] flex-wrap">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span
                  style={{
                    backgroundColor: palette.badgeBg,
                    borderColor: palette.badgeBorder,
                    color: palette.accentText,
                  }}
                  className="px-2 py-0.5 rounded-lg border text-[0.6875rem] font-semibold"
                >
                  {item.assignee || 'TA 专属兑现'}
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-[#FFFDF8] border border-[#F0E2E6] text-[0.6875rem] text-[#7A6867]">
                  {item.validityText || '永久有效'}
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-[#FFFDF8] border border-[#F0E2E6] text-[0.6875rem] text-[#7A6867] tabular-nums">
                  {typeof item.maxUses === 'number' && item.maxUses > 0
                    ? `限用 ${item.maxUses} 次（已兑 ${item.orderedCount} 次）`
                    : `不限次数（已兑 ${item.orderedCount} 次）`}
                </span>
              </div>

              <span className="flex items-center gap-1 tabular-nums">
                <Clock className="w-3.5 h-3.5 text-[#FF8A9E]" />
                每次约 {item.prepMinutes} 分钟
              </span>
            </div>

            <div className="flex items-start justify-between gap-2">
              <h2 className="typo-headline-md text-[#4A3E3D]">{item.name}</h2>
              {onUpdateMenuItem && (
                <button
                  type="button"
                  onClick={() => setIsEditing((prev) => !prev)}
                  data-testid="detail-toggle-edit-btn"
                  className="px-3 py-1 rounded-full bg-[#FFFDF8] border border-[#F2DCE2] text-xs font-medium text-[#8E4356] inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>{isEditing ? '收起编辑' : '编辑礼券'}</span>
                </button>
              )}
            </div>

            <p className="typo-body-lg text-[#554244] leading-relaxed">
              {item.description}
            </p>

            {/* Sweet Contract Fine Print Clause */}
            <div className="p-3 rounded-2xl bg-[#FFFDF8]/85 border border-dashed border-[#ECD6DF] flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#E5738A] shrink-0 mt-0.5" />
              <p className="text-xs text-[#7A6266] leading-relaxed">
                <span className="font-semibold text-[#8E4356]">甜蜜契约：</span>
                {item.promiseClause ||
                  '凭此券召唤，对方不得以任何理由推脱耍赖 ♡'}
              </p>
            </div>
          </div>
        </div>

        {/* Perforated Tear-Off Divider with Semicircular Ticket Cutouts */}
        <div
          aria-hidden="true"
          className="relative flex items-center justify-between py-1"
        >
          <span
            style={{ borderColor: palette.notchBorder }}
            className="w-5 h-5 rounded-full bg-[#FFFDF8] border -ml-2.5 shrink-0"
          />
          <div
            style={{ borderColor: palette.dashBorder }}
            className="flex-1 border-t border-dashed mx-1.5"
          />
          <span
            style={{ borderColor: palette.notchBorder }}
            className="w-5 h-5 rounded-full bg-[#FFFDF8] border -mr-2.5 shrink-0"
          />
        </div>

        {/* Bottom Redemption Ticket Stub */}
        <div
          style={{ backgroundColor: palette.stubBg }}
          className="px-6 pt-3 pb-5 flex items-center justify-between gap-2"
        >
          <div className="space-y-0.5">
            <div
              style={{ color: palette.accentText }}
              className="flex items-center gap-1.5 typo-headline-sm"
            >
              <SugarCubeIcon className="w-5 h-5" />
              <span>
                {item.heartCost === 0
                  ? '0 方糖 · 免费宠溺'
                  : `${item.heartCost} 方糖`}
              </span>
            </div>
            <p className="text-[0.6875rem] text-[#8C7B7A] tabular-nums">
              当前持有 {heartPoints} 颗方糖
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <AnimatePresence initial={false}>
              {quantity > 0 && (
                <motion.div
                  key="detail-qty-stepper"
                  initial={{ opacity: 0, scale: 0.85, x: 8 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.85, x: 8 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="flex items-center gap-2.5"
                >
                  <button
                    type="button"
                    onClick={() => onDecrease(item.id)}
                    aria-label="减少份数"
                    className="w-9 h-9 rounded-full bg-[#FFECCC] text-[#4A3E3D] flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span
                    key={`qty-val-${quantity}`}
                    className="creamy-badge-pop typo-headline-sm text-[#4A3E3D] tabular-nums w-6 text-center"
                  >
                    {quantity}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
            <button
              type="button"
              disabled={isSoldOut}
              onClick={() => onAdd(item.id)}
              className="btn-love-primary px-4 py-2 min-h-[40px] flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              <span>{isSoldOut ? '已达次数上限' : '加入心意篮'}</span>
            </button>
          </div>
        </div>
      </article>

      {/* Inline Full Coupon Editor Panel */}
      <AnimatePresence>
        {isEditing && onUpdateMenuItem && (
          <motion.form
            key="detail-coupon-editor"
            data-morph-detail-chrome="true"
            onSubmit={handleSaveEdit}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="creamy-card p-5 space-y-4 bg-[#FFFDF9]"
          >
            <h3 className="typo-label-lg text-[#4A3E3D]">
              定制修改礼券外观与契约
            </h3>

            <div className="space-y-2">
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="礼券名称"
                className="creamy-input w-full px-3.5 py-2 text-xs"
              />
              <textarea
                rows={2}
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                placeholder="礼券描述"
                className="creamy-input w-full px-3.5 py-2 text-xs resize-none"
              />
            </div>

            {/* Theme selector */}
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-[#8E4356]">
                票面主题配色
              </span>
              <div className="grid grid-cols-5 gap-1.5">
                {(
                  Object.values(COUPON_THEME_PALETTES) as Array<
                    (typeof COUPON_THEME_PALETTES)[CouponTicketTheme]
                  >
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setEditTheme(t.id)}
                    className={`py-1.5 px-1 rounded-xl border text-[0.625rem] flex flex-col items-center gap-1 cursor-pointer ${
                      editTheme === t.id
                        ? 'bg-[#FDF2F5] border-[#E5738A] font-semibold'
                        : 'bg-[#FFFDFC] border-[#F3DCE2]'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full"
                      style={{ backgroundColor: t.swatchColor }}
                    />
                    <span className="truncate w-full text-center">
                      {t.label.slice(0, 4)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Cover Mode */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#8E4356]">
                  封面模式
                </span>
                <div className="inline-flex rounded-xl bg-[#FDF2F5] p-0.5 border border-[#F3DCE2]">
                  {(['illustration', 'emoji', 'photo'] as CouponCoverMode[]).map(
                    (mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setEditCoverMode(mode)}
                        className={`px-2.5 py-1 rounded-lg text-[0.625rem] font-semibold cursor-pointer ${
                          editCoverMode === mode
                            ? 'bg-[#FFFDF8] text-[#8E4356]'
                            : 'text-[#9A7A82]'
                        }`}
                      >
                        {mode === 'illustration'
                          ? '手绘插画'
                          : mode === 'emoji'
                          ? '表情印章'
                          : '相册照片'}
                      </button>
                    )
                  )}
                </div>
              </div>

              {editCoverMode === 'illustration' && (
                <div className="grid grid-cols-4 gap-1.5">
                  {ALL_COUPON_ILLUSTRATIONS.map((ill) => (
                    <button
                      key={ill.id}
                      type="button"
                      onClick={() => setEditIllustration(ill.id)}
                      className={`py-1.5 px-1 rounded-xl text-[0.625rem] border truncate cursor-pointer ${
                        editIllustration === ill.id
                          ? 'bg-[#FDF2F5] border-[#E5738A] text-[#8E4356] font-semibold'
                          : 'bg-[#FFFDFC] border-[#F3DCE2] text-[#6B4C53]'
                      }`}
                    >
                      {ill.label}
                    </button>
                  ))}
                </div>
              )}

              {editCoverMode === 'emoji' && (
                <input
                  type="text"
                  value={editEmoji}
                  onChange={(e) => setEditEmoji(e.target.value.slice(0, 6))}
                  placeholder="输入封面表情 Emoji（如 💆‍♀️ 🧋 🎬）"
                  className="creamy-input w-full px-3.5 py-2 text-xs"
                />
              )}

              {editCoverMode === 'photo' && (
                <div>
                  <input
                    ref={detailFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => detailFileInputRef.current?.click()}
                    className="w-full py-2.5 rounded-xl border border-dashed border-[#E5A3B4] bg-[#FFF8FA] text-xs font-medium text-[#8E4356] cursor-pointer"
                  >
                    {editCoverUrl ? '更换已上传封面照片' : '上传相册照片封面'}
                  </button>
                </div>
              )}
            </div>

            {/* Price & Rules */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[0.6875rem] text-[#7A6867] mb-1">
                  兑换方糖价（0为免费）
                </label>
                <input
                  type="number"
                  min={0}
                  max={999}
                  value={editCost}
                  onChange={(e) =>
                    setEditCost(
                      Math.min(
                        999,
                        Math.max(0, parseInt(e.target.value || '0', 10))
                      )
                    )
                  }
                  className="creamy-input w-full px-3 py-1.5 text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[0.6875rem] text-[#7A6867] mb-1">
                  右上角印章字样
                </label>
                <input
                  type="text"
                  value={editStamp}
                  onChange={(e) => setEditStamp(e.target.value.slice(0, 8))}
                  className="creamy-input w-full px-3 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[0.6875rem] text-[#7A6867] mb-1">
                  专属兑现对象
                </label>
                <input
                  type="text"
                  value={editAssignee}
                  onChange={(e) => setEditAssignee(e.target.value)}
                  className="creamy-input w-full px-3 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[0.6875rem] text-[#7A6867] mb-1">
                  有效期限
                </label>
                <input
                  type="text"
                  value={editValidity}
                  onChange={(e) => setEditValidity(e.target.value)}
                  className="creamy-input w-full px-3 py-1.5 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[0.6875rem] text-[#7A6867] mb-1">
                  可用次数上限（空为不限）
                </label>
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={editMaxUses ?? ''}
                  onChange={(e) =>
                    setEditMaxUses(
                      e.target.value
                        ? Math.max(1, parseInt(e.target.value, 10))
                        : null
                    )
                  }
                  placeholder="不限次数"
                  className="creamy-input w-full px-3 py-1.5 text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[0.6875rem] text-[#7A6867] mb-1">
                  预计兑现时长（分钟）
                </label>
                <input
                  type="number"
                  min={1}
                  max={1440}
                  value={editPrepMinutes}
                  onChange={(e) =>
                    setEditPrepMinutes(
                      Math.max(1, parseInt(e.target.value || '15', 10))
                    )
                  }
                  className="creamy-input w-full px-3 py-1.5 text-xs tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-[0.6875rem] text-[#7A6867] mb-1">
                甜蜜契约小字条款
              </label>
              <input
                type="text"
                value={editPromiseClause}
                onChange={(e) => setEditPromiseClause(e.target.value)}
                className="creamy-input w-full px-3 py-2 text-xs"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                className="btn-love-primary flex-1 py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>保存礼券修改</span>
              </button>
              {onDeleteMenuItem && (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="px-3.5 py-2.5 rounded-full bg-[#FFF0F3] border border-[#F3DCE2] text-[#B84A62] text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>下架</span>
                </button>
              )}
            </div>

            {confirmDelete && onDeleteMenuItem && (
              <div className="p-3 rounded-2xl bg-[#FFF0F3] border border-[#F3C5D1] flex items-center justify-between gap-2">
                <span className="text-xs text-[#9E3E51] font-medium">
                  确认下架并删除「{item.name}」吗？
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="px-2.5 py-1 rounded-xl bg-[#FFFDF8] text-[#7A6867] text-xs cursor-pointer"
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteMenuItem(item.id);
                      onBack();
                    }}
                    className="px-3 py-1 rounded-xl bg-[#D95B76] text-white text-xs font-semibold cursor-pointer"
                  >
                    确认下架
                  </button>
                </div>
              </div>
            )}
          </motion.form>
        )}
      </AnimatePresence>

      <button
        type="button"
        data-morph-detail-chrome="true"
        onClick={onOpenKitchenOrders}
        className="w-full creamy-milestone-card p-4 flex items-center justify-between cursor-pointer"
      >
        <span className="typo-label-lg text-[#4A3E3D]">
          前往兑现账单与结算台
        </span>
        <span className="typo-label-md text-[#9E3E51]">去查看 →</span>
      </button>
    </div>
  );
};
