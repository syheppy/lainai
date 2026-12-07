import {
  cancelVoiceRecordingNative,
  isNativeApp,
  startVoiceRecordingNative,
  stopVoiceRecordingNative,
} from './nativeBridge';

export const MAX_VOICE_STICKER_SECONDS = 30;
export const MAX_VOICE_FILE_BYTES = 4 * 1024 * 1024;
export const DEFAULT_MP3_KBPS = 128;
export const MIN_VOICE_PEAK_AMPLITUDE = 0.00025;

const MP3_FRAME_SAMPLES = 1152;

const RECORDING_MIME_CANDIDATES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/mp4',
  'audio/ogg;codecs=opus',
  'audio/ogg',
];

const AUDIO_EXT_RE = /\.(webm|m4a|mp4|mp3|wav|ogg|aac)$/i;

export function clampVoiceDurationSec(rawSeconds: number): number {
  if (!Number.isFinite(rawSeconds) || rawSeconds <= 0) return 1;
  return Math.max(1, Math.min(MAX_VOICE_STICKER_SECONDS, Math.round(rawSeconds)));
}

export function formatVoiceDuration(seconds: number): string {
  const safe = Math.max(0, Math.min(999, Math.floor(Number.isFinite(seconds) ? seconds : 0)));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function pickSupportedRecordingMime(
  isTypeSupported?: (mime: string) => boolean
): string {
  if (!isTypeSupported) return '';
  for (const mime of RECORDING_MIME_CANDIDATES) {
    try {
      if (isTypeSupported(mime)) return mime;
    } catch {
      // ignore invalid probe
    }
  }
  return '';
}

export function validateAudioFileForSticker(file: {
  size: number;
  type?: string;
  name?: string;
}): string | null {
  if (!file || file.size <= 0) {
    return '请选择有效的音频文件';
  }
  if (file.size > MAX_VOICE_FILE_BYTES) {
    return '语音文件请控制在 4MB 以内（建议 10~30 秒）♡';
  }
  const mime = (file.type || '').toLowerCase();
  const hasAudioMime = mime.startsWith('audio/');
  const hasAudioExt = Boolean(file.name && AUDIO_EXT_RE.test(file.name));
  if (!hasAudioMime && !hasAudioExt) {
    return '仅支持 m4a / mp3 / wav / webm / ogg 音频文件';
  }
  return null;
}

export function inferAudioMimeFromName(fileName: string, fallbackMime = ''): string {
  const cleaned = String(fallbackMime || '')
    .split(';')[0]
    .trim()
    .toLowerCase();
  if (
    cleaned &&
    cleaned.startsWith('audio/') &&
    cleaned !== 'audio/mp3'
  ) {
    return cleaned === 'audio/m4a' || cleaned === 'audio/x-m4a' ? 'audio/mp4' : cleaned;
  }
  if (cleaned === 'audio/mp3' || cleaned === 'audio/x-mpeg') {
    return 'audio/mpeg';
  }
  const lower = String(fileName || '').trim().toLowerCase();
  if (lower.endsWith('.mp3') || lower.endsWith('.mpeg')) return 'audio/mpeg';
  if (lower.endsWith('.m4a') || lower.endsWith('.mp4')) return 'audio/mp4';
  if (lower.endsWith('.aac')) return 'audio/aac';
  if (lower.endsWith('.wav')) return 'audio/wav';
  if (lower.endsWith('.ogg') || lower.endsWith('.oga')) return 'audio/ogg';
  if (lower.endsWith('.webm')) return 'audio/webm';
  return 'audio/mpeg';
}

export function computePeakAmplitude(channels: Float32Array[]): number {
  let peak = 0;
  for (const ch of channels) {
    if (!ch || ch.length === 0) continue;
    for (let i = 0; i < ch.length; i++) {
      const s = ch[i];
      if (!Number.isFinite(s)) continue;
      const abs = s < 0 ? -s : s;
      if (abs > peak) peak = abs;
    }
  }
  return peak;
}

export function normalizeVoiceChannels(
  channels: Float32Array[],
  opts?: {
    triggerBelowPeak?: number;
    targetPeak?: number;
    maxGain?: number;
    maxAllowedPeak?: number;
  }
): Float32Array[] {
  const triggerBelow = opts?.triggerBelowPeak ?? 0.18;
  const targetPeak = opts?.targetPeak ?? 0.55;
  const maxGain = opts?.maxGain ?? 4.0;
  const maxAllowed = opts?.maxAllowedPeak ?? 0.92;

  const peak = computePeakAmplitude(channels);
  if (peak < MIN_VOICE_PEAK_AMPLITUDE || peak >= triggerBelow) {
    return channels.map((ch) => new Float32Array(ch));
  }

  const rawGain = Math.min(maxGain, targetPeak / peak);
  const effectiveMaxGain = peak * rawGain > maxAllowed ? maxAllowed / peak : rawGain;
  const gain = Math.max(1, effectiveMaxGain);

  return channels.map((ch) => {
    const out = new Float32Array(ch.length);
    for (let i = 0; i < ch.length; i++) {
      const scaled = ch[i] * gain;
      out[i] = scaled > maxAllowed ? maxAllowed : scaled < -maxAllowed ? -maxAllowed : scaled;
    }
    return out;
  });
}

function readAsciiTag(bytes: Uint8Array, start: number, len: number): string {
  let s = '';
  for (let i = 0; i < len && start + i < bytes.length; i++) {
    s += String.fromCharCode(bytes[start + i]);
  }
  return s;
}

function base64ToBytes(base64: string): Uint8Array {
  const clean = String(base64 || '').replace(/^data:[^;]+;base64,/, '').trim();
  if (!clean) return new Uint8Array(0);
  if (typeof atob === 'function') {
    const binary = atob(clean);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      out[i] = binary.charCodeAt(i);
    }
    return out;
  }
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(clean, 'base64'));
  }
  throw new Error('当前运行环境不支持 Base64 音频解码');
}

export function bytesToBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64');
  }
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

export function decodeWavBase64ToFloat32(wavBase64: string): {
  sampleRate: number;
  channels: Float32Array[];
  durationSec: number;
} {
  const bytes = base64ToBytes(wavBase64);
  if (bytes.byteLength < 44) {
    throw new Error('录音 WAV 数据无效或过短');
  }
  if (readAsciiTag(bytes, 0, 4) !== 'RIFF' || readAsciiTag(bytes, 8, 4) !== 'WAVE') {
    throw new Error('录音 WAV 文件头损坏');
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let audioFormat = 0;
  let numChannels = 0;
  let sampleRate = 0;
  let bitsPerSample = 0;
  let dataOffset = -1;
  let dataByteLen = 0;

  let offset = 12;
  while (offset + 8 <= view.byteLength) {
    const chunkId = readAsciiTag(bytes, offset, 4);
    const chunkSize = view.getUint32(offset + 4, true);
    const chunkDataStart = offset + 8;
    if (chunkId === 'fmt ' && chunkDataStart + 16 <= view.byteLength) {
      audioFormat = view.getUint16(chunkDataStart, true);
      numChannels = view.getUint16(chunkDataStart + 2, true);
      sampleRate = view.getUint32(chunkDataStart + 4, true);
      bitsPerSample = view.getUint16(chunkDataStart + 14, true);
    } else if (chunkId === 'data' && chunkDataStart <= view.byteLength) {
      dataOffset = chunkDataStart;
      dataByteLen = Math.min(chunkSize, view.byteLength - chunkDataStart);
    }
    const nextOffset = chunkDataStart + chunkSize + (chunkSize & 1);
    if (nextOffset <= offset) break;
    offset = nextOffset;
  }

  if (
    !sampleRate ||
    numChannels < 1 ||
    numChannels > 8 ||
    dataOffset < 0 ||
    dataByteLen <= 0
  ) {
    throw new Error('录音 WAV 音频格式异常');
  }

  const bytesPerSample = Math.floor(bitsPerSample / 8);
  const blockAlign = bytesPerSample * numChannels;
  if (blockAlign <= 0) {
    throw new Error('录音 WAV 位深不受支持');
  }

  const frameCount = Math.floor(dataByteLen / blockAlign);
  const channels: Float32Array[] = Array.from(
    { length: numChannels },
    () => new Float32Array(frameCount)
  );

  for (let f = 0; f < frameCount; f++) {
    const frameBytePos = dataOffset + f * blockAlign;
    for (let ch = 0; ch < numChannels; ch++) {
      const samplePos = frameBytePos + ch * bytesPerSample;
      let val = 0;
      if (audioFormat === 1 && bitsPerSample === 16) {
        val = view.getInt16(samplePos, true) / 32768;
      } else if (audioFormat === 1 && bitsPerSample === 8) {
        val = (bytes[samplePos] - 128) / 128;
      } else if (audioFormat === 3 && bitsPerSample === 32) {
        val = view.getFloat32(samplePos, true);
      } else {
        throw new Error(`不支持的 WAV 编码 (${audioFormat}/${bitsPerSample}bit)`);
      }
      channels[ch][f] = val;
    }
  }

  return {
    sampleRate,
    channels,
    durationSec: frameCount / sampleRate,
  };
}

export function isLiveMicRecordingSupported(): boolean {
  if (isNativeApp()) {
    return true;
  }
  if (typeof navigator === 'undefined' || typeof window === 'undefined') {
    return false;
  }
  return Boolean(
    navigator.mediaDevices &&
      typeof navigator.mediaDevices.getUserMedia === 'function' &&
      (typeof MediaRecorder !== 'undefined' ||
        typeof (window as unknown as { AudioContext?: unknown; webkitAudioContext?: unknown })
          .AudioContext === 'function' ||
        typeof (window as unknown as { webkitAudioContext?: unknown }).webkitAudioContext ===
          'function')
  );
}

export function blobToAudioDataUrl(blob: Blob, fallbackMime = 'audio/webm'): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      let result = String(reader.result || '');
      if (
        result.startsWith('data:;base64,') ||
        result.startsWith('data:application/octet-stream;base64,')
      ) {
        const mime = fallbackMime || 'audio/webm';
        result = result.replace(/^data:[^;]*;base64,/, `data:${mime};base64,`);
      }
      resolve(result);
    };
    reader.onerror = () => reject(new Error('读取语音数据失败，请重试'));
    reader.readAsDataURL(blob);
  });
}

export function probeAudioDurationSec(sourceUrl: string): Promise<number> {
  if (typeof Audio === 'undefined') {
    return Promise.resolve(10);
  }
  return new Promise((resolve) => {
    const audio = new Audio();
    let settled = false;
    const finish = (sec: number) => {
      if (settled) return;
      settled = true;
      audio.src = '';
      resolve(sec);
    };
    const timer = window.setTimeout(() => finish(10), 2500);
    audio.preload = 'metadata';
    audio.onloadedmetadata = () => {
      window.clearTimeout(timer);
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        finish(clampVoiceDurationSec(audio.duration));
      } else {
        finish(10);
      }
    };
    audio.onerror = () => {
      window.clearTimeout(timer);
      finish(10);
    };
    audio.src = sourceUrl;
  });
}

export async function readAudioFileAsVoiceSticker(
  file: File
): Promise<{ dataUrl: string; durationSec: number }> {
  const err = validateAudioFileForSticker(file);
  if (err) {
    throw new Error(err);
  }
  const inferredMime = inferAudioMimeFromName(file.name, file.type);
  let dataUrl = await blobToAudioDataUrl(file, inferredMime);
  if (dataUrl.startsWith('data:audio/mp3;') || dataUrl.startsWith('data:audio/x-mpeg;')) {
    dataUrl = dataUrl.replace(/^data:audio\/[^;]+;/, 'data:audio/mpeg;');
  } else if (dataUrl.startsWith('data:audio/m4a;') || dataUrl.startsWith('data:audio/x-m4a;')) {
    dataUrl = dataUrl.replace(/^data:audio\/[^;]+;/, 'data:audio/mp4;');
  }
  const durationSec = await probeAudioDurationSec(dataUrl);
  return { dataUrl, durationSec };
}

export interface VoiceRecordingController {
  stop: () => Promise<{ dataUrl: string; durationSec: number }>;
  cancel: () => void;
}

export function float32ToInt16(channel: Float32Array): Int16Array {
  const out = new Int16Array(channel.length);
  for (let i = 0; i < channel.length; i += 1) {
    const sample = Math.max(-1, Math.min(1, channel[i]));
    out[i] = sample < 0 ? Math.round(sample * 0x8000) : Math.round(sample * 0x7fff);
  }
  return out;
}

export async function encodePcmChannelsToMp3Bytes(
  channels: Float32Array[],
  sampleRate: number,
  kbps = DEFAULT_MP3_KBPS
): Promise<Uint8Array> {
  if (!channels.length || channels[0].length === 0) {
    return new Uint8Array(0);
  }
  const { Mp3Encoder } = await import('@breezystack/lamejs');
  const numChannels = channels.length >= 2 ? 2 : 1;
  const safeRate = Number.isFinite(sampleRate) && sampleRate >= 8000 ? Math.round(sampleRate) : 44100;
  const encoder = new Mp3Encoder(numChannels, safeRate, kbps);

  const leftPcm = float32ToInt16(channels[0]);
  const rightPcm = numChannels === 2 ? float32ToInt16(channels[1]) : undefined;

  const parts: Uint8Array[] = [];
  let totalBytes = 0;

  for (let offset = 0; offset < leftPcm.length; offset += MP3_FRAME_SAMPLES) {
    const end = Math.min(offset + MP3_FRAME_SAMPLES, leftPcm.length);
    const leftChunk = leftPcm.subarray(offset, end);
    const rightChunk = rightPcm ? rightPcm.subarray(offset, end) : undefined;
    const encoded = encoder.encodeBuffer(leftChunk, rightChunk);
    if (encoded.length > 0) {
      parts.push(encoded);
      totalBytes += encoded.length;
    }
  }

  const tail = encoder.flush();
  if (tail.length > 0) {
    parts.push(tail);
    totalBytes += tail.length;
  }

  const merged = new Uint8Array(totalBytes);
  let cursor = 0;
  for (const part of parts) {
    merged.set(part, cursor);
    cursor += part.length;
  }
  return merged;
}

class SilentAudioError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SilentAudioError';
  }
}

export async function encodeWavToMp3DataUrl(
  wavBase64: string,
  fallbackDurationMs = 0
): Promise<{ dataUrl: string; durationSec: number; peakAmplitude: number }> {
  const decoded = decodeWavBase64ToFloat32(wavBase64);
  const peakAmplitude = computePeakAmplitude(decoded.channels);
  if (peakAmplitude < MIN_VOICE_PEAK_AMPLITUDE) {
    throw new SilentAudioError('没有采集到麦克风声音（静音），请确认系统麦克风未静音后重试');
  }
  const normalized = normalizeVoiceChannels(decoded.channels);
  const mp3Bytes = await encodePcmChannelsToMp3Bytes(
    normalized,
    decoded.sampleRate,
    DEFAULT_MP3_KBPS
  );
  const base64 = bytesToBase64(mp3Bytes);
  const dataUrl = `data:audio/mpeg;base64,${base64}`;
  const rawSec = Math.max(decoded.durationSec, Math.max(0, fallbackDurationMs) / 1000);
  const durationSec = clampVoiceDurationSec(rawSec);
  return { dataUrl, durationSec, peakAmplitude };
}

function mergeFloat32Chunks(chunks: Float32Array[], totalLength: number): Float32Array {
  const out = new Float32Array(totalLength);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.length;
  }
  return out;
}

export async function transcodeAudioBlobToMp3(blob: Blob): Promise<Blob> {
  const AudioCtx =
    typeof window !== 'undefined'
      ? window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      : undefined;
  if (!AudioCtx) return blob;

  const ctx = new AudioCtx();
  try {
    const rawBuffer = await blob.arrayBuffer();
    const audioBuffer = await ctx.decodeAudioData(rawBuffer.slice(0));
    const channels: Float32Array[] = [];
    const count = Math.min(2, Math.max(1, audioBuffer.numberOfChannels));
    for (let i = 0; i < count; i += 1) {
      channels.push(audioBuffer.getChannelData(i));
    }
    if (computePeakAmplitude(channels) < MIN_VOICE_PEAK_AMPLITUDE) {
      throw new SilentAudioError('没有采集到麦克风声音（静音），请检查麦克风权限和输入设备后重试');
    }
    const normalized = normalizeVoiceChannels(channels);
    const mp3Bytes = await encodePcmChannelsToMp3Bytes(
      normalized,
      audioBuffer.sampleRate,
      DEFAULT_MP3_KBPS
    );
    if (mp3Bytes.length < 64) return blob;
    const copy = new Uint8Array(mp3Bytes.length);
    copy.set(mp3Bytes);
    return new Blob([copy.buffer], { type: 'audio/mpeg' });
  } catch (err) {
    if (err instanceof SilentAudioError) {
      throw err;
    }
    return blob;
  } finally {
    try {
      await ctx.close();
    } catch {
      // ignore close errors
    }
  }
}

async function startNativeVoiceRecordingController(callbacks: {
  onTick?: (elapsedSec: number) => void;
  onAutoStop?: (result: { dataUrl: string; durationSec: number }) => void;
  onError?: (err: Error) => void;
}): Promise<VoiceRecordingController> {
  try {
    await startVoiceRecordingNative();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err || '');
    throw new Error(msg || '无法启动系统麦克风，请检查麦克风权限后重试');
  }

  const startedAt = Date.now();
  let cancelled = false;
  let stopped = false;
  let tickTimer: number | null = null;
  let maxTimer: number | null = null;
  let finalizePromise: Promise<{ dataUrl: string; durationSec: number }> | null = null;

  const clearTimers = () => {
    if (tickTimer !== null) {
      window.clearInterval(tickTimer);
      tickTimer = null;
    }
    if (maxTimer !== null) {
      window.clearTimeout(maxTimer);
      maxTimer = null;
    }
  };

  const stopNativeOnce = (): Promise<{ dataUrl: string; durationSec: number }> => {
    if (finalizePromise) return finalizePromise;
    stopped = true;
    clearTimers();
    finalizePromise = (async () => {
      if (cancelled) {
        await cancelVoiceRecordingNative();
        throw new Error('CANCELLED');
      }
      const res = await stopVoiceRecordingNative();
      if (cancelled) {
        throw new Error('CANCELLED');
      }
      if (!res?.ok || !res.wavBase64) {
        throw new Error('原生录音返回空数据，请重试');
      }
      const encoded = await encodeWavToMp3DataUrl(res.wavBase64, res.durationMs || Date.now() - startedAt);
      return { dataUrl: encoded.dataUrl, durationSec: encoded.durationSec };
    })();
    return finalizePromise;
  };

  tickTimer = window.setInterval(() => {
    if (stopped || cancelled) return;
    const elapsed = Math.min(
      MAX_VOICE_STICKER_SECONDS,
      Math.max(0, Math.floor((Date.now() - startedAt) / 1000))
    );
    callbacks.onTick?.(elapsed);
  }, 300);

  maxTimer = window.setTimeout(() => {
    if (!stopped && !cancelled) {
      stopNativeOnce()
        .then((res) => callbacks.onAutoStop?.(res))
        .catch((err) => {
          if (err?.message !== 'CANCELLED') {
            callbacks.onError?.(err instanceof Error ? err : new Error('自动完成录音失败'));
          }
        });
    }
  }, MAX_VOICE_STICKER_SECONDS * 1000);

  return {
    stop: () => stopNativeOnce(),
    cancel: () => {
      if (cancelled) return;
      cancelled = true;
      stopped = true;
      clearTimers();
      void cancelVoiceRecordingNative();
    },
  };
}

export async function startVoiceStickerRecording(callbacks: {
  onTick?: (elapsedSec: number) => void;
  onAutoStop?: (result: { dataUrl: string; durationSec: number }) => void;
  onError?: (err: Error) => void;
}): Promise<VoiceRecordingController> {
  if (isNativeApp()) {
    return startNativeVoiceRecordingController(callbacks);
  }

  if (!isLiveMicRecordingSupported()) {
    throw new Error('当前环境不支持直接录音（非 HTTPS 浏览器受限），请使用手机 App 或上传本地音频 ♡');
  }

  let stream: MediaStream;
  try {
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
    } catch (innerErr) {
      const innerMsg = innerErr instanceof Error ? innerErr.message : '';
      if (/Permission|NotAllowed|denied/i.test(innerMsg)) {
        throw innerErr;
      }
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (/Permission|NotAllowed|denied/i.test(msg)) {
      throw new Error('请先在系统弹窗中允许「麦克风」权限再录制哦 ♡');
    }
    throw new Error('未检测到可用麦克风，可改用右侧「上传音频」按钮 ♡');
  }

  // Primary browser capture: Web Audio PCM graph (avoids Chromium MediaRecorder silent-track issues).
  const pcmChunks: Float32Array[] = [];
  let totalPcmSamples = 0;
  let audioCtx: AudioContext | null = null;
  let sourceNode: MediaStreamAudioSourceNode | null = null;
  let processorNode: ScriptProcessorNode | null = null;
  let silentGainNode: GainNode | null = null;
  let audioSampleRate = 44100;

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
      if (audioCtx.state === 'suspended' && typeof audioCtx.resume === 'function') {
        await audioCtx.resume().catch(() => {});
      }
      audioSampleRate = audioCtx.sampleRate || 44100;
      sourceNode = audioCtx.createMediaStreamSource(stream);
      processorNode = audioCtx.createScriptProcessor(4096, 1, 1);
      silentGainNode = audioCtx.createGain();
      silentGainNode.gain.value = 0;
      processorNode.onaudioprocess = (ev) => {
        const input = ev.inputBuffer?.getChannelData(0);
        if (input && input.length > 0) {
          const copy = new Float32Array(input.length);
          copy.set(input);
          pcmChunks.push(copy);
          totalPcmSamples += copy.length;
        }
      };
      sourceNode.connect(processorNode);
      processorNode.connect(silentGainNode);
      silentGainNode.connect(audioCtx.destination);
    }
  } catch {
    // Fall back cleanly to MediaRecorder if Web Audio capture fails to initialize
  }

  let recorder: MediaRecorder | null = null;
  let mimeType = '';
  const chunks: Blob[] = [];
  let mediaStopResolve: () => void = () => {};
  const mediaStoppedPromise = new Promise<void>((resolve) => {
    mediaStopResolve = resolve;
  });

  if (typeof MediaRecorder !== 'undefined') {
    mimeType = pickSupportedRecordingMime((m) =>
      typeof MediaRecorder.isTypeSupported === 'function'
        ? MediaRecorder.isTypeSupported(m)
        : false
    );
    try {
      recorder = mimeType
        ? new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 128000 })
        : new MediaRecorder(stream);
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunks.push(e.data);
        }
      };
      recorder.onstop = () => mediaStopResolve?.();
      recorder.onerror = () => mediaStopResolve?.();
      recorder.start(250);
    } catch {
      recorder = null;
      mediaStopResolve?.();
    }
  } else {
    mediaStopResolve?.();
  }

  if (!processorNode && !recorder) {
    stream.getTracks().forEach((t) => {
      try {
        t.stop();
      } catch {
        // ignore
      }
    });
    throw new Error('初始化录音器失败，可改用上传本地语音文件');
  }

  const startedAt = Date.now();
  let cancelled = false;
  let stopped = false;
  let tickTimer: number | null = null;
  let maxTimer: number | null = null;
  let finalizePromise: Promise<{ dataUrl: string; durationSec: number }> | null = null;

  const cleanupResources = () => {
    if (tickTimer !== null) {
      window.clearInterval(tickTimer);
      tickTimer = null;
    }
    if (maxTimer !== null) {
      window.clearTimeout(maxTimer);
      maxTimer = null;
    }
    try {
      if (processorNode) {
        processorNode.onaudioprocess = null;
        processorNode.disconnect();
      }
    } catch {
      // ignore
    }
    try {
      sourceNode?.disconnect();
    } catch {
      // ignore
    }
    try {
      silentGainNode?.disconnect();
    } catch {
      // ignore
    }
    if (audioCtx) {
      try {
        void audioCtx.close();
      } catch {
        // ignore
      }
      audioCtx = null;
    }
    stream.getTracks().forEach((track) => {
      try {
        track.stop();
      } catch {
        // ignore
      }
    });
  };

  const stopBrowserOnce = (): Promise<{ dataUrl: string; durationSec: number }> => {
    if (finalizePromise) return finalizePromise;
    stopped = true;
    const elapsedMs = Date.now() - startedAt;

    finalizePromise = (async () => {
      if (recorder && recorder.state === 'recording') {
        try {
          recorder.stop();
          await Promise.race([
            mediaStoppedPromise,
            new Promise<void>((resolve) => window.setTimeout(resolve, 600)),
          ]);
        } catch {
          // ignore
        }
      }
      cleanupResources();

      if (cancelled) {
        throw new Error('CANCELLED');
      }

      // Path A: Use direct Web Audio PCM samples if captured
      if (totalPcmSamples >= Math.floor(audioSampleRate * 0.2)) {
        const merged = mergeFloat32Chunks(pcmChunks, totalPcmSamples);
        const peak = computePeakAmplitude([merged]);
        if (peak >= MIN_VOICE_PEAK_AMPLITUDE) {
          const normalized = normalizeVoiceChannels([merged]);
          const mp3Bytes = await encodePcmChannelsToMp3Bytes(
            normalized,
            audioSampleRate,
            DEFAULT_MP3_KBPS
          );
          const copy = new Uint8Array(mp3Bytes.length);
          copy.set(mp3Bytes);
          const mp3Blob = new Blob([copy.buffer], { type: 'audio/mpeg' });
          const dataUrl = await blobToAudioDataUrl(mp3Blob, 'audio/mpeg');
          const durationSec = clampVoiceDurationSec(
            Math.max(elapsedMs / 1000, totalPcmSamples / audioSampleRate)
          );
          return { dataUrl, durationSec };
        }
        // Web Audio saw pure silence: reject if no fallback MediaRecorder audio or MediaRecorder also silent
        if (chunks.length === 0) {
          throw new SilentAudioError(
            '没有采集到麦克风声音（静音），请检查浏览器或系统麦克风权限与静音开关'
          );
        }
      }

      // Path B: Fallback to MediaRecorder chunks with strict peak check via transcodeAudioBlobToMp3
      const finalMime = recorder?.mimeType || mimeType || 'audio/webm';
      const rawBlob = new Blob(chunks, { type: finalMime });
      if (rawBlob.size < 128) {
        throw new Error('录音时间太短啦，再多说两句吧 ♡');
      }
      const mp3Blob = await transcodeAudioBlobToMp3(rawBlob);
      const dataUrl = await blobToAudioDataUrl(mp3Blob, mp3Blob.type || finalMime);
      const durationSec = clampVoiceDurationSec(elapsedMs / 1000);
      return { dataUrl, durationSec };
    })();

    return finalizePromise;
  };

  tickTimer = window.setInterval(() => {
    if (stopped || cancelled) return;
    const elapsed = Math.min(
      MAX_VOICE_STICKER_SECONDS,
      Math.max(0, Math.floor((Date.now() - startedAt) / 1000))
    );
    callbacks.onTick?.(elapsed);
  }, 300);

  maxTimer = window.setTimeout(() => {
    if (!stopped && !cancelled) {
      stopBrowserOnce()
        .then((res) => callbacks.onAutoStop?.(res))
        .catch((err) => {
          if (err?.message !== 'CANCELLED') {
            callbacks.onError?.(err instanceof Error ? err : new Error('自动完成录音失败'));
          }
        });
    }
  }, MAX_VOICE_STICKER_SECONDS * 1000);

  return {
    stop: () => stopBrowserOnce(),
    cancel: () => {
      if (cancelled) return;
      cancelled = true;
      stopped = true;
      if (recorder && recorder.state === 'recording') {
        try {
          recorder.stop();
        } catch {
          // ignore
        }
      }
      cleanupResources();
    },
  };
}
