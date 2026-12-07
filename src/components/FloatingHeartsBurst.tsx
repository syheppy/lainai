import React, { useCallback, useEffect, useState } from 'react';

export interface HeartParticle {
  id: number;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
  baseSize: number;
  peakScale: number;
  swayAmp: number;
  color: string;
  delayMs: number;
  createdAt: number;
}

const HEART_PALETTE = [
  '#FF5C7C', // Vivid Heart Coral
  '#FF6584', // Strawberry Milk
  '#FF8A9E', // Peach Blossom
  '#F45B7A', // Romantic Rose
  '#FF7592', // Warm Blush
  '#FF5C7C', // Vivid Heart Coral
  '#FF8A9E', // Peach Blossom
  '#FF6584', // Strawberry Milk
  '#FF94A8', // Soft Coral
  '#E84A6F', // Berry Heart
];

const PARTICLE_TRAJECTORIES = [
  { startX: -28, startY: -4, dx: -44, dy: -46, baseSize: 16, peakScale: 1.18, swayAmp: 5, delayMs: 0 },
  { startX: -16, startY: -10, dx: -26, dy: -64, baseSize: 18, peakScale: 1.28, swayAmp: -4, delayMs: 30 },
  { startX: -4, startY: -14, dx: -6, dy: -74, baseSize: 15, peakScale: 1.15, swayAmp: 4, delayMs: 60 },
  { startX: 8, startY: -12, dx: 14, dy: -68, baseSize: 19, peakScale: 1.3, swayAmp: -5, delayMs: 15 },
  { startX: 20, startY: -8, dx: 34, dy: -54, baseSize: 16, peakScale: 1.16, swayAmp: 4, delayMs: 45 },
  { startX: 30, startY: 2, dx: 46, dy: -36, baseSize: 14, peakScale: 1.08, swayAmp: -3, delayMs: 80 },
  { startX: -24, startY: 8, dx: -36, dy: -28, baseSize: 14, peakScale: 1.05, swayAmp: -3, delayMs: 95 },
  { startX: 18, startY: 10, dx: 28, dy: -30, baseSize: 15, peakScale: 1.12, swayAmp: 3, delayMs: 50 },
  { startX: -8, startY: -2, dx: -14, dy: -42, baseSize: 17, peakScale: 1.22, swayAmp: 4, delayMs: 110 },
  { startX: 6, startY: 0, dx: 10, dy: -48, baseSize: 16, peakScale: 1.18, swayAmp: -3, delayMs: 130 },
];

const ANIMATION_DURATION_MS = 2200;

export function useFloatingHearts() {
  const [particles, setParticles] = useState<HeartParticle[]>([]);

  const triggerHearts = useCallback(() => {
    const now = performance.now();
    const baseId = Date.now() + Math.floor(Math.random() * 10000);

    const created: HeartParticle[] = PARTICLE_TRAJECTORIES.map((t, idx) => ({
      id: baseId + idx,
      startX: t.startX,
      startY: t.startY,
      dx: Math.round(t.dx + (Math.random() * 6 - 3)),
      dy: Math.round(t.dy - Math.random() * 6),
      baseSize: t.baseSize,
      peakScale: t.peakScale,
      swayAmp: t.swayAmp,
      color: HEART_PALETTE[idx % HEART_PALETTE.length],
      delayMs: t.delayMs,
      createdAt: now,
    }));

    setParticles((prev) => [...prev, ...created]);

    window.setTimeout(() => {
      setParticles((prev) =>
        prev.filter((p) => !created.some((c) => c.id === p.id))
      );
    }, ANIMATION_DURATION_MS + 180);
  }, []);

  return { particles, triggerHearts };
}

export const FloatingHeartsOverlay: React.FC<{
  particles: HeartParticle[];
}> = ({ particles }) => {
  const [now, setNow] = useState<number>(() => performance.now());

  useEffect(() => {
    if (particles.length === 0) return;

    let rafId = 0;
    const tick = (timestamp: number) => {
      setNow(timestamp);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [particles.length]);

  if (particles.length === 0) return null;

  return (
    <span
      aria-hidden="true"
      data-testid="floating-hearts-overlay"
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        width: 0,
        height: 0,
        pointerEvents: 'none',
        overflow: 'visible',
      }}
    >
      {particles.map((p) => {
        const elapsed = Math.max(0, now - p.createdAt - p.delayMs);
        const t = Math.min(1, elapsed / ANIMATION_DURATION_MS);
        const easeOut = 1 - Math.pow(1 - t, 2.4);

        const x =
          p.startX +
          (p.dx - p.startX) * easeOut +
          Math.sin(t * Math.PI * 2.5) * p.swayAmp;
        const y = p.startY + (p.dy - p.startY) * easeOut;

        const scale =
          t < 0.18
            ? 0.7 + (t / 0.18) * (p.peakScale - 0.7)
            : p.peakScale * (1 - (t - 0.18) * 0.22);

        const size = Math.max(10, Math.round(p.baseSize * scale));

        const fillOpacity =
          t < 0.08
            ? 0.5 + (t / 0.08) * 0.5
            : t > 0.78
            ? Math.max(0, 1 - (t - 0.78) / 0.22)
            : 0.96;

        return (
          <span
            key={p.id}
            data-testid="floating-heart-particle"
            style={{
              position: 'absolute',
              left: `${Math.round(x - size / 2)}px`,
              top: `${Math.round(y - size / 2)}px`,
              width: `${size}px`,
              height: `${size}px`,
              pointerEvents: 'none',
              userSelect: 'none',
            }}
          >
            <svg
              width={size}
              height={size}
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
              style={{ display: 'block', overflow: 'visible' }}
            >
              <path
                d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                fill={p.color}
                fillOpacity={Number(fillOpacity.toFixed(2))}
              />
            </svg>
          </span>
        );
      })}
    </span>
  );
};
