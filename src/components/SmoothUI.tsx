import React, { useEffect, useRef, useState } from 'react';
import { prefersReducedMotionNow } from '../utils/motionTokens';

interface SmoothCollapseProps {
  open: boolean;
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  unmountOnExit?: boolean;
  durationMs?: number;
  testId?: string;
}

/**
 * 120Hz Zero-Layout-Thrash Collapse Primitive.
 * Animates ONLY GPU compositor properties (`opacity` + `transform: translate3d`)
 * instead of `grid-template-rows: 0fr <-> 1fr`, eliminating 120x/sec full CSS Grid
 * layout recalculation when opening/closing month sections containing 30+ Polaroids.
 */
export const SmoothCollapse: React.FC<SmoothCollapseProps> = ({
  open,
  children,
  className = '',
  innerClassName = '',
  unmountOnExit = false,
  durationMs = 170,
  testId,
}) => {
  const [shouldRender, setShouldRender] = useState<boolean>(
    open || !unmountOnExit
  );
  const [visualOpen, setVisualOpen] = useState<boolean>(open);
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const effectiveMs = Math.min(180, Math.max(120, durationMs));

  useEffect(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const reduced = prefersReducedMotionNow();

    if (open) {
      setShouldRender(true);
      if (reduced) {
        setVisualOpen(true);
      } else {
        rafRef.current = window.requestAnimationFrame(() => {
          setVisualOpen(true);
        });
      }
      return;
    }

    setVisualOpen(false);
    if (reduced) {
      if (unmountOnExit) setShouldRender(false);
    } else {
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        if (unmountOnExit) {
          setShouldRender(false);
        }
      }, effectiveMs);
    }
  }, [open, unmountOnExit, effectiveMs]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  if (!open && !visualOpen && (unmountOnExit ? !shouldRender : true)) {
    if (unmountOnExit) return null;
    return (
      <div
        data-testid={testId}
        aria-hidden="true"
        style={{ display: 'none' }}
        className={className}
      >
        <div className={innerClassName}>{children}</div>
      </div>
    );
  }

  return (
    <div
      data-testid={testId}
      aria-hidden={!open}
      style={{
        opacity: visualOpen ? 1 : 0,
        transform: visualOpen ? 'translate3d(0, 0, 0)' : 'translate3d(0, -6px, 0)',
        transition: `opacity ${effectiveMs}ms ease-out, transform ${effectiveMs}ms cubic-bezier(0.22, 1, 0.36, 1)`,
      }}
      className={`${!open ? 'pointer-events-none select-none' : ''} ${className}`}
    >
      <div className={innerClassName}>{children}</div>
    </div>
  );
};
