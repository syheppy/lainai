import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Camera,
  Copy,
  CornerUpLeft,
  Download,
  Loader2,
  Mic,
  Pause,
  Send,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import {
  ChatMessageItem,
  ChatReplyQuote,
  CoupleSpaceConfig,
  PartnerRole,
} from '../types/creamy';
import { PartnerAvatarSVG } from './CreamyIllustrations';
import { DeepSeekAvatarSVG } from './DeepSeekAvatar';
import {
  compressImageFile,
  playStampPressSound,
  triggerHaptic,
} from '../utils/creamySoundAndPhoto';
import { resolveMediaUrl, SendChatMessageOptions } from '../utils/cloudSync';
import { buildChatReplyQuote } from '../utils/creamyLogic';
import {
  formatVoiceDuration,
  isLiveMicRecordingSupported,
  MAX_VOICE_STICKER_SECONDS,
  readAudioFileAsVoiceSticker,
  startVoiceStickerRecording,
  VoiceRecordingController,
} from '../utils/creamyVoiceRecorder';
import { exportRawPhotoUrl } from '../utils/imageExport';
import { useKeyboardOpen } from '../utils/useKeyboardOpen';
import {
  ActiveFestivalState,
  isFestivalBlessingMessage,
} from '../utils/festivalTheme';
import { playCandyChimeSound } from '../utils/creamySoundAndPhoto';

interface ChatViewProps {
  config: CoupleSpaceConfig;
  myRole?: PartnerRole;
  isActive?: boolean;
  cloudConnected?: boolean;
  onlineRoles?: PartnerRole[];
  aiConfigured?: boolean;
  aiOnline?: boolean;
  aiTyping?: boolean;
  aiMode?: 'typing' | 'speaking';
  messages: ChatMessageItem[];
  onSendMessage: (
    content: string,
    type?: 'text' | 'image' | 'poke' | 'audio',
    mentionAiOrOptions?: boolean | SendChatMessageOptions
  ) => Promise<{ ok: boolean; error?: string }>;
  isLoadingHistory?: boolean;
  onRefreshHistory?: () => void;
  onOpenAvatarPicker?: (role: PartnerRole) => void;
  onOpenStarMap?: () => void;
  festival?: ActiveFestivalState;
  onTriggerFestivalBurst?: () => void;
}

export const ChatView: React.FC<ChatViewProps> = React.memo(({
  config,
  myRole = 'B',
  isActive = true,
  cloudConnected = false,
  onlineRoles = [],
  aiConfigured = false,
  aiOnline = true,
  aiTyping = false,
  aiMode = 'typing',
  messages = [],
  onSendMessage,
  onOpenAvatarPicker,
  onOpenStarMap,
  festival,
  onTriggerFestivalBurst,
}) => {
  const [draft, setDraft] = useState('');
  const [summonAi, setSummonAi] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [previewPhotoUrl, setPreviewPhotoUrl] = useState<string | null>(null);
  const [isSavingPreview, setIsSavingPreview] = useState(false);
  const [isAiSeatModalOpen, setIsAiSeatModalOpen] = useState(false);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [showTranscribedText, setShowTranscribedText] = useState<
    Record<string, boolean>
  >({});
  const [replyingTo, setReplyingTo] = useState<ChatReplyQuote | null>(null);
  const [actionMenuMsg, setActionMenuMsg] = useState<ChatMessageItem | null>(
    null
  );
  const [highlightedMsgId, setHighlightedMsgId] = useState<string | null>(null);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [recordElapsedSec, setRecordElapsedSec] = useState(0);

  const notifyChatToast = (detail: string) => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('creamy-toast', { detail }));
    }
  };

  const handleMention = (name: string) => {
    triggerHaptic(8);
    const mentionTag = `@${name} `;
    if (!draft.includes(mentionTag)) {
      setDraft((prev) => (prev ? `${prev.trimEnd()} ${mentionTag}` : mentionTag));
    }
  };

  const renderMessageContent = (content: string, isFromMe = false) => {
    const mentionRegex = /(@[\w\u4e00-\u9fa5]+)/g;
    const parts = content.split(mentionRegex);

    return parts.map((part, idx) => {
      if (part.startsWith('@')) {
        const name = part.slice(1);
        const isMentionSelf =
          (myRole === 'A' && name === config.partnerAName) ||
          (myRole === 'B' && name === config.partnerBName);
        const isMentionAi =
          name === '小鱼' || name === '大肥鱼' || name === 'deepseek' || name === 'ds';

        if (isFromMe) {
          return (
            <span
              key={idx}
              className="inline-flex items-center px-1.5 py-0.5 mx-0.5 rounded-full bg-white/25 text-white border border-white/40 text-xs font-semibold select-none shadow-2xs"
            >
              {part}
            </span>
          );
        }

        return (
          <span
            key={idx}
            onClick={(e) => {
              e.stopPropagation();
              handleMention(name);
            }}
            title={`点击 @${name}`}
            className={`inline-flex items-center px-1.5 py-0.5 mx-0.5 rounded-full text-xs font-semibold cursor-pointer active:scale-95 transition-transform duration-150 select-none shadow-2xs ${
              isMentionSelf
                ? 'bg-[#FFE8EF] text-[#D83665] border border-[#FFCCD9] ring-1 ring-[#FFADC5]/50'
                : isMentionAi
                ? 'bg-[#EDF5FF] text-[#2F6DB5] border border-[#CFE2FA]'
                : 'bg-[#FFF0F4] text-[#B83E58] border border-[#FAD2DC]'
            }`}
          >
            {part}
          </span>
        );
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
  };

  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioFileInputRef = useRef<HTMLInputElement>(null);
  const textInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const sendingLockRef = useRef(false);
  const voiceStartingRef = useRef(false);
  const recorderRef = useRef<VoiceRecordingController | null>(null);
  const msgNodeRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const longPressTimerRef = useRef<number | null>(null);
  const longPressFiredAtRef = useRef<number>(0);
  const pressOriginRef = useRef<{ x: number; y: number } | null>(null);
  const highlightTimerRef = useRef<number | null>(null);
  const isFirstLoad = useRef(true);
  const [visibleCount, setVisibleCount] = useState(48);
  const chatRootRef = useRef<HTMLDivElement | null>(null);
  const loadOlderSentinelRef = useRef<HTMLDivElement | null>(null);
  const scrollAnchorRef = useRef<{
    prevScrollHeight: number;
    prevScrollY: number;
  } | null>(null);

  const getChatScroller = (): HTMLElement | null =>
    chatRootRef.current?.closest<HTMLElement>('[data-tab-scroller="true"]') ||
    null;

  const loadOlderMessages = () => {
    if (messages.length <= visibleCount) return;
    const scroller = getChatScroller();
    scrollAnchorRef.current = {
      prevScrollHeight: scroller
        ? scroller.scrollHeight
        : document.documentElement.scrollHeight,
      prevScrollY: scroller ? scroller.scrollTop : window.scrollY,
    };
    setVisibleCount((prev) => Math.min(messages.length, prev + 40));
  };

  useLayoutEffect(() => {
    const anchor = scrollAnchorRef.current;
    if (!anchor) return;
    scrollAnchorRef.current = null;
    const scroller = getChatScroller();
    const newScrollHeight = scroller
      ? scroller.scrollHeight
      : document.documentElement.scrollHeight;
    const delta = newScrollHeight - anchor.prevScrollHeight;
    if (delta > 0) {
      if (scroller) {
        scroller.scrollTop = anchor.prevScrollY + delta;
      } else {
        window.scrollTo(0, anchor.prevScrollY + delta);
      }
    }
  }, [visibleCount]);

  useEffect(() => {
    if (!isActive || messages.length <= visibleCount) return;
    const sentinel = loadOlderSentinelRef.current;
    if (!sentinel || typeof IntersectionObserver === 'undefined') return;
    const scroller = getChatScroller();
    const io = new IntersectionObserver(
      (entries) => {
        const currentTop = scroller ? scroller.scrollTop : window.scrollY;
        if (entries[0]?.isIntersecting && currentTop < 320) {
          loadOlderMessages();
        }
      },
      { root: scroller, rootMargin: '220px 0px 0px 0px' }
    );
    io.observe(sentinel);
    return () => io.disconnect();
  }, [isActive, messages.length, visibleCount]);

  const toggleTranscribedText = (msgId: string) => {
    triggerHaptic(6);
    setShowTranscribedText((prev) => ({
      ...prev,
      [msgId]: !prev[msgId],
    }));
  };

  const keyboardOpen = useKeyboardOpen();
  const [loadingAudioId, setLoadingAudioId] = useState<string | null>(null);
  const audioCacheRef = useRef<Map<string, HTMLAudioElement>>(new Map());

  // Stop audio & voice recorder on unmount
  useEffect(() => {
    const cache = audioCacheRef.current;
    return () => {
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
        audioPlayerRef.current = null;
      }
      if (recorderRef.current) {
        recorderRef.current.cancel();
        recorderRef.current = null;
      }
      if (longPressTimerRef.current !== null) {
        window.clearTimeout(longPressTimerRef.current);
      }
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
      cache.clear();
    };
  }, []);

  // Preload the latest few voice messages so tapping play starts instantly
  useEffect(() => {
    const voiceMsgs = messages
      .filter((m) => m.audioUrl || m.type === 'audio')
      .slice(-4);
    for (const m of voiceMsgs) {
      const srcUrl = m.audioUrl || m.content;
      if (!srcUrl) continue;
      const resolvedSrc = resolveMediaUrl(srcUrl);
      const cached = audioCacheRef.current.get(m.id);
      if (cached && !cached.error && cached.getAttribute('data-resolved-src') === resolvedSrc) {
        continue;
      }
      const a = new Audio();
      a.preload = 'auto';
      a.setAttribute('data-resolved-src', resolvedSrc);
      a.onerror = () => {
        if (audioCacheRef.current.get(m.id) === a) {
          audioCacheRef.current.delete(m.id);
        }
      };
      a.src = resolvedSrc;
      a.load();
      audioCacheRef.current.set(m.id, a);
    }
  }, [messages]);

  const handleTogglePlayAudio = (msgId: string, audioUrl: string) => {
    triggerHaptic(8);
    if (playingAudioId === msgId || loadingAudioId === msgId) {
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
      }
      setPlayingAudioId(null);
      setLoadingAudioId(null);
      return;
    }

    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
    }

    const resolvedSrc = resolveMediaUrl(audioUrl);
    let audio = audioCacheRef.current.get(msgId);
    if (!audio || audio.error || audio.getAttribute('data-resolved-src') !== resolvedSrc) {
      audio = new Audio();
      audio.preload = 'auto';
      audio.setAttribute('data-resolved-src', resolvedSrc);
      audio.src = resolvedSrc;
      audioCacheRef.current.set(msgId, audio);
    }
    audio.currentTime = 0;
    audioPlayerRef.current = audio;
    const el = audio;
    const ready = el.readyState >= 3;
    setPlayingAudioId(ready ? msgId : null);
    setLoadingAudioId(ready ? null : msgId);

    el.onplaying = () => {
      setLoadingAudioId(null);
      setPlayingAudioId(msgId);
    };
    el.onended = () => {
      setPlayingAudioId(null);
    };
    el.onerror = () => {
      setPlayingAudioId(null);
      setLoadingAudioId(null);
      if (audioPlayerRef.current === el) {
        audioPlayerRef.current = null;
      }
      audioCacheRef.current.delete(msgId);
      notifyChatToast('语音加载失败，请检查网络后重播 ♡');
    };

    el.play().catch((err) => {
      console.warn('[ChatView] Audio play error:', err);
      setPlayingAudioId(null);
      setLoadingAudioId(null);
      if (audioPlayerRef.current === el) {
        audioPlayerRef.current = null;
      }
      const errName = err instanceof Error ? err.name : '';
      if (errName !== 'AbortError') {
        audioCacheRef.current.delete(msgId);
        notifyChatToast(
          errName === 'NotAllowedError'
            ? '请再轻点一次播放语音 ♡'
            : '语音无法播放，请重试或检查手机音量 ♡'
        );
      }
    });
  };

  const partnerRole: PartnerRole = myRole === 'A' ? 'B' : 'A';
  const partnerName =
    partnerRole === 'A' ? config.partnerAName : config.partnerBName;
  const isRoleAOnline = cloudConnected && onlineRoles.includes('A');
  const isRoleBOnline = cloudConnected && onlineRoles.includes('B');
  const isPartnerOnline = cloudConnected && onlineRoles.includes(partnerRole);

  const lastSeenMsgCountRef = useRef(0);

  const scrollToBottom = (smooth = true) => {
    messagesEndRef.current?.scrollIntoView({
      behavior: smooth ? 'smooth' : 'auto',
      block: 'end',
    });
  };

  // 严格根据消息队列状态判断小鱼是否真正处于等待回复中，杜绝说完话还残留气泡的 bug
  const isAiActuallyTyping = useMemo(() => {
    if (!aiTyping) return false;
    if (messages.length === 0) return false;

    // 找到最后一条召唤小鱼的用户消息
    let lastUserPromptIdx = -1;
    for (let i = messages.length - 1; i >= 0; i--) {
      const m = messages[i];
      if (
        m.senderRole !== 'AI' &&
        (m.mentionAi ||
          /@(小鱼|大肥鱼|deepseek|ds)\b/i.test(m.content) ||
          m.content.includes('@小鱼') ||
          m.content.includes('@大肥鱼'))
      ) {
        lastUserPromptIdx = i;
        break;
      }
    }

    // 如果没有任何用户召唤小鱼的消息，绝不展示输入中
    if (lastUserPromptIdx === -1) return false;

    // 如果在该用户召唤之后，已经存在小鱼的回复消息，说明小鱼已经讲完话了，绝不残留气泡
    const hasAiRepliedAfter = messages
      .slice(lastUserPromptIdx + 1)
      .some((m) => m.senderRole === 'AI');
    if (hasAiRepliedAfter) return false;

    return true;
  }, [aiTyping, messages]);

  // Keep-Alive 激活/切离生命周期：切离时暂停语音与录音，首次切入或后台收到新消息时瞬间定位底部
  useEffect(() => {
    if (!isActive) {
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
      }
      if (recorderRef.current) {
        recorderRef.current.cancel();
        recorderRef.current = null;
      }
      setIsRecordingVoice(false);
      setRecordElapsedSec(0);
      setPlayingAudioId(null);
      setLoadingAudioId(null);
      setIsAiSeatModalOpen(false);
      setPreviewPhotoUrl(null);
      setActionMenuMsg(null);
      return;
    }

    if (isFirstLoad.current || messages.length !== lastSeenMsgCountRef.current) {
      isFirstLoad.current = false;
      lastSeenMsgCountRef.current = messages.length;
      requestAnimationFrame(() => {
        scrollToBottom(false);
      });
    }
  }, [isActive]);

  useEffect(() => {
    if (!isActive) return;
    if (isFirstLoad.current) {
      scrollToBottom(false);
      isFirstLoad.current = false;
    } else {
      scrollToBottom(true);
    }
    lastSeenMsgCountRef.current = messages.length;
  }, [messages.length, isAiActuallyTyping]);

  // Real-time incoming partner blessing detector (fires burst when partner sends "新年快乐"/"周年快乐" etc.)
  const lastProcessedMsgIdRef = useRef<string | null>(null);
  useEffect(() => {
    const latest = messages[messages.length - 1];
    if (!latest?.id) return;
    if (lastProcessedMsgIdRef.current === null) {
      lastProcessedMsgIdRef.current = latest.id;
      return;
    }
    if (latest.id === lastProcessedMsgIdRef.current) return;
    lastProcessedMsgIdRef.current = latest.id;
    if (
      isActive &&
      festival?.active &&
      latest.senderRole !== myRole &&
      latest.type === 'text' &&
      isFestivalBlessingMessage(latest.content)
    ) {
      playCandyChimeSound();
      triggerHaptic([10, 36, 12]);
      onTriggerFestivalBurst?.();
    }
  }, [messages, isActive, festival?.active, myRole, onTriggerFestivalBurst]);

  const isNewYearChat = Boolean(festival?.active && festival.theme === 'newyear');
  const isAnniversaryChat = Boolean(
    festival?.active && festival.theme === 'anniversary'
  );

  const handleQuickSendBlessing = async (blessingText: string) => {
    if (isSending) return;
    setIsSending(true);
    playCandyChimeSound();
    triggerHaptic([10, 36, 12]);
    onTriggerFestivalBurst?.();
    const res = await onSendMessage(blessingText, 'text', {
      mentionAi: summonAi,
    });
    setIsSending(false);
    if (!res.ok) {
      notifyChatToast(res.error || '祝福发送失败，请重试 ♡');
    }
  };

  const handleSendText = async () => {
    const rawText = draft.trim();
    if (!rawText || isSending) return;

    // 开启和小鱼说话时，自动加上 @小鱼，让聊天气泡和所有人都明确看到是跟小鱼说话
    const text = (summonAi && !rawText.includes('@小鱼') && !rawText.includes('@大肥鱼'))
      ? `@小鱼 ${rawText}`
      : rawText;

    const currentSummonAi = summonAi || /@(小鱼|大肥鱼|deepseek|ds)\b/i.test(text);
    const activeQuote = replyingTo || undefined;
    setIsSending(true);
    playStampPressSound();
    triggerHaptic(12);
    if (festival?.active && isFestivalBlessingMessage(rawText)) {
      playCandyChimeSound();
      onTriggerFestivalBurst?.();
    }
    setDraft('');
    setReplyingTo(null);
    // 持续陪伴模式：发送后不重置 summonAi，后续发送继续由小鱼回复，直到用户主动点击取消

    const res = await onSendMessage(text, 'text', {
      mentionAi: currentSummonAi,
      replyTo: activeQuote,
    });
    setIsSending(false);
    if (!res.ok) {
      setDraft(rawText);
      if (activeQuote) setReplyingTo(activeQuote);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendText();
    }
  };

  const handleSelectPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const activeQuote = replyingTo || undefined;
    try {
      setIsSending(true);
      playStampPressSound();
      const compressedDataUrl = await compressImageFile(file, {
        maxWidth: 1080,
        maxHeight: 1440,
        quality: 0.82,
      });
      setReplyingTo(null);
      const res = await onSendMessage(compressedDataUrl, 'image', {
        mentionAi: false,
        replyTo: activeQuote,
      });
      if (!res.ok && activeQuote) {
        setReplyingTo(activeQuote);
      }
    } catch (err: any) {
      notifyChatToast(err?.message || '读取相片失败，请重试');
    } finally {
      setIsSending(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const sendRecordedAudio = async (
    dataUrl: string,
    durationSec: number,
    opts?: { lockAcquired?: boolean }
  ) => {
    if (!opts?.lockAcquired) {
      if (sendingLockRef.current) return;
      sendingLockRef.current = true;
    }
    const activeQuote = replyingTo || undefined;
    setIsSending(true);
    playStampPressSound();
    triggerHaptic(12);
    setReplyingTo(null);
    try {
      const res = await onSendMessage(dataUrl, 'audio', {
        audioDurationSec: durationSec,
        replyTo: activeQuote,
      });
      if (!res.ok) {
        if (activeQuote) setReplyingTo(activeQuote);
        notifyChatToast(res.error || '发送语音失败，请重试 ♡');
      }
    } finally {
      sendingLockRef.current = false;
      setIsSending(false);
    }
  };

  const handleStartVoiceRecord = async () => {
    if (voiceStartingRef.current || isRecordingVoice || isSending || sendingLockRef.current) return;
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
    }
    setPlayingAudioId(null);

    if (!isLiveMicRecordingSupported()) {
      notifyChatToast('当前环境不支持直录，请选择本地音频文件 ♡');
      audioFileInputRef.current?.click();
      return;
    }

    triggerHaptic(12);
    voiceStartingRef.current = true;
    try {
      const ctl = await startVoiceStickerRecording({
        onTick: (sec) => setRecordElapsedSec(sec),
        onAutoStop: (result) => {
          recorderRef.current = null;
          setIsRecordingVoice(false);
          setRecordElapsedSec(0);
          void sendRecordedAudio(result.dataUrl, result.durationSec);
        },
        onError: (err) => {
          recorderRef.current = null;
          setIsRecordingVoice(false);
          setRecordElapsedSec(0);
          notifyChatToast(err.message || '录音失败，请重试');
        },
      });
      recorderRef.current = ctl;
      setRecordElapsedSec(0);
      setIsRecordingVoice(true);
    } catch (err) {
      notifyChatToast(
        err instanceof Error ? err.message : '无法开启麦克风权限'
      );
    } finally {
      voiceStartingRef.current = false;
    }
  };

  const handleFinishVoiceRecord = async () => {
    const ctl = recorderRef.current;
    if (!ctl || sendingLockRef.current) return;
    recorderRef.current = null;
    setIsRecordingVoice(false);
    setRecordElapsedSec(0);
    sendingLockRef.current = true;
    setIsSending(true);
    try {
      const res = await ctl.stop();
      await sendRecordedAudio(res.dataUrl, res.durationSec, { lockAcquired: true });
    } catch (err) {
      sendingLockRef.current = false;
      setIsSending(false);
      if (err instanceof Error && err.message === 'CANCELLED') return;
      notifyChatToast(
        err instanceof Error ? err.message : '语音保存失败，再多说两句吧 ♡'
      );
    }
  };

  const handleCancelVoiceRecord = () => {
    const ctl = recorderRef.current;
    recorderRef.current = null;
    setIsRecordingVoice(false);
    setRecordElapsedSec(0);
    ctl?.cancel();
    triggerHaptic(6);
  };

  const handlePickAudioFile = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || sendingLockRef.current) return;
    sendingLockRef.current = true;
    setIsSending(true);
    try {
      const { dataUrl, durationSec } = await readAudioFileAsVoiceSticker(file);
      await sendRecordedAudio(dataUrl, durationSec, { lockAcquired: true });
    } catch (err) {
      sendingLockRef.current = false;
      setIsSending(false);
      notifyChatToast(
        err instanceof Error ? err.message : '读取音频文件失败，请重试'
      );
    }
  };

  const clearLongPress = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    pressOriginRef.current = null;
  };

  const bindBubbleActions = (msg: ChatMessageItem) => ({
    onTouchStart: (e: React.TouchEvent) => {
      if (e.touches.length !== 1) return;
      clearLongPress();
      pressOriginRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
      longPressTimerRef.current = window.setTimeout(() => {
        longPressTimerRef.current = null;
        longPressFiredAtRef.current = Date.now();
        triggerHaptic(14);
        setActionMenuMsg(msg);
      }, 420);
    },
    onTouchMove: (e: React.TouchEvent) => {
      const origin = pressOriginRef.current;
      if (!origin || e.touches.length !== 1) return;
      const dx = Math.abs(e.touches[0].clientX - origin.x);
      const dy = Math.abs(e.touches[0].clientY - origin.y);
      if (dx > 10 || dy > 10) {
        clearLongPress();
      }
    },
    onTouchEnd: () => clearLongPress(),
    onTouchCancel: () => clearLongPress(),
    onClickCapture: (e: React.MouseEvent) => {
      if (Date.now() - longPressFiredAtRef.current < 450) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    onContextMenu: (e: React.MouseEvent) => {
      e.preventDefault();
      triggerHaptic(10);
      setActionMenuMsg(msg);
    },
  });

  const handleTriggerReply = (msg: ChatMessageItem) => {
    triggerHaptic(8);
    setReplyingTo(buildChatReplyQuote(msg, config));
    setActionMenuMsg(null);
    requestAnimationFrame(() => textInputRef.current?.focus());
  };

  const handleCopyMessageText = async (msg: ChatMessageItem) => {
    const textToCopy = msg.content || '';
    if (!textToCopy) {
      setActionMenuMsg(null);
      return;
    }
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(textToCopy);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied && typeof document !== 'undefined') {
      try {
        const ta = document.createElement('textarea');
        ta.value = textToCopy;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        copied = false;
      }
    }
    setActionMenuMsg(null);
    notifyChatToast(copied ? '已复制消息内容 ♡' : '当前环境暂不支持自动复制');
  };

  const handleJumpToQuotedMessage = (targetId: string) => {
    const highlightAndScroll = (node: HTMLElement) => {
      triggerHaptic(8);
      node.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightedMsgId(targetId);
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
      highlightTimerRef.current = window.setTimeout(() => {
        setHighlightedMsgId(null);
        highlightTimerRef.current = null;
      }, 1500);
    };

    const el = msgNodeRefs.current.get(targetId);
    if (el) {
      highlightAndScroll(el);
      return;
    }

    const idxInAll = messages.findIndex((m) => m.id === targetId);
    if (idxInAll >= 0) {
      const needed = messages.length - idxInAll + 8;
      setVisibleCount((prev) => Math.max(prev, Math.min(messages.length, needed)));
      requestAnimationFrame(() => {
        const mountedEl = msgNodeRefs.current.get(targetId);
        if (mountedEl) highlightAndScroll(mountedEl);
      });
      return;
    }

    notifyChatToast('原消息不在当前加载的聊天记录中 ♡');
  };

  const formatMessageTime = (isoString: string): string => {
    try {
      const d = new Date(isoString);
      const hours = String(d.getHours()).padStart(2, '0');
      const mins = String(d.getMinutes()).padStart(2, '0');
      return `${hours}:${mins}`;
    } catch {
      return '';
    }
  };

  const shouldShowTimeHeader = (
    curr: ChatMessageItem,
    prev?: ChatMessageItem
  ): boolean => {
    if (!prev) return true;
    try {
      const t1 = new Date(prev.createdAt).getTime();
      const t2 = new Date(curr.createdAt).getTime();
      return Math.abs(t2 - t1) > 10 * 60 * 1000;
    } catch {
      return false;
    }
  };

  const renderReplyQuoteChip = (
    quote: ChatReplyQuote,
    variant: 'me' | 'partner' | 'ai'
  ) => (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        handleJumpToQuotedMessage(quote.id);
      }}
      className={`max-w-full px-2.5 py-1 rounded-xl text-[0.6875rem] leading-snug border-l-2 text-left flex items-center gap-1.5 cursor-pointer active:scale-[0.98] transition-transform ${
        variant === 'me'
          ? 'bg-[#FFF3F6]/90 border-[#FF8A9E] text-[#7A545C]'
          : variant === 'ai'
          ? 'bg-[#EFF6FF]/90 border-[#75A9EB] text-[#456384]'
          : 'bg-[#FFF6F8]/95 border-[#F2A6B8] text-[#7B5D63]'
      }`}
    >
      <CornerUpLeft className="w-3 h-3 shrink-0 opacity-75" />
      <span className="font-semibold shrink-0">{quote.senderName}：</span>
      <span className="truncate">{quote.preview}</span>
    </button>
  );

  const renderHumanAudioBubble = (msg: ChatMessageItem, isFromMe: boolean) => {
    const targetUrl = msg.audioUrl || msg.content;
    const isPlaying = playingAudioId === msg.id;
    const isLoading = loadingAudioId === msg.id;
    const durationSec =
      typeof msg.audioDurationSec === 'number' && msg.audioDurationSec > 0
        ? msg.audioDurationSec
        : 10;

    return (
      <button
        type="button"
        onClick={() => targetUrl && handleTogglePlayAudio(msg.id, targetUrl)}
        aria-label={isPlaying ? '暂停播放语音' : `播放语音 ${durationSec} 秒`}
        className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-[20px] cursor-pointer active:scale-95 transition-transform duration-150 ${
          isFromMe
            ? 'rounded-br-[4px] bg-gradient-to-br from-[#FF8A9E] to-[#FF6B8B] text-white shadow-[0_4px_14px_-3px_rgba(255,107,139,0.30)]'
            : 'rounded-bl-[4px] bg-white border border-[#F5E2E8] text-[#4A3E3D] shadow-[0_4px_14px_-4px_rgba(74,62,61,0.06)]'
        }`}
      >
        <div
          className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
            isFromMe
              ? 'bg-white/25 text-white'
              : 'bg-[#FFF3F6] border border-[#F5DCE4] text-[#D84C74]'
          }`}
        >
          {isPlaying ? (
            <Pause className="w-3.5 h-3.5 fill-current" />
          ) : (
            <Volume2 className="w-3.5 h-3.5" />
          )}
        </div>

        <div className="flex items-center gap-1 h-4">
          <span
            className={`w-1 rounded-full transition-all ${
              isFromMe ? 'bg-white/90' : 'bg-[#FF8A9E]'
            } ${isPlaying ? 'animate-bounce h-3.5' : 'h-2'}`}
          />
          <span
            className={`w-1 rounded-full transition-all ${
              isFromMe ? 'bg-white/90' : 'bg-[#FF8A9E]'
            } ${isPlaying ? 'animate-bounce [animation-delay:140ms] h-4' : 'h-3'}`}
          />
          <span
            className={`w-1 rounded-full transition-all ${
              isFromMe ? 'bg-white/90' : 'bg-[#FF8A9E]'
            } ${isPlaying ? 'animate-bounce [animation-delay:260ms] h-2.5' : 'h-2'}`}
          />
          <span
            className={`w-1 rounded-full transition-all ${
              isFromMe ? 'bg-white/90' : 'bg-[#FF8A9E]'
            } ${isPlaying ? 'animate-bounce [animation-delay:80ms] h-4' : 'h-3.5'}`}
          />
        </div>

        <span className="text-xs font-semibold tabular-nums whitespace-nowrap">
          {isLoading ? '加载中...' : `${durationSec}"`}
        </span>
      </button>
    );
  };

  const hiddenOlderCount = Math.max(0, messages.length - visibleCount);
  const renderedMessages = useMemo(
    () =>
      hiddenOlderCount > 0 ? messages.slice(hiddenOlderCount) : messages,
    [messages, hiddenOlderCount]
  );

  const memoizedMessagesStream = useMemo(
    () => (
      <section
        aria-label="聊天消息列表"
        className="flex-1 pt-4 pb-6 space-y-3.5 overflow-x-hidden"
      >
        {hiddenOlderCount > 0 && (
          <div ref={loadOlderSentinelRef} className="flex justify-center pb-1">
            <button
              type="button"
              onClick={loadOlderMessages}
              className="px-3.5 py-1 rounded-full bg-[#FFF7F9] border border-[#F3DCE2] text-[0.6875rem] text-[#9E3E51] cursor-pointer active:scale-95 transition-transform"
            >
              展开更早的 {Math.min(40, hiddenOlderCount)} 条消息
            </button>
          </div>
        )}
        {renderedMessages.length === 0 ? (
          <div className="py-16 px-6 text-center space-y-4">
            <div className="flex items-center justify-center -space-x-2.5">
              <div className="w-12 h-12 rounded-full bg-[#FFF5F7] border-2 border-[#FFFDF8] overflow-hidden shadow-xs">
                <PartnerAvatarSVG
                  role="A"
                  size={48}
                  avatarUrl={config.partnerAAvatar}
                />
              </div>
              <div className="w-12 h-12 rounded-full bg-[#FFF5F7] border-2 border-[#FFFDF8] overflow-hidden shadow-xs">
                <PartnerAvatarSVG
                  role="B"
                  size={48}
                  avatarUrl={config.partnerBAvatar}
                />
              </div>
              <div className="w-12 h-12 rounded-full bg-[#EAF4FF] border-2 border-[#FFFDF8] overflow-hidden shadow-xs">
                <DeepSeekAvatarSVG size={48} />
              </div>
            </div>

            <div className="space-y-1.5 max-w-[260px] mx-auto">
              <h3
                className={`typo-headline-sm ${
                  isNewYearChat ? 'text-[#FFF7EA]' : 'text-[#4A3E3D]'
                }`}
              >
                {config.partnerAName} · {config.partnerBName} · 小鱼
              </h3>
              <p
                className={`typo-body-sm leading-relaxed ${
                  isNewYearChat ? 'text-[#BEB6DC]' : 'text-[#8C7B7A]'
                }`}
              >
                这里是专属于你们与 小鱼 的三人聊天小窝，日常私语与灵感都在这里留存 ♡
              </p>
            </div>
          </div>
        ) : (
          renderedMessages.map((msg, idx) => {
            const isMe = msg.senderRole === myRole;
            const isAi = msg.senderRole === 'AI';
            const prevMsg = idx > 0 ? renderedMessages[idx - 1] : undefined;
            const showTime = shouldShowTimeHeader(msg, prevMsg);

            const senderLabel = isAi
              ? '小鱼'
              : msg.senderRole === 'A'
              ? config.partnerAName
              : config.partnerBName;

            const isHighlighted = highlightedMsgId === msg.id;

            return (
              <div
                key={msg.id || idx}
                ref={(el) => {
                  if (!msg.id) return;
                  if (el) msgNodeRefs.current.set(msg.id, el);
                  else msgNodeRefs.current.delete(msg.id);
                }}
                data-chat-msg-id={msg.id}
                className={`space-y-2 ${
                  isHighlighted
                    ? 'rounded-3xl bg-[#FFF2F6]/85 ring-2 ring-[#FF8A9E]/60 p-1.5 -m-1.5'
                    : ''
                }`}
              >
                {showTime && (
                  <div className="flex justify-center my-3">
                    <span
                      className={`px-3 py-0.5 rounded-full text-[0.6875rem] tabular-nums select-none ${
                        isNewYearChat
                          ? 'bg-[#1D2144]/85 text-[#BEB6DC] border border-[#F0CA7E]/20'
                          : 'bg-[#F5EAE4]/75 text-[#8C7B7A]'
                      }`}
                    >
                      {formatMessageTime(msg.createdAt)}
                    </span>
                  </div>
                )}

                {/* Poke Event Pill */}
                {msg.type === 'poke' ? (
                  <div className="flex justify-center my-1.5">
                    <div
                      {...bindBubbleActions(msg)}
                      className={`creamy-pop-enter px-4 py-1.5 rounded-full border text-xs font-medium shadow-2xs flex items-center gap-1.5 ${
                        isNewYearChat
                          ? 'bg-[#21254A] border-[#F0CA7E]/38 text-[#FCE0A6]'
                          : 'bg-[#FFF4F7] border-[#FAD2DC] text-[#9E3E51]'
                      }`}
                    >
                      <Sparkles
                        className={`w-3.5 h-3.5 ${
                          isNewYearChat ? 'text-[#F8CE78]' : 'text-[#FF6584]'
                        }`}
                      />
                      <span>{msg.content}</span>
                    </div>
                  </div>
                ) : isMe ? (
                  /* Sent by Me (Right Side) */
                  <div className="flex items-end justify-end gap-2 group">
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity pb-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleTriggerReply(msg)}
                        title="引用回复"
                        aria-label="引用回复这条消息"
                        className="w-5 h-5 rounded-full bg-[#FFF5F7] border border-[#F5DCE4] text-[#9A7880] hover:text-[#FF6584] flex items-center justify-center cursor-pointer"
                      >
                        <CornerUpLeft className="w-3 h-3" />
                      </button>
                      <span className="text-[0.625rem] text-[#B09E9D] tabular-nums">
                        {formatMessageTime(msg.createdAt)}
                      </span>
                    </div>

                    <div
                      {...bindBubbleActions(msg)}
                      className="max-w-[76%] space-y-1 flex flex-col items-end"
                    >
                      {msg.replyTo && renderReplyQuoteChip(msg.replyTo, 'me')}
                      {msg.type === 'image' ? (
                        <div
                          onClick={() =>
                            setPreviewPhotoUrl(resolveMediaUrl(msg.content))
                          }
                          className="p-1.5 rounded-2xl bg-[#FFFDF9] border border-[#F5DCE4] shadow-xs cursor-pointer active:scale-[0.98] transition-transform"
                        >
                          <img
                            src={resolveMediaUrl(msg.content)}
                            alt="聊天照片"
                            className="rounded-xl max-h-56 object-cover"
                            loading="lazy"
                            decoding="async"
                          />
                        </div>
                      ) : msg.type === 'audio' ? (
                        renderHumanAudioBubble(msg, true)
                      ) : (
                        <div
                          className={`rounded-[20px] rounded-br-[4px] px-4 py-2.5 text-sm leading-relaxed break-words text-left ${
                            isNewYearChat
                              ? 'bg-gradient-to-br from-[#F3C066] via-[#E58A56] to-[#DC668A] text-[#1D1221] font-medium shadow-[0_6px_18px_-4px_rgba(244,186,94,0.42)]'
                              : isAnniversaryChat
                              ? 'bg-gradient-to-br from-[#8E2945] to-[#B74362] text-[#FFF8EE] shadow-[0_6px_16px_-4px_rgba(142,41,69,0.34)]'
                              : 'bg-gradient-to-br from-[#FF8A9E] to-[#FF6B8B] text-white shadow-[0_4px_14px_-3px_rgba(255,107,139,0.30)]'
                          }`}
                        >
                          {renderMessageContent(msg.content, true)}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenAvatarPicker?.(myRole)}
                      title="轻触更换我的头像"
                      aria-label="轻触更换我的头像"
                      className="w-8 h-8 rounded-full bg-[#FFF5F7] border border-[#F5DCE4] overflow-hidden shrink-0 flex items-center justify-center cursor-pointer active:scale-95 transition-transform duration-150 shadow-2xs hover:ring-2 hover:ring-[#FF8A9E]/40"
                    >
                      <PartnerAvatarSVG
                        role={myRole}
                        size={32}
                        avatarUrl={
                          myRole === 'A'
                            ? config.partnerAAvatar
                            : config.partnerBAvatar
                        }
                      />
                    </button>
                  </div>
                ) : isAi ? (
                  /* Sent by DeepSeek (3rd Member, Left Side, Creamy Sea-Salt Bubble) */
                  <div className="flex items-end justify-start gap-2 group">
                    <div
                      onClick={() => handleMention('小鱼')}
                      title="点击 @小鱼"
                      className="w-8 h-8 rounded-full bg-[#EAF4FF] border border-[#CFE2FA] overflow-hidden shrink-0 flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                    >
                      <DeepSeekAvatarSVG size={32} />
                    </div>

                    <div
                      {...bindBubbleActions(msg)}
                      className="max-w-[78%] space-y-1 flex flex-col items-start"
                    >
                      <div className="flex items-center gap-1.5 pl-1">
                        <span className="text-[0.6875rem] font-semibold text-[#456E9E]">
                          小鱼
                        </span>
                        <span className="px-1.5 py-0.2 rounded-full bg-[#FFF0F4] border border-[#FAD6E0] text-[0.5625rem] font-semibold text-[#D84C74]">
                          专属席位
                        </span>
                      </div>

                      {msg.replyTo && renderReplyQuoteChip(msg.replyTo, 'ai')}

                      {msg.audioUrl ? (
                        /* Voice Message Bubble (No auto-transcription, Clean Acoustic Pill) */
                        <div className="space-y-1.5 max-w-full">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handleTogglePlayAudio(msg.id, msg.audioUrl!)
                              }
                              aria-label={
                                playingAudioId === msg.id
                                  ? '暂停播放'
                                  : '点击播放语音'
                              }
                              className="group/voice flex items-center gap-3 px-4 py-2.5 rounded-[20px] rounded-bl-[4px] bg-gradient-to-r from-[#F4F9FF] via-[#FFFDF9] to-[#EAF4FF] border border-[#CFE2FA] text-[#2E4A6F] shadow-[0_4px_14px_-4px_rgba(89,142,204,0.14)] cursor-pointer active:scale-95 transition-transform duration-150"
                            >
                              <div className="w-6 h-6 rounded-full bg-[#EAF4FF] border border-[#CFE2FA] flex items-center justify-center shrink-0 text-[#4F7DB3]">
                                {playingAudioId === msg.id ? (
                                  <Pause className="w-3.5 h-3.5 text-[#FF6584] fill-[#FF6584]" />
                                ) : (
                                  <Volume2 className="w-3.5 h-3.5 text-[#4F7DB3] group-hover/voice:scale-110 transition-transform" />
                                )}
                              </div>

                              {/* Subtle Acoustic Waveform */}
                              <div className="flex items-center gap-1 h-5">
                                <span
                                  className={`w-1 rounded-full bg-[#75A9EB] transition-[height,background-color] duration-200 ${
                                    playingAudioId === msg.id
                                      ? 'animate-bounce h-4 bg-[#FF8A9E]'
                                      : 'h-2'
                                  }`}
                                />
                                <span
                                  className={`w-1 rounded-full bg-[#75A9EB] transition-[height,background-color] duration-200 ${
                                    playingAudioId === msg.id
                                      ? 'animate-bounce [animation-delay:150ms] h-5 bg-[#FF8A9E]'
                                      : 'h-3.5'
                                  }`}
                                />
                                <span
                                  className={`w-1 rounded-full bg-[#75A9EB] transition-[height,background-color] duration-200 ${
                                    playingAudioId === msg.id
                                      ? 'animate-bounce [animation-delay:300ms] h-3 bg-[#FF8A9E]'
                                      : 'h-2.5'
                                  }`}
                                />
                                <span
                                  className={`w-1 rounded-full bg-[#75A9EB] transition-[height,background-color] duration-200 ${
                                    playingAudioId === msg.id
                                      ? 'animate-bounce [animation-delay:100ms] h-4.5 bg-[#FF8A9E]'
                                      : 'h-4'
                                  }`}
                                />
                              </div>

                              <span className="text-xs font-semibold tabular-nums text-[#4F7DB3]">
                                {playingAudioId === msg.id ? '播放中...' : loadingAudioId === msg.id ? '加载中...' : '语音'}
                              </span>
                            </button>

                            {/* Manual Transcription Toggle (Hidden by default, Never auto-displayed) */}
                            <button
                              type="button"
                              onClick={() => toggleTranscribedText(msg.id)}
                              aria-label={
                                showTranscribedText[msg.id]
                                  ? '收起文字'
                                  : '转文字'
                              }
                              className="text-[0.6875rem] text-[#8C9EAF] hover:text-[#4F7DB3] px-1.5 py-0.5 rounded cursor-pointer transition-colors whitespace-nowrap self-center"
                            >
                              {showTranscribedText[msg.id] ? '收起' : '转文字'}
                            </button>
                          </div>

                          {/* Only show text when user explicitly clicks "转文字" */}
                          {showTranscribedText[msg.id] && (
                            <div className="rounded-[16px] px-3.5 py-2 bg-white/90 border border-[#DCE9F9] text-[#4A5562] text-[0.8125rem] leading-relaxed shadow-2xs break-words text-left">
                              {renderMessageContent(msg.content, false)}
                            </div>
                          )}
                        </div>
                      ) : (
                        /* Pure Text Bubble */
                        <div
                          className={`rounded-[20px] rounded-bl-[4px] px-4 py-2.5 border text-sm leading-relaxed break-words text-left whitespace-pre-wrap ${
                            isNewYearChat
                              ? 'bg-gradient-to-br from-[#1B284C] via-[#1D2448] to-[#212E56] border-[#7AA8EB]/38 text-[#EAF2FF] shadow-[0_6px_16px_-4px_rgba(4,8,24,0.45)]'
                              : 'bg-gradient-to-br from-[#F4F9FF] via-[#FFFDF9] to-[#EDF5FF] border-[#D5E6FA] text-[#3B4652] shadow-[0_4px_14px_-4px_rgba(89,142,204,0.12)]'
                          }`}
                        >
                          {renderMessageContent(msg.content, false)}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity pb-1 shrink-0">
                      <span className="text-[0.625rem] text-[#B09E9D] tabular-nums">
                        {formatMessageTime(msg.createdAt)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleTriggerReply(msg)}
                        title="引用回复"
                        aria-label="引用回复这条消息"
                        className="w-5 h-5 rounded-full bg-[#F5FAFF] border border-[#DCE9F9] text-[#6B87A6] hover:text-[#2E5B88] flex items-center justify-center cursor-pointer"
                      >
                        <CornerUpLeft className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Sent by Partner (Left Side, Marshmallow Cream / Midnight Velvet Bubble) */
                  <div className="flex items-end justify-start gap-2 group">
                    <div
                      onClick={() => handleMention(senderLabel)}
                      title={`点击 @${senderLabel}`}
                      className="w-8 h-8 rounded-full bg-[#FFF5F7] border border-[#F5DCE4] overflow-hidden shrink-0 flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                    >
                      <PartnerAvatarSVG
                        role={partnerRole}
                        size={32}
                        avatarUrl={
                          partnerRole === 'A'
                            ? config.partnerAAvatar
                            : config.partnerBAvatar
                        }
                      />
                    </div>

                    <div
                      {...bindBubbleActions(msg)}
                      className="max-w-[76%] space-y-1 flex flex-col items-start"
                    >
                      <span
                        className={`text-[0.6875rem] pl-1 ${
                          isNewYearChat ? 'text-[#C4BCE0]' : 'text-[#9A7880]'
                        }`}
                      >
                        {senderLabel}
                      </span>

                      {msg.replyTo && renderReplyQuoteChip(msg.replyTo, 'partner')}

                      {msg.type === 'image' ? (
                        <div
                          onClick={() =>
                            setPreviewPhotoUrl(resolveMediaUrl(msg.content))
                          }
                          className="p-1.5 rounded-2xl bg-white border border-[#F5E2E8] shadow-xs cursor-pointer active:scale-[0.98] transition-transform"
                        >
                          <img
                            src={resolveMediaUrl(msg.content)}
                            alt="对方发来的照片"
                            className="rounded-xl max-h-56 object-cover"
                            loading="lazy"
                            decoding="async"
                          />
                        </div>
                      ) : msg.type === 'audio' ? (
                        renderHumanAudioBubble(msg, false)
                      ) : (
                        <div
                          className={`rounded-[20px] rounded-bl-[4px] px-4 py-2.5 border text-sm leading-relaxed break-words text-left ${
                            isNewYearChat
                              ? 'bg-[#21254A] border-[#F0CA7E]/30 text-[#FFF7EA] shadow-[0_6px_16px_-4px_rgba(4,6,20,0.48)]'
                              : isAnniversaryChat
                              ? 'bg-[#FFFBF4] border-[#E7C995] text-[#4A3835] shadow-[0_4px_14px_-4px_rgba(138,62,72,0.10)]'
                              : 'bg-white border-[#F5E2E8] text-[#4A3E3D] shadow-[0_4px_14px_-4px_rgba(74,62,61,0.06)]'
                          }`}
                        >
                          {renderMessageContent(msg.content, false)}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity pb-1 shrink-0">
                      <span className="text-[0.625rem] text-[#B09E9D] tabular-nums">
                        {formatMessageTime(msg.createdAt)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleTriggerReply(msg)}
                        title="引用回复"
                        aria-label="引用回复这条消息"
                        className="w-5 h-5 rounded-full bg-[#FFF5F7] border border-[#F5DCE4] text-[#9A7880] hover:text-[#FF6584] flex items-center justify-center cursor-pointer"
                      >
                        <CornerUpLeft className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}

        {/* DeepSeek Breathing Typing Bubble */}
        <AnimatePresence>
          {isAiActuallyTyping && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              className="flex items-end justify-start gap-2"
            >
              <div className="w-8 h-8 rounded-full bg-[#EAF4FF] border border-[#CFE2FA] overflow-hidden shrink-0 flex items-center justify-center">
                <DeepSeekAvatarSVG size={32} />
              </div>
              {aiMode === 'speaking' ? (
                <div className="rounded-2xl rounded-bl-[4px] px-4 py-2.5 bg-[#FFF0E6] border border-[#FFD0B5] text-xs text-[#EA580C] flex items-center gap-2 shadow-2xs">
                  <span className="font-medium">小鱼 正在讲话中</span>
                  <span className="inline-flex items-center gap-[3px] h-3.5">
                    <motion.span
                      animate={{ height: ['4px', '14px', '4px'] }}
                      transition={{ repeat: Infinity, duration: 0.6, ease: 'easeInOut' }}
                      className="w-1 bg-[#F97316] rounded-full inline-block"
                    />
                    <motion.span
                      animate={{ height: ['8px', '16px', '6px', '8px'] }}
                      transition={{ repeat: Infinity, duration: 0.5, ease: 'easeInOut', delay: 0.15 }}
                      className="w-1 bg-[#F97316] rounded-full inline-block"
                    />
                    <motion.span
                      animate={{ height: ['4px', '12px', '4px'] }}
                      transition={{ repeat: Infinity, duration: 0.7, ease: 'easeInOut', delay: 0.3 }}
                      className="w-1 bg-[#F97316] rounded-full inline-block"
                    />
                  </span>
                  <span className="text-xs">🎙️</span>
                </div>
              ) : (
                <div className="rounded-2xl rounded-bl-[4px] px-4 py-2.5 bg-[#FFF5F7] border border-[#FAD6E0] text-xs text-[#D84C74] flex items-center gap-1.5 shadow-2xs">
                  <span>小鱼 正在输入中</span>
                  <span className="inline-flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF8A9E] animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF8A9E] animate-bounce [animation-delay:150ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF8A9E] animate-bounce [animation-delay:300ms]" />
                  </span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={messagesEndRef} className="h-2 scroll-mb-48" />
      </section>
    ),
    [
      renderedMessages,
      hiddenOlderCount,
      myRole,
      partnerRole,
      config.partnerAName,
      config.partnerBName,
      config.partnerAAvatar,
      config.partnerBAvatar,
      playingAudioId,
      loadingAudioId,
      showTranscribedText,
      highlightedMsgId,
      isAiActuallyTyping,
      aiMode,
      isNewYearChat,
      isAnniversaryChat,
    ]
  );

  return (
    <div
      ref={chatRootRef}
      className="w-full flex flex-col min-h-[calc(100dvh-160px)] pb-28 relative"
    >
      <div className="creamy-chat-directional-stage flex-1 flex flex-col w-full">
      {/* 1. Floating Trio Chatroom Header Card (Zero backdrop-filter GPU tax during 120Hz scroll) */}
      <div
        className="sticky z-20 w-full"
        style={{ top: 'calc(var(--safe-top, 0px) + 8px)' }}
      >
        <section
          aria-label="三人聊天室顶部栏"
          className={`creamy-chrome-layer w-full rounded-3xl px-4 py-3 border flex items-center ${
            isNewYearChat
              ? 'bg-[#1B1F42]/96 border-[#F0CA7E]/40 shadow-[0_10px_24px_-8px_rgba(4,6,22,0.62)]'
              : isAnniversaryChat
              ? 'bg-[#FFFBF4]/96 border-[#E5C38A] shadow-[0_8px_22px_-8px_rgba(142,41,69,0.14)]'
              : 'bg-[#FFFDF9]/98 border-[#F5E8E0] shadow-[0_6px_20px_-8px_rgba(158,62,81,0.10)]'
          }`}
        >
          {/* Trio Avatar Cluster + Full Room Title & Complete Status */}
          <button
            type="button"
            onClick={() => setIsAiSeatModalOpen(true)}
            aria-label="查看三人聊天室与 小鱼 席位状态"
            className="flex items-center gap-3 flex-1 w-full min-w-0 text-left cursor-pointer group"
          >
            <div className="flex items-center -space-x-2 shrink-0">
              {/* Role A Avatar */}
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  handleMention(config.partnerAName);
                }}
                title={`点击 @${config.partnerAName}`}
                className="relative w-8.5 h-8.5 rounded-full bg-[#FFF5F7] border-2 border-[#FFFDF8] overflow-hidden shadow-2xs cursor-pointer active:scale-95 transition-transform"
              >
                <PartnerAvatarSVG
                  role="A"
                  size={34}
                  avatarUrl={config.partnerAAvatar}
                />
                <span
                  className={`absolute bottom-0 right-0 w-2 h-2 rounded-full border border-white ${
                    isRoleAOnline ? 'bg-[#3BA76D]' : 'bg-[#D6C3C7]'
                  }`}
                />
              </div>

              {/* Role B Avatar */}
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  handleMention(config.partnerBName);
                }}
                title={`点击 @${config.partnerBName}`}
                className="relative w-8.5 h-8.5 rounded-full bg-[#FFF5F7] border-2 border-[#FFFDF8] overflow-hidden shadow-2xs cursor-pointer active:scale-95 transition-transform"
              >
                <PartnerAvatarSVG
                  role="B"
                  size={34}
                  avatarUrl={config.partnerBAvatar}
                />
                <span
                  className={`absolute bottom-0 right-0 w-2 h-2 rounded-full border border-white ${
                    isRoleBOnline ? 'bg-[#3BA76D]' : 'bg-[#D6C3C7]'
                  }`}
                />
              </div>

              {/* 小鱼 3rd Member Avatar */}
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  handleMention('小鱼');
                }}
                title="点击 @小鱼"
                className="relative w-8.5 h-8.5 rounded-full bg-[#EAF4FF] border-2 border-[#FFFDF8] overflow-hidden shadow-2xs group-hover:scale-105 active:scale-95 cursor-pointer transition-transform"
              >
                <DeepSeekAvatarSVG size={34} />
                <span
                  className={`absolute bottom-0 right-0 w-2 h-2 rounded-full border border-white ${
                    !aiConfigured ? 'bg-[#D6C3C7]' : aiOnline ? 'bg-[#5A9CF2]' : 'bg-[#F7C578]'
                  }`}
                />
              </div>
            </div>

            <div className="flex-1 min-w-0 space-y-0.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <h2
                  className={`typo-label-lg truncate ${
                    isNewYearChat ? 'text-[#FFF7EA]' : 'text-[#4A3E3D]'
                  }`}
                >
                  {config.partnerAName} · {config.partnerBName} · 小鱼
                </h2>
              </div>

              <div
                className={`flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[0.6875rem] leading-snug ${
                  isNewYearChat ? 'text-[#C2B9DF]' : 'text-[#8C7B7A]'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      isPartnerOnline
                        ? 'bg-[#3BA76D] ring-2 ring-[#3BA76D]/25'
                        : 'bg-[#D0B4BC]'
                    }`}
                  />
                  <span>
                    {isPartnerOnline ? `${partnerName}在线` : `${partnerName}守候中`}
                  </span>
                </span>
                <span className="text-[#D6C3C7]">·</span>
                <span
                  className={
                    !aiConfigured
                      ? isNewYearChat
                        ? 'text-[#B6AED6]'
                        : 'text-[#8C7B7A]'
                      : aiOnline
                      ? isNewYearChat
                        ? 'text-[#9CC8FF]'
                        : 'text-[#4F7DB3]'
                      : 'text-[#D9822B]'
                  }
                >
                  {!aiConfigured
                    ? '小鱼 待接入'
                    : aiOnline
                    ? '小鱼 已就绪 ♡'
                    : '我正在睡觉觉，稍等一下'}
                </span>
              </div>
            </div>
          </button>
        </section>

        {festival?.active && (
          <div
            data-testid="chat-festival-whisper-bar"
            className={`mt-2 px-3 py-2 rounded-2xl border space-y-2 ${
              isNewYearChat
                ? 'bg-[#181C3E]/96 border-[#F0CA7E]/42 text-[#FFF4DE] shadow-[0_8px_22px_-8px_rgba(4,6,22,0.55)]'
                : isAnniversaryChat
                ? 'bg-gradient-to-r from-[#5E1D31]/95 to-[#7A2740]/95 border-[#EAC57C]/55 text-[#FFF6E8]'
                : 'bg-[#FFF9ED]/96 border-[#EED7B2] text-[#7D5124]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-[0.6875rem]">
              <span className="truncate font-medium">
                {festival.navCrest} {festival.chatHint}
              </span>
              <button
                type="button"
                onClick={() => {
                  playCandyChimeSound();
                  triggerHaptic(10);
                  onTriggerFestivalBurst?.();
                }}
                className={`px-2.5 py-0.5 rounded-full text-[0.625rem] font-bold shrink-0 cursor-pointer active:scale-95 transition-transform border ${
                  isNewYearChat || isAnniversaryChat
                    ? 'bg-gradient-to-r from-[#F6CA70] to-[#E69454] border-[#FFE4A8] text-[#1D1528]'
                    : 'bg-[#FFEAC6] border-[#E5B869] text-[#7A481B]'
                }`}
              >
                {festival.actionLabel}
              </button>
            </div>
            {/* One-Tap Festival Blessing Firework Triggers */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {festival.quickBlessings.map((blessing) => (
                <button
                  key={blessing}
                  type="button"
                  disabled={isSending}
                  onClick={() => void handleQuickSendBlessing(blessing)}
                  className={`px-2.5 py-1 rounded-full text-[0.625rem] font-medium whitespace-nowrap shrink-0 border cursor-pointer active:scale-95 transition-transform ${
                    isNewYearChat || isAnniversaryChat
                      ? 'bg-[#FFF3D6]/12 hover:bg-[#FFF3D6]/20 border-[#F2CA7E]/38 text-[#FCE2AC]'
                      : 'bg-[#FFFDF8] hover:bg-[#FFF0DA] border-[#EBD2A8] text-[#7E4B20]'
                  }`}
                >
                  {blessing}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 2. Memoized Trio Messages Stream (0ms Re-render Cost During Typing/Voice Recording) */}
      {memoizedMessagesStream}
      </div>

      {/* 3. Clean Floating Input Pill — Positioned Strictly Above LiquidGlassNav (Zero Overlap) */}
      {isActive && (
        <footer
          style={{
            bottom: keyboardOpen
              ? '8px'
              : 'calc(98px + env(safe-area-inset-bottom, 0px))',
          }}
          className="fixed left-1/2 -translate-x-1/2 w-full max-w-[430px] z-30 px-4 min-[500px]:px-6 pointer-events-none creamy-fade-enter transition-[bottom] duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] space-y-1.5"
        >
          {/* Compact Floating AI Companion Status Pill (only shown when active) */}
          <AnimatePresence>
            {summonAi && !isRecordingVoice && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                className="pointer-events-auto flex items-center"
              >
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(6);
                    setSummonAi(false);
                    setDraft((d) => d.replace(/^@小鱼\s*/, ''));
                  }}
                  className="ml-1 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FFFDF9] border border-[#FFADC5] text-[0.6875rem] font-medium text-[#D84C74] shadow-2xs cursor-pointer active:scale-95 transition-transform"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FF6584] shrink-0" />
                  <span>小鱼陪伴中 · 轻触退出</span>
                  <X className="w-3 h-3 opacity-75" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Removable Quote Reply Banner */}
          <AnimatePresence>
            {replyingTo && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                className="pointer-events-auto mx-1 px-3 py-1.5 rounded-2xl bg-[#FFFDF9] border border-[#F3DCE2] shadow-sm flex items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-1.5 min-w-0 text-[#7A5D63]">
                  <CornerUpLeft className="w-3.5 h-3.5 text-[#FF6584] shrink-0" />
                  <span className="font-semibold text-[#9E3E51] shrink-0">
                    回复 {replyingTo.senderName}：
                  </span>
                  <span className="truncate">{replyingTo.preview}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setReplyingTo(null)}
                  aria-label="取消引用回复"
                  className="w-5 h-5 rounded-full bg-[#FFF0F4] text-[#9E3E51] flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <div
            className={`pointer-events-auto creamy-chrome-layer rounded-full p-1.5 border flex items-center gap-1.5 ${
              isNewYearChat
                ? 'bg-[#1A1E42]/96 border-[#F0CA7E]/42 shadow-[0_12px_28px_-6px_rgba(4,6,22,0.68)]'
                : 'bg-[#FFFDF9] border-[#F5DCE4] shadow-[0_8px_22px_-8px_rgba(158,62,81,0.14)]'
            }`}
          >
            {/* Hidden Photo & Fallback Audio Inputs */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleSelectPhoto}
            />
            <input
              ref={audioFileInputRef}
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={handlePickAudioFile}
            />

            {isRecordingVoice ? (
              <div className="flex-1 flex items-center justify-between gap-2 px-2 py-0.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FF4D6D] animate-pulse shrink-0" />
                  <span className="text-xs font-semibold text-[#9E3E51] tabular-nums whitespace-nowrap">
                    录制中 {formatVoiceDuration(recordElapsedSec)} /{' '}
                    {formatVoiceDuration(MAX_VOICE_STICKER_SECONDS)}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleCancelVoiceRecord}
                    className="h-8 px-3 rounded-full bg-[#F8ECEA] text-[#7A6968] text-xs font-medium cursor-pointer active:scale-95 transition-transform"
                  >
                    取消
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleFinishVoiceRecord()}
                    className="h-8 px-3.5 rounded-full bg-gradient-to-r from-[#FF8A9E] to-[#FF6B8B] text-white text-xs font-semibold shadow-xs cursor-pointer active:scale-95 transition-transform"
                  >
                    发送语音
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Compact Circular AI Companion Toggle */}
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(8);
                    setSummonAi((prev) => {
                      const next = !prev;
                      if (!next) {
                        setDraft((d) => d.replace(/^@小鱼\s*/, ''));
                      }
                      return next;
                    });
                  }}
                  title={
                    summonAi
                      ? '已开启小鱼陪伴：点击退出'
                      : '点击和她说话：开启后消息将持续由小鱼回复'
                  }
                  aria-pressed={summonAi}
                  aria-label={summonAi ? '小鱼正在倾听中，点击退出' : '点击和小鱼说话'}
                  className={`relative w-9 h-9 rounded-full border flex items-center justify-center shrink-0 active:scale-95 transition-[transform,background-color,border-color,box-shadow] duration-150 cursor-pointer ${
                    summonAi
                      ? 'bg-[#FFE8EF] border-[#FF9EB9] ring-2 ring-[#FF8A9E]/30 shadow-2xs'
                      : 'bg-[#F3F8FF] border-[#DCE9F9] hover:border-[#B6D3F6]'
                  }`}
                >
                  <span className="w-6 h-6 rounded-full overflow-hidden flex items-center justify-center">
                    <DeepSeekAvatarSVG size={24} />
                  </span>
                  {summonAi && (
                    <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#FF6584] ring-2 ring-[#FFFDF8] animate-pulse" />
                  )}
                </button>

                {/* Spacious Message Input */}
                <input
                  ref={textInputRef}
                  type="text"
                  value={draft}
                  onChange={(e) => {
                    const val = e.target.value;
                    setDraft(val);
                    if (val.includes('@小鱼') && !summonAi) {
                      setSummonAi(true);
                    }
                  }}
                  onKeyDown={handleKeyDown}
                  disabled={isSending}
                  placeholder={
                    summonAi
                      ? '和小鱼说点什么...'
                      : '在三人小窝说点什么...'
                  }
                  className={`flex-1 min-w-0 bg-transparent px-2 py-1.5 text-sm focus:outline-none ${
                    isNewYearChat
                      ? 'text-[#FFF7EA] placeholder-[#9E96BD]'
                      : 'text-[#4A3E3D] placeholder-[#B5A1A5]'
                  }`}
                />

                {draft.trim().length > 0 ? (
                  /* Send Button (replaces media tools while typing for extra input width) */
                  <button
                    type="button"
                    onClick={handleSendText}
                    disabled={isSending}
                    aria-label="发送消息"
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-[transform,background-color,color] duration-150 ${
                      !isSending
                        ? isNewYearChat
                          ? 'bg-gradient-to-r from-[#F6CA70] to-[#E58A56] text-[#1D1322] active:scale-90 cursor-pointer shadow-[0_4px_14px_rgba(244,186,94,0.42)]'
                          : 'bg-gradient-to-r from-[#FF8A9E] to-[#FF6B8B] text-white active:scale-90 cursor-pointer shadow-[0_4px_12px_rgba(255,107,139,0.35)]'
                        : 'bg-[#F5EAE4] text-[#C4B2B5] cursor-not-allowed'
                    }`}
                  >
                    <Send className="w-4 h-4 ml-0.5" />
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 shrink-0">
                    {/* Voice Record Button */}
                    <button
                      type="button"
                      onClick={() => void handleStartVoiceRecord()}
                      disabled={isSending}
                      title="发送语音条（最长30秒）"
                      aria-label="录制并发送语音"
                      className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 active:scale-95 transition-[transform,color] duration-150 cursor-pointer ${
                        isNewYearChat
                          ? 'bg-[#23274D] border-[#F0CA7E]/36 text-[#FCE0A6] hover:text-white'
                          : 'bg-[#FFF5F7] border-[#F5DCE4] text-[#8C7B7A] hover:text-[#FF6584]'
                      }`}
                    >
                      <Mic className="w-4 h-4" />
                    </button>

                    {/* Photo Button */}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isSending}
                      title="发送相片"
                      aria-label="发送相片"
                      className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 active:scale-95 transition-[transform,color] duration-150 cursor-pointer ${
                        isNewYearChat
                          ? 'bg-[#23274D] border-[#F0CA7E]/36 text-[#FCE0A6] hover:text-white'
                          : 'bg-[#FFF5F7] border-[#F5DCE4] text-[#8C7B7A] hover:text-[#FF8A9E]'
                      }`}
                    >
                      <Camera className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </footer>
      )}

      {/* 4. DeepSeek 3rd-Member Seat Info Modal */}
      <AnimatePresence>
        {isAiSeatModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsAiSeatModalOpen(false)}
            className="fixed inset-0 z-50 bg-[#4A3E3D]/45 flex items-center justify-center p-5"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[340px] rounded-3xl bg-[#FFFDF8] border border-[#F5E8E0] p-6 shadow-xl space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#EAF4FF] border border-[#CFE2FA] flex items-center justify-center overflow-hidden shrink-0">
                    <DeepSeekAvatarSVG size={48} />
                  </div>
                  <div>
                    <h3 className="typo-headline-sm text-[#4A3E3D]">
                      小鱼 专属席位
                    </h3>
                    <p className="text-xs text-[#4F7DB3] font-medium">
                      {!aiConfigured
                        ? '席位已就绪 · 待接入'
                        : aiOnline
                        ? '已连接云端模型 · 随时温暖陪聊'
                        : '我正在睡觉觉，稍等一下 · 云电脑苏醒中'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsAiSeatModalOpen(false)}
                  aria-label="关闭弹窗"
                  className="w-7 h-7 rounded-full bg-[#FFF5F7] text-[#8C7B7A] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-2xl bg-[#F6FAFF] border border-[#DCE9F9] p-3.5 space-y-2 text-xs text-[#4A5562] leading-relaxed">
                <p>
                  <strong className="text-[#2E5B88]">三人同频聊天室：</strong>
                  这里由 <strong>{config.partnerAName}</strong>、
                  <strong>{config.partnerBName}</strong> 与小妹妹{' '}
                  <strong>小鱼</strong> 共同组成。
                </p>
                <p>
                  <strong className="text-[#2E5B88]">持续陪伴与倾听：</strong>
                  点击输入框左侧的{' '}
                  <span className="px-1.5 py-0.5 rounded-full bg-[#FFE8EF] text-[#D84C74] font-semibold">
                    和她说话
                  </span>{' '}
                  即可开启持续陪伴，后续消息小鱼都会一起聊天，直到再次点击关闭。
                </p>
                <p>
                  <strong className="text-[#2E5B88]">仿生记忆星图与少女音色：</strong>
                  具备分层记忆、情绪共鸣与遗忘曲线联想机制，支持点击播放少女语音，所有共同回忆都凝结在实时星海中 ♡
                </p>
              </div>

              <div className="space-y-2.5">
                {onOpenStarMap && (
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(10);
                      setIsAiSeatModalOpen(false);
                      onOpenStarMap();
                    }}
                    className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-[#2D2052] via-[#3F2A6E] to-[#573688] text-[#FFF9EB] text-sm font-semibold flex items-center justify-center gap-2 shadow-[0_8px_20px_-6px_rgba(45,32,82,0.45)] active:scale-97 transition-transform cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-[#FFE28A]" />
                    <span>展开小鱼记忆星图</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setIsAiSeatModalOpen(false)}
                  className="w-full py-2.5 btn-love-primary cursor-pointer"
                >
                  知道啦 ♡
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5. Full Photo Preview Modal */}
      <AnimatePresence>
        {previewPhotoUrl && (
          <motion.div
            key="chat-photo-preview-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.17, ease: 'easeOut' }}
            onClick={() => setPreviewPhotoUrl(null)}
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.91, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-sm w-full bg-[#FFFDF9] rounded-3xl p-3 shadow-2xl border border-[#F5DCE4] space-y-3"
            >
              <div className="flex items-center justify-between px-2 pt-1">
                <span className="text-xs font-semibold text-[#9E3E51]">
                  聊天相片预览 ♡
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    data-testid="chat-preview-save-btn"
                    disabled={isSavingPreview}
                    onClick={async () => {
                      if (!previewPhotoUrl || isSavingPreview) return;
                      setIsSavingPreview(true);
                      triggerHaptic(10);
                      playStampPressSound();
                      try {
                        const outcome = await exportRawPhotoUrl({
                          resolvedUrl: previewPhotoUrl,
                          title: '聊天回忆照片',
                        });
                        if (!outcome.cancelled) {
                          window.dispatchEvent(
                            new CustomEvent('creamy-toast', {
                              detail: outcome.message,
                            })
                          );
                        }
                      } catch (err) {
                        window.dispatchEvent(
                          new CustomEvent('creamy-toast', {
                            detail:
                              err instanceof Error
                                ? err.message
                                : '保存图片失败，请重试',
                          })
                        );
                      } finally {
                        setIsSavingPreview(false);
                      }
                    }}
                    className="px-2.5 h-7 rounded-full bg-[#FFF0F4] border border-[#F3DCE2] text-[0.6875rem] font-semibold text-[#9E3E51] inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 active:scale-95 transition-transform"
                  >
                    {isSavingPreview ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    <span>{isSavingPreview ? '保存中' : '保存'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewPhotoUrl(null)}
                    aria-label="关闭图片预览"
                    className="w-7 h-7 rounded-full bg-[#FFF0F4] text-[#9E3E51] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="rounded-2xl overflow-hidden max-h-[75vh] flex items-center justify-center bg-black/5">
                <img
                  src={previewPhotoUrl}
                  alt="照片大图预览"
                  className="max-h-[75vh] w-auto object-contain"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* 6. Long-Press Quick Action Sheet (Quote Reply & Copy) */}
      <AnimatePresence>
        {actionMenuMsg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActionMenuMsg(null)}
            className="fixed inset-0 z-50 bg-[#4A3E3D]/36 flex items-end justify-center pb-28 px-5"
          >
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.16 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[340px] rounded-3xl bg-[#FFFDF9] border border-[#F3DCE2] p-3.5 shadow-xl space-y-2.5"
            >
              {(() => {
                const quote = buildChatReplyQuote(actionMenuMsg, config);
                const canCopy =
                  actionMenuMsg.type !== 'image' &&
                  actionMenuMsg.type !== 'audio' &&
                  Boolean(actionMenuMsg.content?.trim());
                return (
                  <>
                    <div className="px-2.5 py-1.5 rounded-2xl bg-[#FFF6F8] border border-[#F5E2E8] text-xs text-[#7A5D63]">
                      <span className="font-semibold text-[#9E3E51]">
                        {quote.senderName}：
                      </span>
                      <span className="break-words">{quote.preview}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleTriggerReply(actionMenuMsg)}
                        className="py-2.5 px-3 rounded-2xl bg-[#FFF0F4] border border-[#F5D2DC] text-xs font-semibold text-[#9E3E51] flex items-center justify-center gap-1.5 cursor-pointer active:scale-96 transition-transform"
                      >
                        <CornerUpLeft className="w-3.5 h-3.5" />
                        <span>引用回复</span>
                      </button>

                      {canCopy ? (
                        <button
                          type="button"
                          onClick={() => void handleCopyMessageText(actionMenuMsg)}
                          className="py-2.5 px-3 rounded-2xl bg-white border border-[#F0E0DA] text-xs font-semibold text-[#5C4948] flex items-center justify-center gap-1.5 cursor-pointer active:scale-96 transition-transform"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>复制文字</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setActionMenuMsg(null)}
                          className="py-2.5 px-3 rounded-2xl bg-white border border-[#F0E0DA] text-xs font-medium text-[#8C7B7A] flex items-center justify-center cursor-pointer active:scale-96 transition-transform"
                        >
                          关闭
                        </button>
                      )}
                    </div>
                  </>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});
