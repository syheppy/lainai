import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, Volume2, VolumeX } from 'lucide-react';
import { MAX_LIVE_PLAYBACK_SEC } from '../utils/livePhotoParser';
import { triggerHaptic } from '../utils/creamySoundAndPhoto';

/**
 * Concentric Live Photo emblem (creamy warm aesthetic)
 */
export const LivePhotoIcon: React.FC<{
  className?: string;
  active?: boolean;
}> = ({ className = 'w-3.5 h-3.5', active = false }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={`${className} ${active ? 'animate-spin' : ''}`}
    style={active ? { animationDuration: '2.8s' } : undefined}
  >
    <circle
      cx="12"
      cy="12"
      r="9.25"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeDasharray="2.6 2.8"
      strokeLinecap="round"
    />
    <circle
      cx="12"
      cy="12"
      r="5.6"
      stroke="currentColor"
      strokeWidth="1.7"
    />
    <circle cx="12" cy="12" r="2.2" fill="currentColor" />
  </svg>
);

/**
 * Compact non-interactive LIVE badge for HomeView cards and thumbnail strips
 */
export const LivePhotoBadge: React.FC<{
  compact?: boolean;
  className?: string;
}> = ({ compact = false, className = '' }) => (
  <span
    aria-label="实况照片"
    data-testid="live-photo-badge"
    className={`inline-flex items-center gap-0.5 rounded-full bg-[#FFFDF8]/95 border border-[#F4CED8] text-[#9E3E51] font-semibold tracking-wider shadow-2xs select-none ${
      compact
        ? 'px-1.5 py-0.5 text-[0.5625rem] leading-none'
        : 'px-2 py-0.5 text-[0.625rem] leading-none'
    } ${className}`}
  >
    <LivePhotoIcon
      className={compact ? 'w-2.5 h-2.5 text-[#FF6584]' : 'w-3 h-3 text-[#FF6584]'}
    />
    <span>LIVE</span>
  </span>
);

type PlayMode = 'idle' | 'auto_muted' | 'manual';

export interface PolaroidLiveMediaProps {
  /** Unique key per memory/slide to reset playback cleanly on slide switch */
  slideKey: string;
  photoSrc: string;
  /** Already-cached thumbnail URL rendered instantaneously underneath while HD image decodes */
  placeholderSrc?: string;
  /** Optional delay (ms) before initiating full-res HD download so card open flight stays locked 120fps */
  deferHdMs?: number;
  photoAlt: string;
  liveVideoSrc?: string;
  photoPosition: { x: number; y: number };
  cssFilter?: string;
  autoPlayMutedOnce?: boolean;
  allowLongPress?: boolean;
  isUploadingLive?: boolean;
  showInteractiveControls?: boolean;
  imgTestId?: string;
  onPhotoError?: () => void;
  /** Called whenever a long-press gesture activates live playback so parent ignores subsequent click/double-tap */
  onLongPressActivated?: () => void;
  filterOverlay?: React.ReactNode;
  frameOverlay?: React.ReactNode;
}

const LONG_PRESS_DELAY_MS = 280;
const LONG_PRESS_MOVE_TOLERANCE_PX = 10;

export const PolaroidLiveMedia: React.FC<PolaroidLiveMediaProps> = ({
  slideKey,
  photoSrc,
  placeholderSrc,
  deferHdMs = 0,
  photoAlt,
  liveVideoSrc,
  photoPosition,
  cssFilter = 'none',
  autoPlayMutedOnce = false,
  allowLongPress = true,
  isUploadingLive = false,
  showInteractiveControls = true,
  imgTestId,
  onPhotoError,
  onLongPressActivated,
  filterOverlay,
  frameOverlay,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playMode, setPlayMode] = useState<PlayMode>('idle');
  const [isVideoFrameReady, setIsVideoFrameReady] = useState(false);
  const [videoLoadFailed, setVideoLoadFailed] = useState(false);
  const [userSoundEnabled, setUserSoundEnabled] = useState(true); // User preference: sound ON by default for manual play
  const [isHoldActive, setIsHoldActive] = useState(false);

  const hasDistinctPlaceholder = Boolean(placeholderSrc && placeholderSrc !== photoSrc);
  const [hdUnlocked, setHdUnlocked] = useState<boolean>(
    () => !(hasDistinctPlaceholder && deferHdMs > 0)
  );
  useEffect(() => {
    if (!hasDistinctPlaceholder || deferHdMs <= 0) {
      setHdUnlocked(true);
      return;
    }
    const timer = window.setTimeout(() => setHdUnlocked(true), deferHdMs);
    return () => window.clearTimeout(timer);
  }, [hasDistinctPlaceholder, deferHdMs]);

  const longPressTimerRef = useRef<number | null>(null);
  const pressOriginRef = useRef<{ x: number; y: number } | null>(null);
  const holdPlayingRef = useRef(false);
  const autoPlayTimerRef = useRef<number | null>(null);
  const seekResetTimerRef = useRef<number | null>(null);
  const playModeRef = useRef<PlayMode>('idle');
  playModeRef.current = playMode;

  const hasLiveVideo = Boolean(liveVideoSrc && !videoLoadFailed);

  const clearLongPressTimer = useCallback(() => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  }, []);

  const clearSeekResetTimer = useCallback(() => {
    if (seekResetTimerRef.current !== null) {
      window.clearTimeout(seekResetTimerRef.current);
      seekResetTimerRef.current = null;
    }
  }, []);

  const stopPlayback = useCallback(
    (immediateReset = false) => {
      holdPlayingRef.current = false;
      setIsHoldActive(false);
      setPlayMode('idle');
      clearSeekResetTimer();

      const vid = videoRef.current;
      if (!vid) return;

      try {
        vid.pause();
      } catch {
        // ignore pause errors during teardown
      }

      if (immediateReset) {
        try {
          vid.currentTime = 0;
        } catch {
          // ignore
        }
        return;
      }

      // Keep the video frozen on its final frame during the 300ms opacity cross-fade
      // back to the static photo; only rewind to 0 once fully invisible (opacity: 0)
      // so the last frame never snaps back to frame 0 while still visible.
      seekResetTimerRef.current = window.setTimeout(() => {
        seekResetTimerRef.current = null;
        if (playModeRef.current !== 'idle') return;
        const v = videoRef.current;
        if (!v) return;
        try {
          if (v.currentTime > 0.01) {
            v.currentTime = 0;
          }
        } catch {
          // ignore
        }
      }, 360);
    },
    [clearSeekResetTimer]
  );

  const startPlayback = useCallback(
    async (mode: 'auto_muted' | 'manual', forceUnmuted?: boolean) => {
      const vid = videoRef.current;
      if (!vid || !liveVideoSrc || videoLoadFailed) return;

      clearSeekResetTimer();

      const shouldMute =
        mode === 'auto_muted'
          ? true
          : forceUnmuted !== undefined
            ? !forceUnmuted
            : !userSoundEnabled;

      if (!shouldMute) {
        window.dispatchEvent(
          new CustomEvent('creamy-audio-focus', {
            detail: { source: 'live-photo' },
          })
        );
      }

      try {
        vid.muted = shouldMute;

        // If the video is not yet rewound to frame 0 (e.g. replayed mid fade-out),
        // keep it hidden while seeking to 0 so the stale ending frame never flashes.
        if (vid.ended || vid.currentTime > 0.04) {
          setIsVideoFrameReady(false);
          await new Promise<void>((resolve) => {
            let done = false;
            const finish = () => {
              if (done) return;
              done = true;
              window.clearTimeout(guard);
              vid.removeEventListener('seeked', finish);
              resolve();
            };
            const guard = window.setTimeout(finish, 180);
            vid.addEventListener('seeked', finish, { once: true });
            try {
              vid.currentTime = 0;
            } catch {
              finish();
            }
          });
        }

        setPlayMode(mode);
        const playPromise = vid.play();
        if (playPromise) {
          await playPromise;
        }
        if (vid.readyState >= 2) {
          setIsVideoFrameReady(true);
        }
      } catch {
        if (mode === 'manual' && !shouldMute) {
          // Fallback to muted playback if browser audio autoplay policy interfered
          try {
            vid.muted = true;
            await vid.play();
            setIsVideoFrameReady(true);
            return;
          } catch {
            // fall through to stop
          }
        }
        stopPlayback();
      }
    },
    [clearSeekResetTimer, liveVideoSrc, stopPlayback, userSoundEnabled, videoLoadFailed]
  );

  // Reset state cleanly when slide or video source changes
  useEffect(() => {
    clearLongPressTimer();
    clearSeekResetTimer();
    if (autoPlayTimerRef.current !== null) {
      window.clearTimeout(autoPlayTimerRef.current);
      autoPlayTimerRef.current = null;
    }
    setVideoLoadFailed(false);
    setIsVideoFrameReady(false);
    stopPlayback(true);
  }, [slideKey, liveVideoSrc, clearLongPressTimer, clearSeekResetTimer, stopPlayback]);

  // Set webkit-playsinline for older iOS WebViews
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.setAttribute('playsinline', '');
    vid.setAttribute('webkit-playsinline', 'true');
  }, [liveVideoSrc]);

  // Option A: Auto-play muted once on entering detail view / switching to a Live Photo slide
  useEffect(() => {
    if (!autoPlayMutedOnce || !liveVideoSrc || videoLoadFailed) return;
    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    autoPlayTimerRef.current = window.setTimeout(() => {
      autoPlayTimerRef.current = null;
      if (playModeRef.current === 'idle') {
        void startPlayback('auto_muted');
      }
    }, 380);

    return () => {
      if (autoPlayTimerRef.current !== null) {
        window.clearTimeout(autoPlayTimerRef.current);
        autoPlayTimerRef.current = null;
      }
    };
  }, [slideKey, autoPlayMutedOnce, liveVideoSrc, videoLoadFailed, startPlayback]);

  // Pause automatically when app goes to background or voice sticker claims audio focus
  useEffect(() => {
    const onVisChange = () => {
      if (document.hidden && playModeRef.current !== 'idle') {
        stopPlayback();
      }
    };
    const onAudioFocus = (evt: Event) => {
      const detail = (evt as CustomEvent<{ source?: string }>).detail;
      if (detail?.source && detail.source !== 'live-photo') {
        const vid = videoRef.current;
        if (vid && !vid.paused && !vid.muted) {
          stopPlayback();
        }
      }
    };
    document.addEventListener('visibilitychange', onVisChange);
    window.addEventListener('creamy-audio-focus', onAudioFocus);
    return () => {
      document.removeEventListener('visibilitychange', onVisChange);
      window.removeEventListener('creamy-audio-focus', onAudioFocus);
    };
  }, [stopPlayback]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      clearLongPressTimer();
      clearSeekResetTimer();
      if (autoPlayTimerRef.current !== null) {
        window.clearTimeout(autoPlayTimerRef.current);
      }
    };
  }, [clearLongPressTimer, clearSeekResetTimer]);

  const handleToggleLiveButton = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!hasLiveVideo) return;
    triggerHaptic(10);
    if (playMode === 'manual') {
      stopPlayback();
    } else {
      void startPlayback('manual');
    }
  };

  const handleToggleSoundButton = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!hasLiveVideo) return;
    triggerHaptic(6);

    const vid = videoRef.current;
    // If currently in initial muted auto-play, tapping sound immediately unmutes seamlessly
    if (playMode === 'auto_muted') {
      setUserSoundEnabled(true);
      setPlayMode('manual');
      window.dispatchEvent(
        new CustomEvent('creamy-audio-focus', {
          detail: { source: 'live-photo' },
        })
      );
      if (vid) {
        vid.muted = false;
      }
      return;
    }

    const nextEnabled = !userSoundEnabled;
    setUserSoundEnabled(nextEnabled);
    if (vid && playMode === 'manual') {
      if (nextEnabled) {
        window.dispatchEvent(
          new CustomEvent('creamy-audio-focus', {
            detail: { source: 'live-photo' },
          })
        );
      }
      vid.muted = !nextEnabled;
    }
  };

  // Long-press handlers (isolated from horizontal swipes via 10px movement cancellation)
  const beginLongPressWatch = (clientX: number, clientY: number, target: EventTarget | null) => {
    if (!allowLongPress || !hasLiveVideo) return;
    const el = target as HTMLElement | null;
    if (el?.closest('button, a, input, textarea')) return;

    clearLongPressTimer();
    pressOriginRef.current = { x: clientX, y: clientY };
    holdPlayingRef.current = false;

    longPressTimerRef.current = window.setTimeout(() => {
      longPressTimerRef.current = null;
      holdPlayingRef.current = true;
      setIsHoldActive(true);
      onLongPressActivated?.();
      triggerHaptic(10);
      void startPlayback('manual');
    }, LONG_PRESS_DELAY_MS);
  };

  const trackLongPressMove = (clientX: number, clientY: number) => {
    const origin = pressOriginRef.current;
    if (!origin || longPressTimerRef.current === null) return;
    const dist = Math.hypot(clientX - origin.x, clientY - origin.y);
    if (dist > LONG_PRESS_MOVE_TOLERANCE_PX) {
      clearLongPressTimer();
      pressOriginRef.current = null;
    }
  };

  const endLongPressWatch = () => {
    clearLongPressTimer();
    pressOriginRef.current = null;
    if (holdPlayingRef.current) {
      holdPlayingRef.current = false;
      onLongPressActivated?.();
      stopPlayback();
    }
  };

  const isPlaying = playMode !== 'idle';
  const showVideoLayer = hasLiveVideo && isPlaying && isVideoFrameReady;
  const isEffectiveMuted = playMode === 'auto_muted' ? true : !userSoundEnabled;

  const mediaStyle: React.CSSProperties = {
    objectPosition: `${photoPosition.x}% ${photoPosition.y}%`,
    transform: 'translateZ(0)',
    backfaceVisibility: 'hidden',
    ...(cssFilter !== 'none' ? { filter: cssFilter } : {}),
  };

  return (
    <div
      className="relative w-full h-full select-none"
      onContextMenu={hasLiveVideo && allowLongPress ? (e) => e.preventDefault() : undefined}
      onTouchStart={(e) => {
        if (e.touches.length !== 1) {
          clearLongPressTimer();
          return;
        }
        beginLongPressWatch(e.touches[0].clientX, e.touches[0].clientY, e.target);
      }}
      onTouchMove={(e) => {
        if (e.touches.length !== 1) return;
        trackLongPressMove(e.touches[0].clientX, e.touches[0].clientY);
      }}
      onTouchEnd={() => endLongPressWatch()}
      onTouchCancel={() => endLongPressWatch()}
      onMouseDown={(e) => {
        if (e.button !== 0) return;
        beginLongPressWatch(e.clientX, e.clientY, e.target);
      }}
      onMouseMove={(e) => trackLongPressMove(e.clientX, e.clientY)}
      onMouseUp={() => endLongPressWatch()}
      onMouseLeave={() => endLongPressWatch()}
    >
      {/* Isolated Media + Filter Layer (ensures identical crop & film filter on photo and live video) */}
      <div className="relative w-full h-full isolate overflow-hidden">
        {hasDistinctPlaceholder && placeholderSrc && (
          <img
            src={placeholderSrc}
            alt={hdUnlocked ? '' : photoAlt}
            aria-hidden={hdUnlocked || undefined}
            data-testid={!hdUnlocked ? imgTestId : undefined}
            referrerPolicy="no-referrer"
            draggable={false}
            style={mediaStyle}
            className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
          />
        )}
        {(hdUnlocked || !hasDistinctPlaceholder) && (
          <img
            src={photoSrc}
            alt={photoAlt}
            decoding="async"
            referrerPolicy="no-referrer"
            draggable={false}
            onError={onPhotoError}
            data-testid={imgTestId}
            style={mediaStyle}
            className="relative w-full h-full object-cover select-none"
          />
        )}

        {hasLiveVideo && liveVideoSrc && (
          <video
            ref={videoRef}
            key={liveVideoSrc}
            src={liveVideoSrc}
            muted={isEffectiveMuted}
            playsInline
            preload={autoPlayMutedOnce ? 'auto' : 'metadata'}
            disablePictureInPicture
            controlsList="nodownload noplaybackrate"
            data-testid="live-photo-video"
            onLoadedData={() => setIsVideoFrameReady(true)}
            onPlaying={() => setIsVideoFrameReady(true)}
            onTimeUpdate={(e) => {
              const vid = e.currentTarget;
              if (
                playModeRef.current !== 'idle' &&
                vid.currentTime >= MAX_LIVE_PLAYBACK_SEC
              ) {
                stopPlayback();
              }
            }}
            onEnded={() => stopPlayback()}
            onError={() => {
              setVideoLoadFailed(true);
              stopPlayback();
            }}
            style={mediaStyle}
            className={`pointer-events-none absolute inset-0 w-full h-full object-cover select-none will-change-opacity transition-opacity duration-300 ease-out ${
              showVideoLayer ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {filterOverlay}
      </div>

      {/* Decorative Polaroid Frame Overlay (z-10, pointer-events-none) */}
      {frameOverlay}

      {/* Top-Left LIVE Controls (z-25, sits cleanly above PolaroidFrameOverlay) */}
      {showInteractiveControls && (isUploadingLive || hasLiveVideo) && (
        <div
          className="pointer-events-auto absolute top-2.5 left-2.5 z-25 flex items-center gap-1.5"
          onPointerDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          {isUploadingLive ? (
            <span className="px-2.5 py-1 rounded-full bg-[#FFFDF8]/96 border border-[#F4CED8] text-[#9E3E51] text-[0.625rem] font-semibold inline-flex items-center gap-1 shadow-xs">
              <Loader2 className="w-3 h-3 animate-spin text-[#FF6584]" />
              <span>实况上传中…</span>
            </span>
          ) : (
            <>
              <button
                type="button"
                data-testid="live-photo-toggle-btn"
                onClick={handleToggleLiveButton}
                aria-label={isPlaying ? '停止播放实况照片' : '播放实况照片'}
                aria-pressed={isPlaying}
                className={`px-2.5 py-1 rounded-full border text-[0.625rem] font-semibold tracking-wider inline-flex items-center gap-1 shadow-xs cursor-pointer active:scale-95 transition-transform ${
                  isPlaying
                    ? 'bg-[#FF6584]/95 border-[#FFA4B8] text-white'
                    : 'bg-[#FFFDF8]/95 border-[#F4CED8] text-[#9E3E51] hover:bg-[#FFF5F7]'
                }`}
              >
                <LivePhotoIcon
                  active={isPlaying}
                  className={`w-3 h-3 ${isPlaying ? 'text-white' : 'text-[#FF6584]'}`}
                />
                <span>
                  {isHoldActive
                    ? '实况中'
                    : playMode === 'manual'
                      ? '播放中'
                      : 'LIVE'}
                </span>
              </button>

              <button
                type="button"
                data-testid="live-photo-sound-btn"
                onClick={handleToggleSoundButton}
                aria-label={isEffectiveMuted ? '开启实况原声' : '静音实况原声'}
                className={`w-6.5 h-6.5 rounded-full border flex items-center justify-center shadow-xs cursor-pointer active:scale-92 transition-transform ${
                  isEffectiveMuted
                    ? 'bg-[#3D3030]/68 border-white/25 text-white/95'
                    : 'bg-[#FFFDF8]/95 border-[#F4CED8] text-[#9E3E51]'
                }`}
              >
                {isEffectiveMuted ? (
                  <VolumeX className="w-3 h-3" />
                ) : (
                  <Volume2 className="w-3 h-3 text-[#FF6584]" />
                )}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};
