import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Heart, KeyRound, Lock, ShieldCheck, Sparkles, Smartphone } from 'lucide-react';
import { PartnerRole } from '../types/creamy';
import { PartnerAvatarSVG } from './CreamyIllustrations';
import { playStampPressSound } from '../utils/creamySoundAndPhoto';

interface CoupleUnlockGateProps {
  defaultRole?: PartnerRole;
  partnerAName?: string;
  partnerBName?: string;
  onUnlock: (
    passcode: string,
    role: PartnerRole
  ) => Promise<{ ok: boolean; error?: string }>;
}

export const CoupleUnlockGate: React.FC<CoupleUnlockGateProps> = ({
  defaultRole = 'B',
  partnerAName = '猪',
  partnerBName = '筱婷',
  onUnlock,
}) => {
  const [boundRole, setBoundRole] = useState<PartnerRole | null>(() => {
    if (typeof window !== 'undefined') {
      const saved =
        window.localStorage.getItem('creamy_bound_device_role') ||
        window.localStorage.getItem('creamy_my_role');
      if (saved === 'A' || saved === 'B') return saved;
    }
    return null;
  });

  const [role, setRole] = useState<PartnerRole>(() => boundRole || defaultRole);
  const [passcode, setPasscode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim()) {
      setError('请输入我们的专属恋爱暗号 ♡');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await onUnlock(passcode.trim(), role);
      if (res.ok) {
        if (typeof window !== 'undefined') {
          window.localStorage.setItem('creamy_bound_device_role', role);
          window.localStorage.setItem('creamy_my_role', role);
        }
        playStampPressSound();
      } else {
        setError(res.error || '专属暗号验证未通过，请重试');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const roleOptions = [
    {
      id: 'A' as PartnerRole,
      title: `我是 ${partnerAName}`,
      sub: '哥哥专属视角 · 永不串号',
    },
    {
      id: 'B' as PartnerRole,
      title: `我是 ${partnerBName}`,
      sub: '姐姐专属视角 · 永不串号',
    },
  ];

  return (
    <div className="mobile-stage-backdrop">
      <div className="mobile-app-frame creamy-canvas min-h-dvh px-6 py-10 flex flex-col justify-center">
        <motion.div
          initial={{ opacity: 0, y: 14, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-[32px] p-6 border border-[#F3DCE2] space-y-6"
          style={{
            background:
              'linear-gradient(165deg, #FFFDF9 0%, #FFF5F8 58%, #FFF8EE 100%)',
            boxShadow: '0 18px 40px -14px rgba(158, 62, 81, 0.18)',
          }}
        >
          {/* Header Badge */}
          <div className="text-center space-y-2 pt-1">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-[#FFF0F3] border border-[#F5DCE4] flex items-center justify-center shadow-2xs">
              <Heart className="w-5 h-5 text-[#FF6584] fill-[#FF6584]" />
            </div>
            <h1 className="typo-headline-md text-[#4A3E3D]">
              方糖小馆 · 私密空间
            </h1>
            <p className="typo-body-sm text-[#8C7B7A]">
              仅限我们两人持专属暗号开启与实时同频 ♡
            </p>
          </div>

          {/* Step 1: Device Bound Identity or Initial Setup */}
          {boundRole ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-semibold text-[#8E4356] flex items-center gap-1">
                  <Smartphone className="w-3.5 h-3.5 text-[#FF6584]" />
                  <span>1. 本机已绑定专属身份</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const currentLabel =
                      boundRole === 'A' ? partnerAName : partnerBName;
                    if (
                      window.confirm(
                        `确定要解除当前手机与【${currentLabel}】的绑定并重新选择身份吗？`
                      )
                    ) {
                      window.localStorage.removeItem('creamy_bound_device_role');
                      window.localStorage.removeItem('creamy_my_role');
                      setBoundRole(null);
                    }
                  }}
                  className="text-[0.6875rem] text-[#9A7880] hover:text-[#9E3E51] underline underline-offset-2 cursor-pointer"
                >
                  重新绑定身份
                </button>
              </div>

              <div className="rounded-2xl p-3 bg-[#FFF0F4] border border-[#E5738A] shadow-2xs flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-11 h-11 rounded-full border-2 border-white overflow-hidden shrink-0 bg-[#FFF5F7]">
                    <PartnerAvatarSVG role={boundRole} size={44} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-[#4A3E3D] truncate">
                        我是 {boundRole === 'A' ? partnerAName : partnerBName}
                      </span>
                      <span className="px-1.5 py-0.2 rounded-full bg-[#E55B78] text-white text-[0.5625rem] font-semibold">
                        设备专属
                      </span>
                    </div>
                    <div className="text-[0.625rem] text-[#9A7880] mt-0.5">
                      {boundRole === 'A'
                        ? '哥哥专属视角 · 永不串号 ♡'
                        : '姐姐专属视角 · 永不串号 ♡'}
                    </div>
                  </div>
                </div>
                <div className="w-6 h-6 rounded-full bg-white/80 border border-[#F5DCE4] flex items-center justify-center shrink-0">
                  <Lock className="w-3 h-3 text-[#FF6584]" />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#8E4356] px-1 flex items-center gap-1">
                <Smartphone className="w-3.5 h-3.5 text-[#FF6584]" />
                <span>1. 为这台手机绑定专属身份（锁定后无法随意切换）</span>
              </p>
              <div className="grid grid-cols-2 gap-3">
                {roleOptions.map((opt) => {
                  const selected = role === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setRole(opt.id)}
                      className={`rounded-2xl p-3 border text-left flex items-center gap-2.5 cursor-pointer transition-all ${
                        selected
                          ? 'bg-[#FFF0F4] border-[#E5738A] shadow-2xs scale-[1.01]'
                          : 'bg-[#FFFDF9] border-[#F3DCE2] opacity-80 hover:opacity-100'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-full border-2 border-white overflow-hidden shrink-0 bg-[#FFF5F7]">
                        <PartnerAvatarSVG role={opt.id} size={40} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#4A3E3D] truncate">
                          {opt.title}
                        </div>
                        <div className="text-[0.625rem] text-[#9A7880] truncate">
                          {selected ? '选定并锁定本机 ✓' : opt.sub}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 2: Couple Secret Passcode */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="couple-passcode-input"
                className="text-xs font-semibold text-[#8E4356] px-1 flex items-center gap-1.5"
              >
                <KeyRound className="w-3.5 h-3.5 text-[#FF6584]" />
                <span>2. 输入双人专属恋爱暗号</span>
              </label>
              <input
                id="couple-passcode-input"
                type="password"
                autoComplete="current-password"
                value={passcode}
                onChange={(e) => {
                  setPasscode(e.target.value);
                  if (error) setError('');
                }}
                placeholder="输入你们约定的私密暗号..."
                className="w-full px-4 py-3 rounded-2xl bg-[#FFFDFC] border border-[#F3DCE2] text-sm text-[#4A3E3D] placeholder:text-[#B8A2A7] focus:outline-none focus:border-[#E5738A]"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="text-xs text-[#C9415E] bg-[#FFF0F3] border border-[#F5CED8] rounded-xl px-3.5 py-2"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 min-h-[46px] rounded-2xl text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 active:scale-[0.99] transition-transform"
              style={{
                background: 'linear-gradient(135deg, #FF8A9E 0%, #E55B78 100%)',
                boxShadow: '0 10px 22px -8px rgba(229, 91, 120, 0.42)',
              }}
            >
              {submitting ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  <span>正在开启专属手账...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>解锁双人手账空间</span>
                </>
              )}
            </button>
          </form>

          {/* Privacy Security Note */}
          <div className="pt-2 flex items-center justify-center gap-1.5 text-[0.6875rem] text-[#9A8987]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#7BC496]" />
            <span>设备唯一绑定保护已生效，两端独立不串号</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
