import React, { useEffect, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { ActiveFestivalState, FestivalThemeId } from '../utils/festivalTheme';
import {
  playCandyChimeSound,
  triggerHaptic,
} from '../utils/creamySoundAndPhoto';

interface FestivalOverlayProps {
  festival: ActiveFestivalState;
  burstTick: number;
  cardTick: number;
}

interface FireworkCluster {
  cxPct: number;
  cyPct: number;
  delayMs: number;
  radiusPx: number;
  colors: [string, string, string];
  coreColor: string;
}

const NEWYEAR_FIREWORKS: FireworkCluster[] = [
  {
    cxPct: 24,
    cyPct: 22,
    delayMs: 20,
    radiusPx: 74,
    colors: ['#FFE08A', '#FF85A6', '#FFF4D2'],
    coreColor: '#FFE8A6',
  },
  {
    cxPct: 76,
    cyPct: 18,
    delayMs: 220,
    radiusPx: 82,
    colors: ['#FFD478', '#A9B6FF', '#FF94B4'],
    coreColor: '#FFD685',
  },
  {
    cxPct: 50,
    cyPct: 30,
    delayMs: 440,
    radiusPx: 92,
    colors: ['#F8C55E', '#FF789A', '#FFF6D8'],
    coreColor: '#FFF0BE',
  },
  {
    cxPct: 28,
    cyPct: 42,
    delayMs: 740,
    radiusPx: 66,
    colors: ['#B8C2FF', '#FFD982', '#FF98B8'],
    coreColor: '#E8ECFF',
  },
  {
    cxPct: 72,
    cyPct: 38,
    delayMs: 920,
    radiusPx: 76,
    colors: ['#FFCA66', '#FF809E', '#FFEAB5'],
    coreColor: '#FFE4A3',
  },
];

const OUTER_RAY_ANGLES_DEG = [0, 24, 48, 72, 96, 120, 144, 168, 192, 216, 240, 264, 288, 312, 336];
const INNER_RAY_ANGLES_DEG = [12, 57, 102, 147, 192, 237, 282, 327];

interface FallingPiece {
  xPct: number;
  driftPx: number;
  delayMs: number;
  durMs: number;
  sizePx: number;
  glyph: string;
}

const FALLING_PIECES: FallingPiece[] = [
  { xPct: 6, driftPx: 20, delayMs: 0, durMs: 2450, sizePx: 14, glyph: '✦' },
  { xPct: 14, driftPx: -24, delayMs: 110, durMs: 2600, sizePx: 13, glyph: '✿' },
  { xPct: 22, driftPx: 18, delayMs: 50, durMs: 2500, sizePx: 15, glyph: '♥' },
  { xPct: 30, driftPx: -18, delayMs: 210, durMs: 2700, sizePx: 12, glyph: '✦' },
  { xPct: 38, driftPx: 26, delayMs: 90, durMs: 2550, sizePx: 14, glyph: '❀' },
  { xPct: 46, driftPx: -16, delayMs: 160, durMs: 2650, sizePx: 16, glyph: '♥' },
  { xPct: 54, driftPx: 22, delayMs: 40, durMs: 2480, sizePx: 13, glyph: '✦' },
  { xPct: 62, driftPx: -22, delayMs: 240, durMs: 2720, sizePx: 14, glyph: '✿' },
  { xPct: 70, driftPx: 16, delayMs: 130, durMs: 2580, sizePx: 13, glyph: '♥' },
  { xPct: 78, driftPx: -20, delayMs: 80, durMs: 2620, sizePx: 15, glyph: '✦' },
  { xPct: 86, driftPx: 18, delayMs: 190, durMs: 2540, sizePx: 13, glyph: '❀' },
  { xPct: 93, driftPx: -24, delayMs: 110, durMs: 2660, sizePx: 14, glyph: '✦' },
  { xPct: 18, driftPx: 16, delayMs: 360, durMs: 2560, sizePx: 12, glyph: '✦' },
  { xPct: 42, driftPx: -20, delayMs: 410, durMs: 2640, sizePx: 13, glyph: '✿' },
  { xPct: 66, driftPx: 20, delayMs: 330, durMs: 2600, sizePx: 14, glyph: '♥' },
  { xPct: 82, driftPx: -16, delayMs: 390, durMs: 2580, sizePx: 12, glyph: '✦' },
  { xPct: 34, driftPx: 24, delayMs: 520, durMs: 2520, sizePx: 13, glyph: '❀' },
  { xPct: 58, driftPx: -18, delayMs: 580, durMs: 2560, sizePx: 13, glyph: '✦' },
];

const THEME_PARTICLE_COLORS: Record<FestivalThemeId, [string, string, string]> = {
  anniversary: ['#E8BA62', '#C94468', '#F6D692'],
  newyear: ['#FFE088', '#FF85A6', '#A8B5FF'],
  birthday: ['#FF9656', '#FF7896', '#7FD0A8'],
  milestone: ['#FF88AB', '#F2BE68', '#FFB6CC'],
};

function formatCountdownSmart(remainMs: number): {
  daysPart: string;
  hmsPart: string;
} {
  const totalSec = Math.max(0, Math.floor(remainMs / 1000));
  const days = Math.floor(totalSec / 86400);
  const remAfterDays = totalSec % 86400;
  const h = String(Math.floor(remAfterDays / 3600)).padStart(2, '0');
  const m = String(Math.floor((remAfterDays % 3600) / 60)).padStart(2, '0');
  const s = String(remAfterDays % 60).padStart(2, '0');
  return {
    daysPart: days > 0 ? `${days} 天 ` : '',
    hmsPart: `${h} : ${m} : ${s}`,
  };
}

export const FestivalOverlay: React.FC<FestivalOverlayProps> = React.memo(
  ({ festival, burstTick, cardTick }) => {
    const [activeBurstId, setActiveBurstId] = useState(0);
    const [isCardVisible, setIsCardVisible] = useState(false);
    const [countdownDisplay, setCountdownDisplay] = useState<{
      daysPart: string;
      hmsPart: string;
    } | null>(null);

    // Auto-show opening keepsake card once per session on real festival days
    useEffect(() => {
      if (!festival.active || !festival.theme || festival.isPreview) return;
      const sessionKey = `creamy_festival_greeted_${festival.theme}_${festival.badgeLabel}`;
      try {
        if (window.sessionStorage.getItem(sessionKey)) return;
        window.sessionStorage.setItem(sessionKey, '1');
      } catch {
        // ignore storage errors
      }
      const timer = window.setTimeout(() => {
        setIsCardVisible(true);
        setActiveBurstId((n) => n + 1);
        playCandyChimeSound();
        triggerHaptic([10, 40, 14]);
      }, 480);
      return () => window.clearTimeout(timer);
    }, [festival.active, festival.theme, festival.isPreview, festival.badgeLabel]);

    // Respond to manual burst triggers (Hero button, Chat blessing keyword, Settings preview)
    useEffect(() => {
      if (burstTick <= 0 || !festival.active) return;
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) return;
      setActiveBurstId((n) => n + 1);
    }, [burstTick, festival.active]);

    // Respond to manual opening-card preview trigger
    useEffect(() => {
      if (cardTick <= 0 || !festival.active) return;
      setIsCardVisible(true);
      setActiveBurstId((n) => n + 1);
    }, [cardTick, festival.active]);

    // Auto-unmount burst particles after animation finishes so idle GPU usage is strictly 0%
    useEffect(() => {
      if (activeBurstId <= 0) return;
      const timer = window.setTimeout(() => {
        setActiveBurstId(0);
      }, 3350);
      return () => window.clearTimeout(timer);
    }, [activeBurstId]);

    // Live countdown ticker only while New Year card is open
    useEffect(() => {
      if (!isCardVisible || !festival.countdownTargetMs) {
        setCountdownDisplay(null);
        return;
      }
      let wasPositive = festival.countdownTargetMs - Date.now() > 0;
      let firedMidnight = false;
      const update = () => {
        const diff = festival.countdownTargetMs! - Date.now();
        if (diff <= 0) {
          setCountdownDisplay({ daysPart: '', hmsPart: '00 : 00 : 00' });
          if (wasPositive && !firedMidnight) {
            firedMidnight = true;
            wasPositive = false;
            setActiveBurstId((n) => n + 1);
            playCandyChimeSound();
            triggerHaptic([14, 50, 18]);
          }
        } else {
          wasPositive = true;
          setCountdownDisplay(formatCountdownSmart(diff));
        }
      };
      update();
      const iv = window.setInterval(update, 1000);
      return () => window.clearInterval(iv);
    }, [isCardVisible, festival.countdownTargetMs]);

    if (!festival.active || !festival.theme) return null;
    if (activeBurstId === 0 && !isCardVisible) return null;

    const theme = festival.theme;
    const palette = THEME_PARTICLE_COLORS[theme];
    const isNewYear = theme === 'newyear';
    const isAnniversary = theme === 'anniversary';
    const isBirthday = theme === 'birthday';
    const isDarkCard = isNewYear || isAnniversary;

    return (
      <>
        {/* 1. Transient Pure-Compositor Multi-Cluster Firework & Petal Burst (Auto-unmounts after 3.35s) */}
        {activeBurstId > 0 && (
          <div
            key={`fest-burst-${activeBurstId}`}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[56] flex justify-center overflow-hidden"
          >
            <div className="relative w-full max-w-[430px] h-full overflow-hidden">
              {isNewYear &&
                NEWYEAR_FIREWORKS.map((fw, fIdx) => (
                  <div
                    key={`fw-${fIdx}`}
                    style={{ left: `${fw.cxPct}%`, top: `${fw.cyPct}%` }}
                    className="absolute w-0 h-0"
                  >
                    {/* Glowing Burst Core Flash */}
                    <span
                      style={{
                        animationDelay: `${fw.delayMs}ms`,
                        background: `radial-gradient(circle, ${fw.coreColor} 0%, transparent 72%)`,
                      }}
                      className="creamy-festival-firework-core absolute -left-5 -top-5 w-10 h-10 rounded-full"
                    />
                    {/* Outer Chrysanthemum Rays */}
                    {OUTER_RAY_ANGLES_DEG.map((deg, rIdx) => {
                      const rad = (deg * Math.PI) / 180;
                      const tx = Math.cos(rad) * fw.radiusPx;
                      const ty = Math.sin(rad) * fw.radiusPx + 18;
                      const color = fw.colors[rIdx % fw.colors.length];
                      return (
                        <span
                          key={`ray-${rIdx}`}
                          style={
                            {
                              '--fw-tx': `${tx.toFixed(1)}px`,
                              '--fw-ty': `${ty.toFixed(1)}px`,
                              animationDelay: `${fw.delayMs}ms`,
                              backgroundColor: color,
                              boxShadow: `0 0 8px ${color}`,
                            } as React.CSSProperties
                          }
                          className="creamy-festival-firework-dot absolute -left-1 -top-1 w-2 h-2 rounded-full"
                        />
                      );
                    })}
                    {/* Inner Staggered Sparkle Ring */}
                    {INNER_RAY_ANGLES_DEG.map((deg, rIdx) => {
                      const rad = (deg * Math.PI) / 180;
                      const tx = Math.cos(rad) * (fw.radiusPx * 0.56);
                      const ty = Math.sin(rad) * (fw.radiusPx * 0.56) + 10;
                      const color = fw.colors[(rIdx + 1) % fw.colors.length];
                      return (
                        <span
                          key={`iray-${rIdx}`}
                          style={
                            {
                              '--fw-tx': `${tx.toFixed(1)}px`,
                              '--fw-ty': `${ty.toFixed(1)}px`,
                              animationDelay: `${fw.delayMs + 90}ms`,
                              backgroundColor: color,
                              boxShadow: `0 0 6px ${color}`,
                            } as React.CSSProperties
                          }
                          className="creamy-festival-firework-dot absolute -left-0.5 -top-0.5 w-1.5 h-1.5 rounded-full"
                        />
                      );
                    })}
                  </div>
                ))}

              {FALLING_PIECES.map((p, idx) => {
                const color = palette[idx % palette.length];
                const glyph = isNewYear
                  ? p.glyph === '✿' || p.glyph === '❀'
                    ? '✦'
                    : p.glyph
                  : isBirthday
                  ? ['✦', '●', '◆', '♥'][idx % 4]
                  : p.glyph;
                return (
                  <span
                    key={`fall-${idx}`}
                    style={
                      {
                        left: `${p.xPct}%`,
                        color,
                        fontSize: `${p.sizePx}px`,
                        '--fall-drift': `${p.driftPx}px`,
                        animationDelay: `${p.delayMs}ms`,
                        animationDuration: `${p.durMs}ms`,
                      } as React.CSSProperties
                    }
                    className="creamy-festival-petal absolute -top-6 select-none leading-none font-bold"
                  >
                    {glyph}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. Four Distinct Collector's-Edition Opening Keepsake Cards */}
        {isCardVisible && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={festival.badgeLabel}
            onClick={() => setIsCardVisible(false)}
            className="fixed inset-0 z-[55] flex items-center justify-center p-6 bg-[#0B0D1D]/55 creamy-fade-enter"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={
                isNewYear
                  ? {
                      background:
                        'linear-gradient(155deg, #161A3A 0%, #27224C 54%, #3D254C 100%)',
                      boxShadow:
                        '0 28px 64px -12px rgba(4, 6, 22, 0.72), inset 0 1px 1px rgba(255, 232, 185, 0.36)',
                    }
                  : isAnniversary
                  ? {
                      background:
                        'linear-gradient(155deg, #5F1D32 0%, #78263F 52%, #471526 100%)',
                      boxShadow:
                        '0 28px 64px -12px rgba(68, 16, 34, 0.58), inset 0 1px 1px rgba(248, 214, 150, 0.36)',
                    }
                  : isBirthday
                  ? {
                      background:
                        'linear-gradient(160deg, #FFFDF8 0%, #FFF1D8 55%, #FFE7EC 100%)',
                      boxShadow:
                        '0 24px 54px -12px rgba(176, 98, 56, 0.28), inset 0 1px 1px rgba(255, 255, 255, 0.95)',
                    }
                  : {
                      background:
                        'linear-gradient(160deg, #FFFDFB 0%, #FFF0F5 55%, #FFF7EA 100%)',
                      boxShadow:
                        '0 24px 54px -12px rgba(178, 86, 114, 0.24), inset 0 1px 1px rgba(255, 255, 255, 0.95)',
                    }
              }
              className={`creamy-pop-enter relative w-full max-w-[336px] rounded-[28px] p-6 text-center overflow-hidden border ${
                isNewYear
                  ? 'border-[#F0CA7E]/60'
                  : isAnniversary
                  ? 'border-[#EAC57C]/65'
                  : isBirthday
                  ? 'border-[#F2C686]'
                  : 'border-[#F1BFCF]'
              }`}
            >
              {/* Delicate Inner Keepsake Foil Frame */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-2.5 rounded-[20px] border ${
                  isDarkCard
                    ? 'border-[#F5D598]/28'
                    : 'border-[#E8C288]/42'
                }`}
              />

              {/* Theme-Specific Bespoke Top Ornament */}
              {isBirthday && (
                <svg
                  viewBox="0 0 336 22"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 w-full h-5"
                >
                  <path
                    d="M0 0 H336 V8 Q318 20 300 8 Q282 20 264 8 Q246 20 228 8 Q210 20 192 8 Q174 20 156 8 Q138 20 120 8 Q102 20 84 8 Q66 20 48 8 Q30 20 12 8 L0 12 Z"
                    fill="#FF98AD"
                    fillOpacity="0.28"
                  />
                </svg>
              )}

              <button
                type="button"
                aria-label="关闭纪念日信笺"
                onClick={() => setIsCardVisible(false)}
                className={`absolute top-4 right-4 z-10 w-7 h-7 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                  isDarkCard
                    ? 'text-[#F2DAB0]/80 hover:bg-white/10'
                    : 'text-[#A68A79] hover:bg-[#FFF0E5]'
                }`}
              >
                <X className="w-3.5 h-3.5" />
              </button>

              <div className="relative z-10 space-y-3.5 pt-2">
                {/* Collector's Emblem Crest */}
                <div className="flex justify-center">
                  {isNewYear ? (
                    <div className="w-12 h-12 rounded-2xl bg-[#F5C970]/16 border border-[#F3CA7E]/50 flex items-center justify-center text-2xl shadow-inner">
                      🎆
                    </div>
                  ) : isAnniversary ? (
                    <svg
                      width="48"
                      height="48"
                      viewBox="0 0 64 64"
                      fill="none"
                      aria-hidden="true"
                      className="drop-shadow-[0_6px_14px_rgba(24,4,12,0.45)]"
                    >
                      <path
                        d="M32 4C38 4 42 7 47 9C52 11 57 15 59 21C61 27 59 33 59 39C59 45 55 51 50 55C45 59 39 60 32 60C25 60 19 58 14 54C9 50 5 45 5 38C5 31 6 25 8 19C10 13 15 9 20 7C25 5 27 4 32 4Z"
                        fill="#C8933C"
                      />
                      <circle cx="32" cy="32" r="21" fill="#E6BC6E" />
                      <circle cx="32" cy="32" r="16" stroke="#7A4B14" strokeOpacity="0.45" strokeWidth="1.4" />
                      <path
                        d="M32 41C32 41 22 33.5 22 26.5C22 22.5 25 20 28.5 20C30.5 20 32 22 32 22C32 22 33.5 20 35.5 20C39 20 42 22.5 42 26.5C42 33.5 32 41 32 41Z"
                        fill="#6B1E34"
                      />
                    </svg>
                  ) : isBirthday ? (
                    <div className="w-12 h-12 rounded-2xl bg-[#FFE9C6] border border-[#F2BE72] flex items-center justify-center text-2xl shadow-xs">
                      🎂
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-2xl bg-[#FFE9F0] border border-[#F2B8CB] flex items-center justify-center text-2xl shadow-xs">
                      🌸
                    </div>
                  )}
                </div>

                {/* Top Crest Pill */}
                <div
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[0.6875rem] font-semibold tracking-wider border ${
                    isDarkCard
                      ? 'bg-[#FFF3D6]/12 border-[#F3CA7E]/48 text-[#FDE0A4]'
                      : 'bg-[#FFF8EC] border-[#EACB95] text-[#9A6328]'
                  }`}
                >
                  <Sparkles className="w-3 h-3 shrink-0" />
                  <span>{festival.badgeLabel}</span>
                </div>

                {/* Main Editorial Headline */}
                <h2
                  className={`typo-headline-sm leading-snug px-2 ${
                    isDarkCard ? 'text-[#FFF9EE]' : 'text-[#4A3835]'
                  }`}
                >
                  {festival.headline}
                </h2>

                {/* Live Midnight Countdown for New Year */}
                {countdownDisplay && (
                  <div className="py-2 px-4 rounded-2xl bg-black/28 border border-[#F3CA7E]/38 inline-block">
                    <span className="block text-[0.625rem] text-[#E9D3AD] tracking-wider">
                      距离新年零点还有
                    </span>
                    <span className="font-mono text-base font-bold text-[#FFE3A6] tracking-wider tabular-nums">
                      {countdownDisplay.daysPart}
                      {countdownDisplay.hmsPart}
                    </span>
                  </div>
                )}

                <p
                  className={`text-xs leading-relaxed ${
                    isDarkCard ? 'text-[#E8D5DB]' : 'text-[#8C756F]'
                  }`}
                >
                  {festival.subline}
                </p>

                <div className="pt-1.5 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playCandyChimeSound();
                      triggerHaptic([10, 36, 12]);
                      setActiveBurstId((n) => n + 1);
                      setIsCardVisible(false);
                    }}
                    style={
                      isNewYear
                        ? {
                            background:
                              'linear-gradient(135deg, #F5C86C 0%, #E59252 52%, #E56C90 100%)',
                          }
                        : isAnniversary
                        ? {
                            background:
                              'linear-gradient(135deg, #E8BD6C 0%, #D29446 100%)',
                          }
                        : isBirthday
                        ? {
                            background:
                              'linear-gradient(135deg, #FF9966 0%, #FF6B8A 100%)',
                          }
                        : {
                            background:
                              'linear-gradient(135deg, #FF88AB 0%, #E7A75A 100%)',
                          }
                    }
                    className={`w-full py-2.5 min-h-[42px] rounded-full text-xs font-bold tracking-wide shadow-md cursor-pointer active:scale-96 transition-transform ${
                      isAnniversary || isNewYear ? 'text-[#28151C]' : 'text-white'
                    }`}
                  >
                    {isNewYear
                      ? '点燃今夜星火 🎆'
                      : isAnniversary
                      ? '拆启红绒火漆纪念 🥂'
                      : isBirthday
                      ? '吹灭蜡烛许个愿 🕯️'
                      : '接住这阵樱花雨 🌸'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }
);
