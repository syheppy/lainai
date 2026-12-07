import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Candy, Heart, Lock, Sparkles, Trash2, Unlock, X } from 'lucide-react';
import {
  CandyFlavor,
  CoupleSpaceConfig,
  SweetCandyNote,
} from '../../types/creamy';
import { CANDY_NOTE_UNLOCK_COST } from '../../utils/creamyLogic';
import { SugarCubeIcon } from '../SugarCubeIcon';
import { ConfirmDeleteModal, useLongPressTrigger } from './ConfirmDeleteModal';
import { SecondaryHeaderBar } from './SecondaryHeaderBar';

const CANDY_FLAVORS: Array<{
  label: CandyFlavor;
  bg: string;
  dot: string;
  text: string;
  tape: string;
}> = [
  {
    label: '草莓粉',
    bg: '#FFF2F6',
    dot: '#FF8AA3',
    text: '#9E3E51',
    tape: 'rgba(255, 138, 163, 0.30)',
  },
  {
    label: '奶油杏',
    bg: '#FFF6F0',
    dot: '#F7B59E',
    text: '#945242',
    tape: 'rgba(247, 181, 158, 0.32)',
  },
  {
    label: '薄荷蜜',
    bg: '#F2FBF7',
    dot: '#88D4B8',
    text: '#366E59',
    tape: 'rgba(136, 212, 184, 0.30)',
  },
  {
    label: '海盐蓝',
    bg: '#F3F7FE',
    dot: '#96BBF2',
    text: '#3F5E8C',
    tape: 'rgba(150, 187, 242, 0.30)',
  },
];

const FROSTING_PARTICLES = [
  { dx: -38, dy: -34, rot: -22, scale: 1, delay: 0, isHeart: true },
  { dx: 36, dy: -38, rot: 18, scale: 0.9, delay: 0.04, isHeart: false },
  { dx: -22, dy: -52, rot: -12, scale: 0.85, delay: 0.06, isHeart: false },
  { dx: 24, dy: -50, rot: 25, scale: 1.05, delay: 0.02, isHeart: true },
  { dx: -48, dy: -14, rot: -30, scale: 0.75, delay: 0.08, isHeart: false },
  { dx: 46, dy: -16, rot: 28, scale: 0.8, delay: 0.05, isHeart: true },
  { dx: 0, dy: -58, rot: 8, scale: 0.95, delay: 0.03, isHeart: false },
];

export const SavingsJarSecondaryView: React.FC<{
  config: CoupleSpaceConfig;
  myRole?: 'A' | 'B';
  fallingCandyParticle?: {
    id: number;
    author: string;
    flavor: CandyFlavor;
    content: string;
  } | null;
  onBack: () => void;
  onAddCandyNote: (note: Omit<SweetCandyNote, 'id'>) => void;
  onUnlockCandyNote: (noteId: string) => SweetCandyNote | null;
  onShakeCandyJar: (excludeId?: string) => SweetCandyNote | null;
  onDeleteCandyNote?: (noteId: string) => void;
}> = ({
  config,
  myRole = 'B',
  fallingCandyParticle,
  onBack,
  onAddCandyNote,
  onUnlockCandyNote,
  onShakeCandyJar,
  onDeleteCandyNote,
}) => {
  const author: string =
    myRole === 'A' ? config.partnerAName : config.partnerBName;
  const [flavor, setFlavor] = useState<CandyFlavor>('草莓粉');
  const [noteInput, setNoteInput] = useState('');
  const [drawnCandyId, setDrawnCandyId] = useState<string | null>(null);
  const [justUnlockedId, setJustUnlockedId] = useState<string | null>(null);
  const [unlockAnimSeq, setUnlockAnimSeq] = useState<number>(0);
  const [jarShaking, setJarShaking] = useState<boolean>(false);
  const [jarCatching, setJarCatching] = useState<boolean>(false);
  const [corkOpen, setCorkOpen] = useState<boolean>(false);
  const [droppingNote, setDroppingNote] = useState<{
    id: number;
    flavor: CandyFlavor;
    author: string;
    content?: string;
  } | null>(null);
  const [frostingBurst, setFrostingBurst] = useState<{
    id: number;
    color: string;
  } | null>(null);
  const [noteFilter, setNoteFilter] = useState<'all' | 'locked' | 'unlocked'>(
    'all'
  );
  const [layoutMode, setLayoutMode] = useState<'matrix' | 'waterfall'>(
    'matrix'
  );
  const [isManaging, setIsManaging] = useState(false);
  const [pendingDeleteNote, setPendingDeleteNote] =
    useState<SweetCandyNote | null>(null);

  const { bindLongPress, wasLongPressed } = useLongPressTrigger<SweetCandyNote>(
    (note) => {
      if (onDeleteCandyNote) setPendingDeleteNote(note);
    }
  );

  const totalNotesCount = config.candyNotes.length;
  const unlockedNotesCount = config.candyNotes.filter((n) => n.unlocked).length;
  const lockedNotesCount = totalNotesCount - unlockedNotesCount;

  const drawnCandy =
    (drawnCandyId &&
      config.candyNotes.find((n) => n.id === drawnCandyId && n.unlocked)) ||
    null;

  const filteredNotes = config.candyNotes.filter((note) => {
    if (noteFilter === 'locked') return !note.unlocked;
    if (noteFilter === 'unlocked') return Boolean(note.unlocked);
    return true;
  });

  const triggerFrostingParticles = (flavorLabel?: CandyFlavor) => {
    const matched =
      CANDY_FLAVORS.find((f) => f.label === flavorLabel) || CANDY_FLAVORS[0];
    const burstId = Date.now();
    setFrostingBurst({ id: burstId, color: matched.dot });
    window.setTimeout(() => {
      setFrostingBurst((prev) => (prev?.id === burstId ? null : prev));
    }, 680);
  };

  // Synchronize with handleAddCandyNote's fallingCandyParticle state
  useEffect(() => {
    if (!fallingCandyParticle) return;
    setDroppingNote(fallingCandyParticle);
    setCorkOpen(true);
    const mergeTimer = window.setTimeout(() => {
      setJarCatching(true);
      triggerFrostingParticles(fallingCandyParticle.flavor);
    }, 780);
    const closeTimer = window.setTimeout(() => {
      setJarCatching(false);
      setCorkOpen(false);
      setDroppingNote((prev) =>
        prev?.id === fallingCandyParticle.id ? null : prev
      );
    }, 1280);
    return () => {
      window.clearTimeout(mergeTimer);
      window.clearTimeout(closeTimer);
    };
  }, [fallingCandyParticle]);

  const handleTouchJarIllustration = () => {
    setJarShaking(true);
    setCorkOpen(true);
    triggerFrostingParticles(flavor);
    window.setTimeout(() => {
      setJarShaking(false);
      setCorkOpen(false);
    }, 520);
  };

  const handleShakeJar = () => {
    setJarShaking(true);
    setCorkOpen(true);
    window.setTimeout(() => {
      setJarShaking(false);
      setCorkOpen(false);
    }, 540);
    const picked = onShakeCandyJar(drawnCandyId || undefined);
    if (picked) {
      setDrawnCandyId(picked.id);
      setJustUnlockedId(picked.id);
      setUnlockAnimSeq((s) => s + 1);
      triggerFrostingParticles(picked.flavor);
    }
  };

  const handleUnlockNoteClick = (noteId: string) => {
    const unlocked = onUnlockCandyNote(noteId);
    if (unlocked) {
      setJarShaking(true);
      setCorkOpen(true);
      window.setTimeout(() => {
        setJarShaking(false);
        setCorkOpen(false);
      }, 480);
      setDrawnCandyId(unlocked.id);
      setJustUnlockedId(unlocked.id);
      setUnlockAnimSeq((s) => s + 1);
      triggerFrostingParticles(unlocked.flavor);
    }
  };

  const handleSubmitNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    const submittedFlavor = flavor;
    const submittedAuthor = author;
    const trimmedContent = noteInput.trim();
    onAddCandyNote({
      author: submittedAuthor,
      content: trimmedContent,
      flavor: submittedFlavor,
      date: '刚刚',
      unlocked: false,
    });
    setNoteInput('');

    // Fallback local trigger if rendered standalone without fallingCandyParticle prop
    if (fallingCandyParticle === undefined) {
      const dropId = Date.now();
      setDroppingNote({
        id: dropId,
        flavor: submittedFlavor,
        author: submittedAuthor,
        content: trimmedContent,
      });
      setCorkOpen(true);
      window.setTimeout(() => {
        setJarCatching(true);
        triggerFrostingParticles(submittedFlavor);
      }, 780);
      window.setTimeout(() => {
        setJarCatching(false);
        setCorkOpen(false);
        setDroppingNote((prev) => (prev?.id === dropId ? null : prev));
      }, 1280);
    }
  };

  const activeFallingParticle = fallingCandyParticle || droppingNote;
  const fallingFlavorMeta =
    (activeFallingParticle &&
      CANDY_FLAVORS.find((f) => f.label === activeFallingParticle.flavor)) ||
    CANDY_FLAVORS[0];

  const drawnFlavorMeta =
    (drawnCandy &&
      CANDY_FLAVORS.find((f) => f.label === drawnCandy.flavor)) ||
    CANDY_FLAVORS[0];

  return (
    <div aria-label="恋爱糖果罐二级页面" className="space-y-8 pb-10">
      <SecondaryHeaderBar
        subtitle="双人情话小纸条罐"
        onBack={onBack}
      />

      {/* Zone 1: Sakura Cream Glass Jar Stage & Ceremonial Unwrap Sheet */}
      <section className="rounded-3xl bg-gradient-to-b from-[#FFF5F8] via-[#FFF9FB] to-[#FFFFFF] border border-[#F7DCE4] shadow-[0_14px_34px_-12px_rgba(255,138,165,0.16)] px-6 py-7 text-center space-y-5 relative">
        {/* Interactive Glass Jar Container + Top-to-Jar Falling Letter Particle + Frosting Burst */}
        <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
          {/* Top-of-Screen Swaying Letter-Paper Particle Falling into the Candy Jar */}
          <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center z-40">
            <AnimatePresence>
              {activeFallingParticle && (
                <motion.div
                  key={activeFallingParticle.id}
                  aria-hidden="true"
                  data-testid="falling-note-particle"
                  initial={{
                    opacity: 0,
                    y: -86,
                    x: 0,
                    rotate: -10,
                    scale: 0.88,
                  }}
                  animate={{
                    opacity: [0, 1, 1, 1, 0.9, 0],
                    y: [-86, -56, -26, 2, 22, 36],
                    x: [0, -24, 22, -16, 10, 0],
                    rotate: [-10, 14, -12, 9, -5, 0],
                    scale: [0.88, 1.05, 1.02, 0.92, 0.64, 0.22],
                  }}
                  exit={{ opacity: 0, scale: 0.2 }}
                  transition={{
                    duration: 1.2,
                    ease: 'easeInOut',
                  }}
                  className="flex flex-col items-center"
                >
                  {/* Floating Trailing Paper-Dust Sparkles */}
                  <motion.span
                    animate={{
                      opacity: [0, 0.95, 0],
                      y: [-4, -18],
                      x: [-12, -22],
                      scale: [0.5, 1.05, 0.4],
                    }}
                    transition={{ duration: 0.95, ease: 'easeOut' }}
                    className="absolute -top-2 -left-3 w-2 h-2 rounded-full"
                    style={{ backgroundColor: fallingFlavorMeta.dot }}
                  />
                  <motion.span
                    animate={{
                      opacity: [0, 0.9, 0],
                      y: [-3, -16],
                      x: [12, 22],
                      scale: [0.5, 0.95, 0.35],
                    }}
                    transition={{ duration: 0.95, delay: 0.08, ease: 'easeOut' }}
                    className="absolute -top-1 -right-3 w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: fallingFlavorMeta.dot }}
                  />

                  {/* Miniature Swaying Love-Letter Stationery Sheet */}
                  <div
                    className="px-3.5 py-2 rounded-2xl border-[1.5px] shadow-[0_12px_26px_-6px_rgba(158,62,81,0.28)] flex items-center gap-2"
                    style={{
                      backgroundColor: fallingFlavorMeta.bg,
                      borderColor: fallingFlavorMeta.dot,
                    }}
                  >
                    <svg
                      viewBox="0 0 28 24"
                      className="w-6 h-5 shrink-0"
                      fill="none"
                    >
                      {/* Letter Paper Sheet with Folded Flap */}
                      <rect
                        x="2"
                        y="3"
                        width="24"
                        height="18"
                        rx="3.5"
                        fill="#FFFFFF"
                        stroke={fallingFlavorMeta.dot}
                        strokeWidth="1.5"
                      />
                      <path
                        d="M3 5L14 13L25 5"
                        stroke={fallingFlavorMeta.dot}
                        strokeWidth="1.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {/* Mini Wax Heart Seal */}
                      <path
                        d="M14 15.2C14 15.2 11.4 13.3 11.4 11.8C11.4 10.9 12.1 10.2 13 10.2C13.5 10.2 14 10.6 14 10.6C14 10.6 14.5 10.2 15 10.2C15.9 10.2 16.6 10.9 16.6 11.8C16.6 13.3 14 15.2 14 15.2Z"
                        fill={fallingFlavorMeta.dot}
                      />
                    </svg>
                    <span
                      className="text-xs font-semibold whitespace-nowrap"
                      style={{ color: fallingFlavorMeta.text }}
                    >
                      {activeFallingParticle.author}的{activeFallingParticle.flavor}信纸
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Warm Radial Merge Ripple When Falling Letter Absorbs into Jar */}
          <AnimatePresence>
            {jarCatching && (
              <motion.span
                key="jar-merge-ripple"
                aria-hidden="true"
                data-testid="jar-merge-ripple"
                initial={{ scale: 0.72, opacity: 0.75 }}
                animate={{ scale: 1.48, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.52, ease: 'easeOut' }}
                className="pointer-events-none absolute w-20 h-20 rounded-3xl border-2 z-0"
                style={{ borderColor: fallingFlavorMeta.dot }}
              />
            )}
          </AnimatePresence>

          <AnimatePresence>
            {frostingBurst && (
              <motion.div
                key={frostingBurst.id}
                aria-hidden="true"
                data-testid="jar-frosting-burst"
                initial={{ opacity: 1 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="pointer-events-none absolute inset-0 flex items-center justify-center z-20"
              >
                {FROSTING_PARTICLES.map((p, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ x: 0, y: -4, scale: 0.3, opacity: 0, rotate: 0 }}
                    animate={{
                      x: p.dx,
                      y: p.dy,
                      scale: [0.4, p.scale, 0.5],
                      opacity: [0, 0.95, 0],
                      rotate: p.rot,
                    }}
                    transition={{
                      duration: 0.62,
                      delay: p.delay,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="absolute"
                  >
                    {p.isHeart ? (
                      <svg
                        viewBox="0 0 12 12"
                        className="w-3 h-3"
                        fill={frostingBurst.color}
                      >
                        <path d="M6 10.2C6 10.2 1.5 7.3 1.5 4.3C1.5 2.7 2.8 1.6 4.2 1.6C5.1 1.6 6 2.2 6 2.2C6 2.2 6.9 1.6 7.8 1.6C9.2 1.6 10.5 2.7 10.5 4.3C10.5 7.3 6 10.2 6 10.2Z" />
                      </svg>
                    ) : (
                      <span
                        className="block w-2 h-2 rounded-full"
                        style={{ backgroundColor: frostingBurst.color }}
                      />
                    )}
                  </motion.span>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            type="button"
            onClick={handleTouchJarIllustration}
            aria-label="轻触摇晃玻璃糖果罐"
            data-testid="interactive-candy-jar"
            animate={
              jarShaking
                ? {
                    rotate: [0, -10, 10, -8, 8, -3, 0],
                    scale: [1, 1.06, 1.06, 1.03, 1],
                  }
                : jarCatching
                  ? {
                      scaleX: [1, 1.11, 0.94, 1.03, 1],
                      scaleY: [1, 0.89, 1.07, 0.98, 1],
                      y: [0, 4, -2, 0],
                    }
                  : { rotate: 0, scale: 1, scaleX: 1, scaleY: 1, y: 0 }
            }
            transition={{ duration: 0.48 }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            className="w-20 h-20 rounded-3xl bg-[#FFFFFF] border border-[#F6DCE4] flex items-center justify-center shadow-[0_10px_24px_-10px_rgba(232,114,144,0.24)] cursor-pointer relative z-10"
          >
            <svg
              viewBox="0 0 80 80"
              className="w-15 h-15 overflow-visible"
              fill="none"
              aria-hidden="true"
            >
              {/* Animated Rose-Champagne Lid */}
              <motion.g
                animate={
                  corkOpen
                    ? { y: -6, rotate: -7, x: -1 }
                    : { y: 0, rotate: 0, x: 0 }
                }
                transition={{
                  type: 'spring',
                  stiffness: 300,
                  damping: 16,
                }}
                style={{ transformOrigin: '40px 14px' }}
              >
                <rect
                  x="26"
                  y="9"
                  width="28"
                  height="8.5"
                  rx="4"
                  fill="#F7D4DE"
                  stroke="#E5AABB"
                  strokeWidth="1.5"
                />
                <line
                  x1="31"
                  y1="12"
                  x2="37"
                  y2="12"
                  stroke="#FFF7FA"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
              </motion.g>

              {/* Translucent Sakura Glass Neck & Rim */}
              <rect
                x="23"
                y="17"
                width="34"
                height="5"
                rx="2.5"
                fill="#FFF6F9"
                stroke="#F0C2D0"
                strokeWidth="1.5"
              />
              {/* Translucent Sakura Glass Jar Body */}
              <rect
                x="16"
                y="22"
                width="48"
                height="48"
                rx="14"
                fill="#FFF8FA"
                fillOpacity="0.96"
                stroke="#F0C2D0"
                strokeWidth="1.8"
              />
              {/* Delicate Curved Glass Highlight Reflection */}
              <path
                d="M21 29C21 27 22.5 25.5 24.5 25.5"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M20.5 34V54"
                stroke="#FCE6EE"
                strokeWidth="1.6"
                strokeLinecap="round"
              />

              {/* Folded Sakura-Cream Paper Notes Inside (Tumble when Shaking or Catching) */}
              <motion.g
                animate={
                  jarShaking || jarCatching
                    ? {
                        y: [0, -5, 2, -2, 0],
                        rotate: [0, -6, 6, -3, 0],
                      }
                    : { y: 0, rotate: 0 }
                }
                transition={{ duration: 0.46 }}
                style={{ transformOrigin: '40px 48px' }}
              >
                <rect
                  x="22"
                  y="50"
                  width="15"
                  height="10"
                  rx="3"
                  transform="rotate(-12 22 50)"
                  fill="#FFD6E2"
                  stroke="#F5B2C6"
                  strokeWidth="0.9"
                />
                <rect
                  x="41"
                  y="51"
                  width="15"
                  height="10"
                  rx="3"
                  transform="rotate(9 41 51)"
                  fill="#FFE6DC"
                  stroke="#F5C6B5"
                  strokeWidth="0.9"
                />
                <rect
                  x="27"
                  y="38"
                  width="14"
                  height="9.5"
                  rx="3"
                  transform="rotate(8 27 38)"
                  fill="#DDF5EC"
                  stroke="#B4E3D0"
                  strokeWidth="0.9"
                />
                <rect
                  x="42"
                  y="37"
                  width="14"
                  height="9.5"
                  rx="3"
                  transform="rotate(-10 42 37)"
                  fill="#EDE2FA"
                  stroke="#D5BEF0"
                  strokeWidth="0.9"
                />
              </motion.g>

              {/* Tiny Floating Heart Seal Inside Jar */}
              <motion.path
                animate={
                  jarShaking || jarCatching
                    ? { scale: [1, 1.22, 0.94, 1], y: [0, -3, 0] }
                    : { scale: 1, y: 0 }
                }
                transition={{ duration: 0.42 }}
                d="M40 33C40 33 36.5 30.2 36.5 28.2C36.5 26.9 37.5 26 38.7 26C39.4 26 40 26.4 40 26.4C40 26.4 40.6 26 41.3 26C42.5 26 43.5 26.9 43.5 28.2C43.5 30.2 40 33 40 33Z"
                fill="#FF6B8B"
              />
            </svg>
          </motion.button>
        </div>

        {/* Clean Title & Unboxed Metadata Line */}
        <div className="space-y-1.5">
          <h2 className="typo-headline-md text-[#4A3E3D]">
            我们互相说过的话
          </h2>
          <p
            data-testid="secondary-candy-count"
            className="typo-body-sm text-[#9A7880] tabular-nums"
          >
            共封存 {totalNotesCount} 张 · 已拆阅 {unlockedNotesCount} 张 · 待拆{' '}
            {lockedNotesCount} 张
          </p>
        </div>

        {/* Ceremonial Unfolding Reading Sheet with Washi Tape + 3D Flip + Spring Rebound */}
        <AnimatePresence mode="wait">
          {drawnCandy && (
            <motion.div
              key={`${drawnCandy.id}-${unlockAnimSeq}`}
              data-testid="drawn-candy-card"
              initial={{ opacity: 0, rotateX: -78, scale: 0.88, y: 12 }}
              animate={{ opacity: 1, rotateX: 0, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: -6 }}
              transition={{
                type: 'spring',
                stiffness: 310,
                damping: 20,
                mass: 0.85,
              }}
              style={{
                transformPerspective: 1000,
                transformOrigin: 'top center',
              }}
              className="relative rounded-2xl bg-[#FFFFFF] border border-[#F5DCE4] px-6 pt-7 pb-6 text-left space-y-3.5 shadow-[0_12px_30px_-12px_rgba(255,101,132,0.18)]"
            >
              {/* Tactile Washi Tape Strip Pinned at Top Center */}
              <div
                aria-hidden="true"
                data-testid="reading-sheet-washi-tape"
                className="w-16 h-3.5 rounded-xs absolute -top-2 left-1/2 -translate-x-1/2 -rotate-2 border border-white/70 shadow-2xs"
                style={{ backgroundColor: drawnFlavorMeta.tape }}
              />

              <div className="flex items-center justify-between text-xs text-[#9E3E51]">
                <span className="font-medium inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#FF6584]" />
                  <span>正在展读 · {drawnCandy.author}说过的话</span>
                </span>
                <span className="inline-flex items-center gap-2 tabular-nums text-[#9A7880]">
                  <span>
                    {drawnCandy.flavor}纸条 · {drawnCandy.date}
                  </span>
                  {onDeleteCandyNote && (
                    <button
                      type="button"
                      aria-label="移出这张糖果纸条"
                      onClick={() => setPendingDeleteNote(drawnCandy)}
                      className="text-[#C8AEB5] hover:text-[#D9536F] p-0.5 rounded-full cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </span>
              </div>

              {/* Subtle Paper Fold Crease Divider */}
              <div
                aria-hidden="true"
                className="border-t border-dashed border-[#F5DCE4]"
              />

              <p className="typo-body-lg text-[#4A3E3D] leading-relaxed">
                “{drawnCandy.content}”
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Single Focal Primary CTA */}
        <div className="pt-1">
          <button
            type="button"
            onClick={handleShakeJar}
            data-testid="shake-jar-unlock-btn"
            className="btn-love-primary w-full py-3.5 min-h-[46px] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {lockedNotesCount > 0
                ? `摇晃糖果罐 · 拆一张情话小纸条（-${CANDY_NOTE_UNLOCK_COST} 方糖）`
                : '全部纸条已拆封 · 随机重温一句情话（免费）'}
            </span>
          </button>
        </div>
      </section>

      {/* Zone 2: Minimalist Sakura Cream Stationery Composer */}
      <form
        onSubmit={handleSubmitNote}
        className="rounded-3xl bg-[#FFFFFF] border border-[#F6DCE4] shadow-[0_8px_24px_-12px_rgba(232,114,144,0.14)] p-6 space-y-4 relative"
      >
        <div>
          <h3 className="typo-label-lg text-[#4A3E3D]">写一张新纸条</h3>
          <p className="text-xs text-[#9A7880] mt-0.5">
            记下此刻的心动话语，折进罐子封存
          </p>
        </div>

        <input
          type="text"
          aria-label="新糖果纸条内容"
          data-testid="candy-note-input"
          value={noteInput}
          onChange={(e) => setNoteInput(e.target.value)}
          placeholder="写下一句 TA 对你说过、或你对 TA 说过的话..."
          className="w-full px-4 py-3.5 rounded-2xl bg-[#FFF9FB] border border-[#F5DCE4] text-[#4A3E3D] placeholder:text-[#B89CA3] focus:outline-none focus:border-[#FF8AA3] transition-colors"
        />

        {/* Quiet Bottom Bar: Tactile Color Dots on Left + Compact Action on Right */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            {CANDY_FLAVORS.map((item) => {
              const active = flavor === item.label;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setFlavor(item.label)}
                  aria-label={`选择${item.label}纸条`}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs cursor-pointer transition-all ${
                    active
                      ? 'bg-[#FDF0F4] text-[#9E3E51] font-medium'
                      : 'text-[#9A7880] hover:text-[#4A3E3D]'
                  }`}
                >
                  <span
                    className={`w-3 h-3 rounded-full transition-transform ${
                      active ? 'scale-125 ring-2 ring-[#FF8AA3]/30' : ''
                    }`}
                    style={{ backgroundColor: item.dot }}
                  />
                  {active && <span>{item.label}</span>}
                </button>
              );
            })}
          </div>

          <button
            type="submit"
            data-testid="submit-candy-note-btn"
            className="px-4 py-2 min-h-[38px] rounded-full bg-[#9E3E51] hover:bg-[#8A3244] text-[#FFFFFF] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all shrink-0 whitespace-nowrap shadow-[0_6px_16px_-6px_rgba(158,62,81,0.35)] ml-auto"
          >
            <span>折好塞进罐子</span>
          </button>
        </div>
      </form>

      {/* Zone 3: Card Array / Waterfall Masonry with Sakura Frost vs Cream White Contrast */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2">
            <h3 className="typo-headline-sm text-[#4A3E3D]">纸条手账墙</h3>
            <button
              type="button"
              onClick={() =>
                setLayoutMode((prev) =>
                  prev === 'matrix' ? 'waterfall' : 'matrix'
                )
              }
              aria-label="切换纸条排版视图"
              className="px-2.5 py-1 rounded-full bg-[#FDF0F4] border border-[#F7DCE4] text-xs text-[#9E3E51] hover:bg-[#FCE6EE] cursor-pointer transition-colors"
            >
              {layoutMode === 'matrix' ? '阵列视图' : '瀑布流'}
            </button>
            {onDeleteCandyNote && totalNotesCount > 0 && (
              <button
                type="button"
                onClick={() => setIsManaging((prev) => !prev)}
                className={`px-2 py-1 text-xs rounded-full cursor-pointer transition-colors whitespace-nowrap ${
                  isManaging
                    ? 'text-[#D9536F] bg-[#FFF0F3] font-medium'
                    : 'text-[#B5A1A3] hover:text-[#8C7B7A]'
                }`}
              >
                {isManaging ? '完成' : '整理'}
              </button>
            )}
          </div>

          {/* Interactive Filter Tabs */}
          <div className="inline-flex items-center p-1 rounded-full bg-[#FDF0F4] border border-[#F7DCE4]/60 ml-auto">
            {(
              [
                { id: 'all', label: `全部 ${totalNotesCount}` },
                { id: 'unlocked', label: `已拆 ${unlockedNotesCount}` },
                { id: 'locked', label: `待拆 ${lockedNotesCount}` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setNoteFilter(tab.id)}
                className={`px-3 py-1 rounded-full text-xs font-medium tabular-nums cursor-pointer transition-colors ${
                  noteFilter === tab.id
                    ? 'bg-[#FFFFFF] text-[#9E3E51] shadow-2xs'
                    : 'text-[#9A7880] hover:text-[#4A3E3D]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Staggered Card Matrix or 2-Column Waterfall Masonry */}
        <div
          data-testid="candy-notes-grid"
          className={
            layoutMode === 'waterfall'
              ? 'columns-2 gap-4 space-y-4'
              : 'grid grid-cols-2 gap-4 items-start'
          }
        >
          <AnimatePresence mode="popLayout">
            {filteredNotes.map((note) => {
              const flavorMeta =
                CANDY_FLAVORS.find((f) => f.label === note.flavor) ||
                CANDY_FLAVORS[0];
              const isUnlocked = Boolean(note.unlocked);
              const isJustUnlocked = justUnlockedId === note.id;

              if (!isUnlocked) {
                /* ============================================================
                 * SEALED / LOCKED LOVE-NOTE CARD (未拆封卡片)
                 * Warm "Sakura Milk-White" (#FFFBF9) background + subtle shadow
                 * with high-clarity interactive focus
                 * ============================================================ */
                return (
                  <motion.div
                    layout
                    key={`locked-${note.id}`}
                    data-testid={`locked-candy-note-${note.id}`}
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{
                      opacity: 0,
                      rotateX: 70,
                      scale: 0.9,
                      transition: { duration: 0.18 },
                    }}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.96 }}
                    {...(onDeleteCandyNote ? bindLongPress(note) : {})}
                    onClick={() => {
                      if (wasLongPressed()) return;
                      if (isManaging && onDeleteCandyNote) {
                        setPendingDeleteNote(note);
                        return;
                      }
                      handleUnlockNoteClick(note.id);
                    }}
                    style={{ transformPerspective: 900 }}
                    className={`${
                      layoutMode === 'waterfall'
                        ? 'break-inside-avoid mb-4'
                        : 'col-span-1'
                    } group relative overflow-hidden rounded-3xl bg-[#FFFBF9] border-[1.5px] border-[#F0D6DE] p-5 flex flex-col justify-between min-h-[188px] cursor-pointer select-none transition-colors hover:border-[#E5BAC8] shadow-[0_4px_14px_-4px_rgba(190,105,128,0.10)]`}
                  >
                    {isManaging && onDeleteCandyNote && (
                      <button
                        type="button"
                        aria-label={`移出${note.author}的折纸`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setPendingDeleteNote(note);
                        }}
                        className="absolute top-2.5 right-2.5 z-20 w-6 h-6 rounded-full bg-[#FFF0F3] border border-[#F5C2CE] text-[#D9536F] flex items-center justify-center cursor-pointer active:scale-95"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {/* Subtle Diagonal Envelope Flap Crease Lines */}
                    <svg
                      viewBox="0 0 160 60"
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 left-0 w-full h-14 opacity-40"
                      fill="none"
                      preserveAspectRatio="none"
                    >
                      <path
                        d="M0 0L80 42L160 0"
                        stroke="#E8C2CE"
                        strokeWidth="1.2"
                        strokeDasharray="3 3"
                      />
                    </svg>

                    {/* Subtle Folded Sakura Milk-White Corner Crease */}
                    <div
                      aria-hidden="true"
                      className="w-8 h-8 rounded-bl-2xl bg-[#FFF2F6] border-b border-l border-[#F0D6DE] absolute top-0 right-0 transition-transform group-hover:scale-105"
                    />

                    {/* Top: Sakura Wax Seal Lock Icon & Status */}
                    <div className="space-y-3 relative z-10">
                      <div className="flex items-center justify-between">
                        <motion.div
                          whileHover={{ rotate: [-6, 6, -4, 0], scale: 1.06 }}
                          transition={{ duration: 0.35 }}
                          className="w-9 h-9 rounded-2xl bg-[#FFF0F5] border border-[#F4CEDB] flex items-center justify-center"
                        >
                          <Lock className="w-4 h-4 text-[#C95673]" />
                        </motion.div>
                        <span className="text-xs text-[#8C6D75] tabular-nums pr-5">
                          {note.date}
                        </span>
                      </div>

                      <div className="space-y-1 pt-0.5">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: flavorMeta.dot }}
                          />
                          <span className="typo-label-md text-[#4A3E3D]">
                            {note.author}的折纸
                          </span>
                        </div>
                        <p className="text-xs text-[#7D636A] leading-relaxed">
                          {note.flavor}信纸封存中，轻触展开情话
                        </p>
                      </div>
                    </div>

                    {/* Bottom: Tactile Unwrap CTA Button */}
                    <div className="pt-4 relative z-10">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (wasLongPressed()) return;
                          handleUnlockNoteClick(note.id);
                        }}
                        data-testid={`unlock-candy-note-btn-${note.id}`}
                        className="w-full py-2 px-3 min-h-[38px] rounded-full bg-[#FFF0F5] text-[#9E3E51] border border-[#F2C6D4] hover:bg-[#FFE6EE] text-xs font-medium inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                      >
                        <SugarCubeIcon className="w-3.5 h-3.5 shrink-0" />
                        <span>拆开 · {CANDY_NOTE_UNLOCK_COST} 方糖</span>
                      </button>
                    </div>
                  </motion.div>
                );
              }

              /* ==============================================================
               * UNLOCKED LOVE-NOTE CARD (已拆阅卡片)
               * Pale "Cream-Pink" (#FDF2F5) background with softened low-contrast
               * tones so opened notes recede calmly against locked cards
               * ============================================================== */
              return (
                <motion.article
                  key={`unlocked-${note.id}`}
                  data-testid={`unlocked-candy-note-${note.id}`}
                  data-unlocked-state={isJustUnlocked ? 'just-opened' : 'opened'}
                  {...(onDeleteCandyNote ? bindLongPress(note) : {})}
                  initial={
                    isJustUnlocked
                      ? { opacity: 0, rotateX: -85, scale: 0.85, y: 18 }
                      : false
                  }
                  animate={{
                    opacity: 1,
                    rotateX: 0,
                    scale: 1,
                    y: 0,
                  }}
                  transition={
                    isJustUnlocked
                      ? {
                          type: 'spring',
                          stiffness: 280,
                          damping: 18,
                          mass: 0.85,
                        }
                      : { duration: 0.2 }
                  }
                  style={{
                    transformPerspective: 1100,
                    transformOrigin: 'top center',
                  }}
                  className={`${
                    layoutMode === 'waterfall'
                      ? 'break-inside-avoid mb-4'
                      : 'col-span-2'
                  } relative rounded-3xl bg-[#FDF2F5] p-6 space-y-4 select-none ${
                    isJustUnlocked
                      ? 'border border-[#F2C2D1] shadow-[0_8px_22px_-12px_rgba(210,115,140,0.14)]'
                      : 'border border-[#F5E1E7]/90 shadow-none'
                  }`}
                >
                  {isManaging && onDeleteCandyNote && (
                    <button
                      type="button"
                      aria-label={`移出${note.author}的纸条`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setPendingDeleteNote(note);
                      }}
                      className="absolute top-3 right-3 z-20 w-6 h-6 rounded-full bg-[#FFF0F3] border border-[#F5C2CE] text-[#D9536F] flex items-center justify-center cursor-pointer active:scale-95"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {/* Subtle Low-Contrast Top-Right Washi Tape Accent */}
                  <div
                    aria-hidden="true"
                    className="w-11 h-3 rounded-xs absolute -top-1.5 right-6 rotate-3 border border-white/50 opacity-75"
                    style={{ backgroundColor: flavorMeta.tape }}
                  />

                  {/* Top Header: Softened Flavor Accent Bar + Low-Contrast Unlocked Status */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-2.5 w-5 rounded-full shrink-0 opacity-70"
                        style={{ backgroundColor: flavorMeta.dot }}
                      />
                      <span className="text-xs font-medium text-[#8C7077] whitespace-nowrap truncate">
                        {layoutMode === 'waterfall'
                          ? `${note.author} · ${note.flavor}`
                          : `${note.author}说过的话 · ${note.flavor}纸条`}
                      </span>
                    </div>

                    {isJustUnlocked ? (
                      <motion.span
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{
                          type: 'spring',
                          stiffness: 380,
                          damping: 16,
                          delay: 0.1,
                        }}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#B05C70] shrink-0 whitespace-nowrap"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#E57A93] shrink-0" />
                        <span>刚刚拆封</span>
                      </motion.span>
                    ) : (
                      <span className="text-xs text-[#A3858D] tabular-nums inline-flex items-center gap-1 shrink-0 whitespace-nowrap">
                        <Unlock className="w-3 h-3 text-[#D4A3B0] shrink-0" />
                        <span>已拆阅</span>
                      </span>
                    )}
                  </div>

                  {/* Softened Low-Contrast Quote Body */}
                  <p className="typo-body-lg text-[#6E565C] leading-relaxed">
                    “{note.content}”
                  </p>

                  {/* Quiet Footer Metadata with Subtle Fold Crease */}
                  <div className="flex items-center justify-between gap-2 text-xs text-[#A68B92] pt-2.5 border-t border-dashed border-[#F0D9E0]/80 tabular-nums">
                    <span className="whitespace-nowrap">
                      {layoutMode === 'waterfall'
                        ? '永久解锁'
                        : '永久解锁 · 恋爱手账'}
                    </span>
                    <span className="shrink-0 whitespace-nowrap">
                      {note.date}
                    </span>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      </section>

      <ConfirmDeleteModal
        open={Boolean(pendingDeleteNote)}
        title="移出这张情话纸条？"
        itemName={
          pendingDeleteNote
            ? pendingDeleteNote.unlocked
              ? pendingDeleteNote.content
              : `${pendingDeleteNote.author}的${pendingDeleteNote.flavor}折纸`
            : undefined
        }
        onCancel={() => setPendingDeleteNote(null)}
        onConfirm={() => {
          if (pendingDeleteNote && onDeleteCandyNote) {
            if (drawnCandyId === pendingDeleteNote.id) {
              setDrawnCandyId(null);
            }
            onDeleteCandyNote(pendingDeleteNote.id);
          }
          setPendingDeleteNote(null);
        }}
      />
    </div>
  );
};
