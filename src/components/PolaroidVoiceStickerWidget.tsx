import React, { useEffect, useRef, useState } from 'react';
import {
  Disc3,
  Loader2,
  Mic,
  Pause,
  Play,
  Square,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { resolveMediaUrl, uploadAudioApi } from '../utils/cloudSync';
import {
  formatVoiceDuration,
  MAX_VOICE_STICKER_SECONDS,
  readAudioFileAsVoiceSticker,
  startVoiceStickerRecording,
  VoiceRecordingController,
} from '../utils/creamyVoiceRecorder';
import { playStampPressSound, triggerHaptic } from '../utils/creamySoundAndPhoto';

interface PolaroidVoiceStickerWidgetProps {
  resetKey?: string;
  voiceUrl?: string;
  durationSec?: number;
  authorName?: string;
  myAuthorName?: string;
  editable?: boolean;
  compactEmptyPrompt?: boolean;
  onChangeVoiceSticker?: (next: {
    voiceStickerUrl?: string;
    voiceStickerDurationSec?: number;
    voiceStickerAuthor?: string;
  }) => void;
}

export const PolaroidVoiceStickerWidget: React.FC<PolaroidVoiceStickerWidgetProps> = ({
  resetKey,
  voiceUrl,
  durationSec = 10,
  authorName,
  myAuthorName,
  editable = false,
  compactEmptyPrompt = false,
  onChangeVoiceSticker,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playedSec, setPlayedSec] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordElapsedSec, setRecordElapsedSec] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showStudio, setShowStudio] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recorderRef = useRef<VoiceRecordingController | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    const onAudioFocus = (evt: Event) => {
      const detail = (evt as CustomEvent<{ source?: string }>).detail;
      if (detail?.source && detail.source !== 'voice-sticker') {
        if (audioRef.current && !audioRef.current.paused) {
          audioRef.current.pause();
          setIsPlaying(false);
        }
      }
    };
    window.addEventListener('creamy-audio-focus', onAudioFocus);
    return () => {
      mountedRef.current = false;
      window.removeEventListener('creamy-audio-focus', onAudioFocus);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
      if (recorderRef.current) {
        recorderRef.current.cancel();
        recorderRef.current = null;
      }
    };
  }, []);

  // Stop playback/recording cleanly when switching Polaroids
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    if (recorderRef.current) {
      recorderRef.current.cancel();
      recorderRef.current = null;
    }
    setIsPlaying(false);
    setPlayedSec(0);
    setIsRecording(false);
    setRecordElapsedSec(0);
    setErrorMsg('');
    setShowStudio(false);
  }, [resetKey]);

  const stopPlayback = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setPlayedSec(0);
  };

  const commitRecordedAudio = async (dataUrl: string, sec: number) => {
    if (!mountedRef.current) return;
    setIsUploading(true);
    setErrorMsg('');
    try {
      const remoteUrl = await uploadAudioApi(dataUrl);
      if (!mountedRef.current) return;
      onChangeVoiceSticker?.({
        voiceStickerUrl: remoteUrl || dataUrl,
        voiceStickerDurationSec: sec,
        voiceStickerAuthor: myAuthorName || authorName,
      });
      setShowStudio(false);
      window.dispatchEvent(
        new CustomEvent('creamy-toast', {
          detail: '语音贴纸已贴到拍立得上 🎙️♡',
        })
      );
    } finally {
      if (mountedRef.current) {
        setIsUploading(false);
      }
    }
  };

  const handleTogglePlay = async () => {
    if (!voiceUrl) return;
    triggerHaptic(8);
    if (isPlaying && audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      return;
    }

    const src = resolveMediaUrl(voiceUrl);
    if (!audioRef.current || audioRef.current.dataset.rawSrc !== voiceUrl) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
      const audio = new Audio(src);
      audio.dataset.rawSrc = voiceUrl;
      audio.ontimeupdate = () => {
        if (mountedRef.current) {
          setPlayedSec(Math.floor(audio.currentTime || 0));
        }
      };
      audio.onended = () => {
        if (mountedRef.current) {
          setIsPlaying(false);
          setPlayedSec(0);
        }
      };
      audio.onerror = () => {
        if (mountedRef.current) {
          setIsPlaying(false);
          setErrorMsg('这段语音暂时无法播放，请检查网络后再试');
        }
      };
      audioRef.current = audio;
    }

    try {
      setErrorMsg('');
      window.dispatchEvent(
        new CustomEvent('creamy-audio-focus', {
          detail: { source: 'voice-sticker' },
        })
      );
      await audioRef.current.play();
      if (mountedRef.current) setIsPlaying(true);
    } catch {
      if (mountedRef.current) {
        setIsPlaying(false);
        setErrorMsg('播放语音失败，请轻点重试');
      }
    }
  };

  const handleStartRecord = async () => {
    if (isRecording || isUploading) return;
    stopPlayback();
    setErrorMsg('');
    triggerHaptic(12);
    try {
      const ctl = await startVoiceStickerRecording({
        onTick: (sec) => {
          if (mountedRef.current) setRecordElapsedSec(sec);
        },
        onAutoStop: (result) => {
          if (!mountedRef.current) return;
          recorderRef.current = null;
          setIsRecording(false);
          void commitRecordedAudio(result.dataUrl, result.durationSec);
        },
        onError: (err) => {
          if (!mountedRef.current) return;
          recorderRef.current = null;
          setIsRecording(false);
          setErrorMsg(err.message || '录音失败');
        },
      });
      recorderRef.current = ctl;
      setRecordElapsedSec(0);
      setIsRecording(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '无法开启麦克风');
    }
  };

  const handleStopRecord = async () => {
    const ctl = recorderRef.current;
    if (!ctl) return;
    recorderRef.current = null;
    setIsRecording(false);
    setIsUploading(true);
    setErrorMsg('');
    triggerHaptic(10);
    playStampPressSound();
    try {
      const result = await ctl.stop();
      await commitRecordedAudio(result.dataUrl, result.durationSec);
    } catch (err) {
      if (err instanceof Error && err.message === 'CANCELLED') return;
      setErrorMsg(err instanceof Error ? err.message : '保存录音失败');
    } finally {
      if (mountedRef.current) {
        setIsUploading(false);
      }
    }
  };

  const handleCancelRecord = () => {
    const ctl = recorderRef.current;
    recorderRef.current = null;
    setIsRecording(false);
    setRecordElapsedSec(0);
    ctl?.cancel();
  };

  const handlePickAudioFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    stopPlayback();
    setErrorMsg('');
    setIsUploading(true);
    try {
      const { dataUrl, durationSec: parsedSec } =
        await readAudioFileAsVoiceSticker(file);
      await commitRecordedAudio(dataUrl, parsedSec);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '读取音频文件失败');
      setIsUploading(false);
    }
  };

  if (!voiceUrl && !editable) {
    return null;
  }

  const totalSec = Math.max(1, Math.min(MAX_VOICE_STICKER_SECONDS, durationSec || 10));
  const progressPct = isPlaying
    ? Math.min(100, Math.round((playedSec / totalSec) * 100))
    : 0;

  return (
    <div className="space-y-2" data-testid="polaroid-voice-sticker">
      <input
        ref={audioInputRef}
        type="file"
        accept="audio/*"
        onChange={handlePickAudioFile}
        className="hidden"
      />

      {/* Active Voice Sticker Player Card */}
      {voiceUrl && !isRecording && (
        <div className="rounded-2xl bg-gradient-to-r from-[#FFF6F8] to-[#FFF9EE] border border-[#F3DCE2] px-3 py-2.5 flex items-center gap-2.5 shadow-2xs">
          <button
            type="button"
            data-testid="voice-sticker-play-btn"
            onClick={() => void handleTogglePlay()}
            aria-label={isPlaying ? '暂停语音贴纸' : '播放语音贴纸'}
            className="w-8 h-8 rounded-full bg-[#FF6584] text-white flex items-center justify-center shrink-0 shadow-xs cursor-pointer active:scale-92 transition-transform"
          >
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5 fill-white" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
            )}
          </button>

          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center justify-between gap-2 text-[0.6875rem]">
              <span className="font-semibold text-[#8E4356] truncate inline-flex items-center gap-1">
                <Disc3
                  className={`w-3 h-3 text-[#FF7B92] shrink-0 ${
                    isPlaying ? 'animate-spin' : ''
                  }`}
                />
                {authorName ? `${authorName} 的留声贴纸` : '拍立得留声贴纸'}
              </span>
              <span className="text-[#9A8987] tabular-nums shrink-0">
                {isPlaying
                  ? `${formatVoiceDuration(playedSec)} / ${formatVoiceDuration(totalSec)}`
                  : formatVoiceDuration(totalSec)}
              </span>
            </div>

            <div className="h-1.5 rounded-full bg-[#F5E4E8] overflow-hidden">
              <div
                style={{ width: `${Math.max(isPlaying ? 6 : 0, progressPct)}%` }}
                className="h-full rounded-full bg-gradient-to-r from-[#FF8A9E] to-[#FF6584] transition-all duration-300"
              />
            </div>
          </div>

          {editable && (
            <button
              type="button"
              data-testid="voice-sticker-remove-btn"
              onClick={() => {
                stopPlayback();
                triggerHaptic(8);
                onChangeVoiceSticker?.({
                  voiceStickerUrl: undefined,
                  voiceStickerDurationSec: undefined,
                  voiceStickerAuthor: undefined,
                });
              }}
              aria-label="移除语音贴纸"
              className="w-7 h-7 rounded-full bg-white/80 border border-[#F2DCE2] text-[#9A8987] hover:text-[#BA1A1A] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Compact prompt toggle in detail view when empty & editable */}
      {editable && !voiceUrl && compactEmptyPrompt && !showStudio && !isRecording && (
        <button
          type="button"
          data-testid="voice-sticker-open-studio-btn"
          onClick={() => {
            triggerHaptic(8);
            setShowStudio(true);
          }}
          className="w-full py-2 px-3 rounded-2xl border border-dashed border-[#F2C6D0] bg-[#FFF8FA] text-[0.6875rem] font-medium text-[#9E3E51] inline-flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#FFF0F4] transition-colors"
        >
          <Mic className="w-3.5 h-3.5 text-[#FF6584]" />
          <span>贴一张 10~30 秒语音贴纸，留住此刻声音 ♡</span>
        </button>
      )}

      {/* Recording / Upload Studio Controls */}
      {editable && (showStudio || !compactEmptyPrompt || isRecording || Boolean(voiceUrl)) && (
        <>
          {isRecording ? (
            <div className="rounded-2xl bg-[#FFF2F5] border border-[#FF9EB0] px-3 py-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FF4D6D] animate-ping shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#9E3E51]">
                    录音中 {formatVoiceDuration(recordElapsedSec)} /{' '}
                    {formatVoiceDuration(MAX_VOICE_STICKER_SECONDS)}
                  </p>
                  <p className="text-[0.625rem] text-[#A8828B]">满 30 秒自动封存 ♡</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleCancelRecord}
                  className="px-2.5 py-1.5 rounded-xl bg-white border border-[#F2DCE2] text-[0.6875rem] text-[#7A6867] inline-flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                  <span>取消</span>
                </button>
                <button
                  type="button"
                  data-testid="voice-sticker-stop-btn"
                  onClick={() => void handleStopRecord()}
                  className="px-3 py-1.5 rounded-xl bg-[#FF6584] text-white text-[0.6875rem] font-semibold inline-flex items-center gap-1 cursor-pointer shadow-xs"
                >
                  <Square className="w-3 h-3 fill-white" />
                  <span>完成</span>
                </button>
              </div>
            </div>
          ) : (
            (showStudio || !compactEmptyPrompt) && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-testid="voice-sticker-record-btn"
                  disabled={isUploading}
                  onClick={() => void handleStartRecord()}
                  className="flex-1 py-2 px-3 rounded-xl bg-[#FFF5F7] border border-[#F3C8D4] text-xs font-medium text-[#9E3E51] inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-55 hover:bg-[#FFEBF0] transition-colors"
                >
                  {isUploading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FF6584]" />
                  ) : (
                    <Mic className="w-3.5 h-3.5 text-[#FF6584]" />
                  )}
                  <span>
                    {isUploading
                      ? '正在上传语音…'
                      : voiceUrl
                        ? '重新录制（≤30秒）'
                        : '录制语音（≤30秒）'}
                  </span>
                </button>

                <button
                  type="button"
                  data-testid="voice-sticker-upload-btn"
                  disabled={isUploading}
                  onClick={() => audioInputRef.current?.click()}
                  className="py-2 px-3 rounded-xl bg-white border border-[#F0DCE2] text-xs font-medium text-[#7A5D63] inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-55 hover:bg-[#FFFDF8] transition-colors shrink-0"
                >
                  <Upload className="w-3.5 h-3.5 text-[#FF8A9E]" />
                  <span>传音频</span>
                </button>
              </div>
            )
          )}
        </>
      )}

      {errorMsg && (
        <p className="text-[0.6875rem] text-[#C94865] leading-relaxed px-1">
          {errorMsg}
        </p>
      )}
    </div>
  );
};
