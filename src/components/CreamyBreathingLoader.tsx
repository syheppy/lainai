import React from 'react';
import { Heart } from 'lucide-react';
import { NavTabId } from '../types/creamy';

interface CreamyBreathingLoaderProps {
  tab: NavTabId;
  compact?: boolean;
}

/**
 * Subtle, warm "Creamy Romance" breathing skeleton loader for page transitions
 * and data synchronization states.
 */
export const CreamyBreathingLoader: React.FC<CreamyBreathingLoaderProps> = ({
  tab,
  compact = false,
}) => {
  if (compact) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label="数据呼吸加载中"
        className="space-y-4 py-1"
      >
        <div className="creamy-card p-5 space-y-3.5 creamy-breathe-surface">
          <div className="h-44 w-full rounded-xl creamy-breathe-block" />
          <div className="flex items-center justify-between pt-1">
            <div className="h-4 w-36 rounded-full creamy-breathe-block" />
            <div className="h-6 w-14 rounded-full creamy-breathe-pill" />
          </div>
          <div className="h-3.5 w-4/5 rounded-full creamy-breathe-block" />
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="页面内容加载中"
      className="space-y-6"
    >
      {/* Subtle Top Breathing Pill Indicator */}
      <div className="flex items-center justify-center py-0.5">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFF5F7]/90 hairline-frame text-[#9E3E51] typo-label-sm creamy-breathe-badge">
          <Heart className="w-3 h-3 text-[#FF6584] fill-[#FF6584] creamy-heart-pulse" />
          <span>正在轻柔同步手账数据...</span>
        </div>
      </div>

      {tab === 'home' && (
        <>
          {/* Hero Card Skeleton */}
          <div className="rounded-3xl p-6 hairline-frame space-y-4 creamy-breathe-hero">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full creamy-breathe-pill" />
                <div className="h-4 w-32 rounded-full creamy-breathe-block" />
              </div>
              <div className="h-7 w-28 rounded-full creamy-breathe-block" />
            </div>
            <div className="flex items-end justify-between py-1">
              <div className="h-10 w-36 rounded-2xl creamy-breathe-block" />
              <div className="h-4 w-28 rounded-full creamy-breathe-block" />
            </div>
            <div className="h-2 w-full rounded-full creamy-breathe-block" />
            <div className="flex gap-2">
              <div className="h-8 w-20 rounded-full creamy-breathe-block" />
              <div className="h-8 w-20 rounded-full creamy-breathe-block" />
              <div className="h-8 w-20 rounded-full creamy-breathe-block" />
            </div>
          </div>

          {/* Polaroid Card Skeleton */}
          <div className="creamy-polaroid space-y-4 creamy-breathe-surface">
            <div className="aspect-[4/3] w-full rounded-xl creamy-breathe-block" />
            <div className="space-y-2 px-1">
              <div className="h-5 w-48 rounded-full creamy-breathe-block" />
              <div className="h-3.5 w-full rounded-full creamy-breathe-block" />
              <div className="h-3.5 w-2/3 rounded-full creamy-breathe-block" />
            </div>
          </div>
        </>
      )}

      {tab === 'chat' && (
        <>
          <div className="creamy-card p-4 space-y-3 creamy-breathe-hero flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full creamy-breathe-block shrink-0" />
              <div className="space-y-1.5">
                <div className="h-4 w-24 rounded-full creamy-breathe-block" />
                <div className="h-3 w-32 rounded-full creamy-breathe-block" />
              </div>
            </div>
            <div className="h-7 w-20 rounded-full creamy-breathe-pill" />
          </div>
          <div className="space-y-3.5 pt-2">
            <div className="flex items-end gap-2">
              <div className="w-8 h-8 rounded-full creamy-breathe-pill shrink-0" />
              <div className="h-10 w-44 rounded-2xl creamy-breathe-surface" />
            </div>
            <div className="flex items-end justify-end gap-2">
              <div className="h-12 w-52 rounded-2xl creamy-breathe-block" />
              <div className="w-8 h-8 rounded-full creamy-breathe-pill shrink-0" />
            </div>
            <div className="flex items-end gap-2">
              <div className="w-8 h-8 rounded-full creamy-breathe-pill shrink-0" />
              <div className="h-14 w-60 rounded-2xl creamy-breathe-surface" />
            </div>
          </div>
        </>
      )}

      {tab === 'order' && (
        <div className="grid grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="creamy-card p-3.5 space-y-3 creamy-breathe-surface"
            >
              <div className="aspect-[4/3] w-full rounded-xl creamy-breathe-block" />
              <div className="h-4 w-3/4 rounded-full creamy-breathe-block" />
              <div className="flex justify-between items-center pt-1">
                <div className="h-4 w-12 rounded-full creamy-breathe-pill" />
                <div className="w-8 h-8 rounded-full creamy-breathe-pill" />
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'pet' && (
        <div className="creamy-card-lg p-6 space-y-6 creamy-breathe-hero">
          <div className="flex justify-between">
            <div className="h-6 w-24 rounded-full creamy-breathe-block" />
            <div className="h-5 w-20 rounded-full creamy-breathe-block" />
          </div>
          <div className="h-11 w-56 mx-auto rounded-2xl creamy-breathe-block" />
          <div className="w-40 h-40 mx-auto rounded-full creamy-breathe-pill" />
          <div className="h-16 w-full rounded-2xl creamy-breathe-block" />
        </div>
      )}

      {tab === 'more' && (
        <div className="space-y-5">
          <div className="creamy-card p-6 space-y-4 creamy-breathe-surface">
            <div className="h-5 w-28 rounded-full creamy-breathe-block" />
            <div className="h-10 w-full rounded-2xl creamy-breathe-block" />
          </div>
          <div className="creamy-milestone-card p-6 space-y-4 creamy-breathe-hero">
            <div className="h-5 w-44 rounded-full creamy-breathe-block" />
            <div className="h-2.5 w-full rounded-full creamy-breathe-block" />
          </div>
        </div>
      )}
    </div>
  );
};
