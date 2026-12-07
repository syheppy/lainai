import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Copy, Download, Loader2, Sparkles, X } from 'lucide-react';
import { AppVersionInfo, DEFAULT_RELEASE_NOTES } from '../utils/versionCheck';
import {
  downloadAndInstallApkNative,
  installExistingApkNative,
  isNativeApp,
  openSystemBrowser,
} from '../utils/nativeBridge';
import {
  playCandyChimeSound,
  playStampPressSound,
  triggerHaptic,
} from '../utils/creamySoundAndPhoto';

interface VersionUpdateModalProps {
  isOpen: boolean;
  info: AppVersionInfo | null;
  onClose: () => void;
  onShowToast?: (msg: string) => void;
}

export const VersionUpdateModal: React.FC<VersionUpdateModalProps> = ({
  isOpen,
  info,
  onClose,
  onShowToast,
}) => {
  const [downloading, setDownloading] = useState(false);
  const [downloadPercent, setDownloadPercent] = useState(0);
  const [downloadDone, setDownloadDone] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const lastInfoRef = useRef<AppVersionInfo | null>(info);
  if (info) {
    lastInfoRef.current = info;
  }
  const activeInfo = info || lastInfoRef.current;

  if (!activeInfo) return null;

  const hasUpdate = Boolean(activeInfo.hasUpdate);
  const isForceUpdate = Boolean(hasUpdate && activeInfo.force);
  const isWelcomeMode = Boolean(activeInfo.isWelcomeMode);

  const handleUpdateClick = async () => {
    playCandyChimeSound();
    triggerHaptic(14);

    if (downloadDone) {
      // 已经下载完毕，直接再次调起系统安装器
      const installed = await installExistingApkNative();
      if (!installed) {
        void openSystemBrowser(activeInfo.downloadUrl);
      }
      return;
    }

    if (!isNativeApp()) {
      void openSystemBrowser(activeInfo.downloadUrl);
      onShowToast?.('正在开启最新安装包下载 ♡');
      return;
    }

    setDownloading(true);
    setDownloadPercent(0);
    setDownloadError(null);
    onShowToast?.('开始在应用内下载更新包...');

    const res = await downloadAndInstallApkNative(
      activeInfo.downloadUrl,
      (percent, status) => {
        setDownloadPercent(percent);
        if (status === 'done') {
          setDownloadDone(true);
          setDownloading(false);
          onShowToast?.('下载完成，正在唤起安装程序 ✨');
        } else if (status === 'error') {
          setDownloading(false);
          setDownloadError('下载中断，请点击重试或使用备用链接');
        }
      }
    );

    if (!res.ok) {
      setDownloading(false);
      setDownloadError(res.error || '下载失败');
      onShowToast?.('内置下载遇阻，可点击备用链接直接下载');
    }
  };

  const handleCopyLink = async () => {
    triggerHaptic(8);
    try {
      await navigator.clipboard.writeText(activeInfo.downloadUrl);
      onShowToast?.('下载链接已复制到剪贴板 ♡');
    } catch {
      onShowToast?.('复制失败，请手动打开浏览器下载');
    }
  };

  const handleDismiss = () => {
    if (isForceUpdate) return;
    if (downloading) return;
    playStampPressSound();
    triggerHaptic(10);
    if (isWelcomeMode) {
      try {
        window.localStorage.setItem(
          `creamy_welcomed_v_${activeInfo.currentVersionName}`,
          '1'
        );
      } catch {
        // ignore
      }
    }
    onClose();
  };

  const displayNotes =
    activeInfo.notes?.trim() ||
    (isWelcomeMode
      ? DEFAULT_RELEASE_NOTES
      : '体验细节优化与性能提升，恋爱记录更顺畅安心 ♡');

  return (
    <AnimatePresence>
      {isOpen && info && (
        <motion.div
          key="version-update-modal-backdrop"
          role="dialog"
          aria-modal="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.17, ease: 'easeOut' }}
          className="fixed inset-0 z-50 bg-[#3D3030]/50 flex items-center justify-center p-5 select-none"
          onClick={(e) => {
            if (!isForceUpdate && !downloading && e.target === e.currentTarget) {
              handleDismiss();
            }
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.93, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[320px] rounded-[26px] bg-[#FFFDF9] border border-[#F6E3E6] p-5 shadow-[0_20px_48px_-10px_rgba(255,107,139,0.28)] space-y-4 relative"
          >
          {/* Close X Button (仅在非强制更新且非下载中时展示) */}
          {!isForceUpdate && !downloading && (
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="关闭"
              className="absolute top-4 right-4 w-7 h-7 rounded-full bg-[#FFF3F5] text-[#9E8186] hover:text-[#523F42] flex items-center justify-center cursor-pointer transition-colors active:scale-90"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Minimal Header */}
          <div className="flex flex-col items-center text-center space-y-2 pt-1">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center shadow-2xs ${
                hasUpdate || isWelcomeMode
                  ? 'bg-[#FFF0F3] text-[#FF6584]'
                  : 'bg-[#F0FDF4] text-[#16A34A]'
              }`}
            >
              {hasUpdate || isWelcomeMode ? (
                <Sparkles className="w-5 h-5 text-[#FF6584]" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-[#16A34A]" />
              )}
            </div>

            <div className="space-y-0.5">
              <h3 className="text-[0.9375rem] font-bold text-[#453335]">
                {isWelcomeMode
                  ? `方糖小馆已升级 v${activeInfo.currentVersionName}`
                  : hasUpdate
                  ? `发现新版本 v${activeInfo.versionName}`
                  : '当前已是最新版本'}
              </h3>
              <p className="text-[0.6875rem] text-[#9E8186]">
                {isWelcomeMode
                  ? '为你准备好了贴心的新功能 ♡'
                  : hasUpdate
                  ? isForceUpdate
                    ? '为了双人手账正常同步，请更新后继续使用'
                    : '为你准备了更甜更顺畅的新体验'
                  : `v${activeInfo.currentVersionName} · 尽享甜蜜记录`}
              </p>
            </div>
          </div>

          {/* Clean Notes Card */}
          <div className="bg-[#FAF4F4] rounded-2xl p-3.5 text-xs text-[#5C4549] leading-relaxed max-h-44 overflow-y-auto whitespace-pre-wrap select-text">
            {displayNotes}
          </div>

          {/* Minimal Action Area */}
          <div className="space-y-2 pt-0.5">
            {hasUpdate ? (
              <>
                {downloading ? (
                  <div className="space-y-2 py-1.5 px-0.5">
                    <div className="flex items-center justify-between text-xs text-[#8E4356]">
                      <span className="flex items-center gap-1.5 font-medium">
                        <Loader2 className="w-3.5 h-3.5 text-[#FF6584] animate-spin" />
                        <span>正在应用内下载新版本...</span>
                      </span>
                      <span className="tabular-nums font-bold text-[#FF6584]">
                        {downloadPercent}%
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-[#FAF0F2] overflow-hidden p-0.5 border border-[#F5DCE2]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#FF889D] to-[#FF6584] transition-all duration-150"
                        style={{ width: `${Math.max(4, downloadPercent)}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleUpdateClick}
                    className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#FF889D] to-[#FF6584] hover:opacity-95 active:scale-[0.98] text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-[0_6px_16px_-4px_rgba(255,107,139,0.35)] cursor-pointer transition-all"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>
                      {downloadDone
                        ? '安装包已就绪 · 点击直接安装'
                        : '立即更新安装'}
                    </span>
                  </button>
                )}

                {downloadError && (
                  <p className="text-[0.6875rem] text-[#BA1A1A] text-center pt-0.5">
                    {downloadError}
                  </p>
                )}

                <div className="text-center pt-0.5">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="text-[0.6875rem] text-[#A68890] hover:text-[#722A3F] cursor-pointer inline-flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" />
                    <span>无法直接安装？复制下载链接</span>
                  </button>
                </div>

                {!isForceUpdate && !downloading && (
                  <div className="flex items-center justify-center pt-0.5">
                    <button
                      type="button"
                      onClick={handleDismiss}
                      className="text-xs text-[#9E8186] hover:text-[#523F42] cursor-pointer py-0.5"
                    >
                      稍后再说
                    </button>
                  </div>
                )}
              </>
            ) : isWelcomeMode ? (
              <button
                type="button"
                onClick={handleDismiss}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#FF889D] to-[#FF6584] hover:opacity-95 active:scale-[0.98] text-white text-xs font-semibold flex items-center justify-center gap-1 shadow-[0_6px_16px_-4px_rgba(255,107,139,0.35)] cursor-pointer transition-all"
              >
                <span>好哒，开启手账 ♡</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleDismiss}
                className="w-full py-2.5 px-4 rounded-xl bg-[#FFF0F3] hover:bg-[#FFE4EA] text-[#B24A66] text-xs font-semibold flex items-center justify-center cursor-pointer transition-all active:scale-[0.98]"
              >
                <span>好哒</span>
              </button>
            )}
          </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
