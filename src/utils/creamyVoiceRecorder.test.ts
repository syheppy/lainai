import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampVoiceDurationSec,
  encodePcmChannelsToMp3Bytes,
  float32ToInt16,
  formatVoiceDuration,
  MAX_VOICE_FILE_BYTES,
  pickSupportedRecordingMime,
  validateAudioFileForSticker,
  computePeakAmplitude,
  normalizeVoiceChannels,
  decodeWavBase64ToFloat32,
  encodeWavToMp3DataUrl,
  inferAudioMimeFromName,
} from './creamyVoiceRecorder';
import { mergeCoupleSnapshots } from './creamyLogic';
import { INITIAL_COUPLE_CONFIG, INITIAL_PET_STATE } from '../data/creamySeed';
import { CoupleCloudSnapshot } from '../types/creamy';

test('clampVoiceDurationSec clamps duration cleanly into 1..30s', () => {
  assert.equal(clampVoiceDurationSec(0), 1);
  assert.equal(clampVoiceDurationSec(-5), 1);
  assert.equal(clampVoiceDurationSec(Number.NaN), 1);
  assert.equal(clampVoiceDurationSec(14.6), 15);
  assert.equal(clampVoiceDurationSec(45), 30);
});

test('formatVoiceDuration formats seconds neatly in M:SS', () => {
  assert.equal(formatVoiceDuration(0), '0:00');
  assert.equal(formatVoiceDuration(7), '0:07');
  assert.equal(formatVoiceDuration(30), '0:30');
});

test('pickSupportedRecordingMime picks opus webm first and falls back cleanly', () => {
  assert.equal(
    pickSupportedRecordingMime((m) => m === 'audio/mp4' || m === 'audio/webm;codecs=opus'),
    'audio/webm;codecs=opus'
  );
  assert.equal(
    pickSupportedRecordingMime((m) => m === 'audio/mp4'),
    'audio/mp4'
  );
  assert.equal(
    pickSupportedRecordingMime(() => false),
    ''
  );
});

test('validateAudioFileForSticker enforces size limit and supported audio extensions', () => {
  assert.ok(validateAudioFileForSticker({ size: 0, type: 'audio/mp3' }));
  assert.ok(
    validateAudioFileForSticker({
      size: MAX_VOICE_FILE_BYTES + 1,
      type: 'audio/mp4',
      name: 'memo.m4a',
    })
  );
  assert.ok(
    validateAudioFileForSticker({
      size: 2048,
      type: 'image/png',
      name: 'photo.png',
    })
  );
  assert.equal(
    validateAudioFileForSticker({
      size: 64 * 1024,
      type: '',
      name: 'voice_note.m4a',
    }),
    null
  );
  assert.equal(
    validateAudioFileForSticker({
      size: 128 * 1024,
      type: 'audio/webm',
      name: 'clip.webm',
    }),
    null
  );
});

test('mergeCoupleSnapshots preserves voiceSticker metadata on Polaroid memories', () => {
  const baseSnapshot = (url?: string): CoupleCloudSnapshot => ({
    config: { ...INITIAL_COUPLE_CONFIG },
    memories: url
      ? [
          {
            id: 'mem-voice-1',
            title: '海边录音',
            caption: '听海风的声音',
            date: '2026.11.13',
            location: '海边',
            category: '甜蜜日常',
            scene: 'sunset_beach',
            voiceStickerUrl: url,
            voiceStickerDurationSec: 18,
            voiceStickerAuthor: 'B',
            likes: 1,
            likedByMe: true,
            rotationDeg: 0,
            partnerTag: '双人',
            weather: '晴',
          },
        ]
      : [],
    plans: [],
    menu: [],
    orders: [],
    rewardedPlanIds: [],
    pet: { ...INITIAL_PET_STATE },
  });

  const merged = mergeCoupleSnapshots(
    baseSnapshot('/api/audio/abcdef1234567890abcdef1234567890'),
    baseSnapshot(undefined)
  );
  assert.equal(merged.memories.length, 1);
  assert.equal(
    merged.memories[0].voiceStickerUrl,
    '/api/audio/abcdef1234567890abcdef1234567890'
  );
  assert.equal(merged.memories[0].voiceStickerDurationSec, 18);
  assert.equal(merged.memories[0].voiceStickerAuthor, 'B');
});

test('encodePcmChannelsToMp3Bytes encodes sine wave PCM into valid MP3 frames', async () => {
  const sampleRate = 44100;
  const totalSamples = sampleRate; // 1 second
  const mono = new Float32Array(totalSamples);
  for (let i = 0; i < totalSamples; i += 1) {
    mono[i] = Math.sin((2 * Math.PI * 440 * i) / sampleRate) * 0.5;
  }
  const int16Sample = float32ToInt16(new Float32Array([-1.5, 0, 1.5]));
  assert.equal(int16Sample[0], -32768);
  assert.equal(int16Sample[1], 0);
  assert.equal(int16Sample[2], 32767);

  const mp3Bytes = await encodePcmChannelsToMp3Bytes([mono], sampleRate, 128);
  assert.ok(mp3Bytes.length > 4000, `Expected >4KB MP3 for 1s 128kbps, got ${mp3Bytes.length}`);
  // MPEG Audio frame sync word: 0xFF followed by top 3 bits 0xE0
  assert.equal(mp3Bytes[0], 0xff);
  assert.equal((mp3Bytes[1] & 0xe0) === 0xe0, true);
});

function buildTestMonoWavBase64(sampleRate: number, int16Samples: Int16Array): string {
  const pcmLen = int16Samples.length * 2;
  const buf = Buffer.alloc(44 + pcmLen);
  buf.write('RIFF', 0, 'ascii');
  buf.writeUInt32LE(36 + pcmLen, 4);
  buf.write('WAVE', 8, 'ascii');
  buf.write('fmt ', 12, 'ascii');
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36, 'ascii');
  buf.writeUInt32LE(pcmLen, 40);
  for (let i = 0; i < int16Samples.length; i += 1) {
    buf.writeInt16LE(int16Samples[i], 44 + i * 2);
  }
  return buf.toString('base64');
}

test('computePeakAmplitude and normalizeVoiceChannels handle silence, soft speech, and normal speech', () => {
  const silence = new Float32Array(1000);
  assert.equal(computePeakAmplitude([silence]), 0);
  const normSilence = normalizeVoiceChannels([silence]);
  assert.equal(computePeakAmplitude(normSilence), 0);

  // Very quiet speech (peak = 0.02) should be boosted gently by capped maxGain (4x -> 0.08)
  const soft = new Float32Array([0, 0.01, -0.02, 0.015]);
  const normSoft = normalizeVoiceChannels([soft]);
  const softPeak = computePeakAmplitude(normSoft);
  assert.ok(softPeak > 0.075 && softPeak <= 0.085, `Expected boosted soft peak ~0.08, got ${softPeak}`);

  // Moderately quiet speech (peak = 0.14) should be lifted toward ~0.55
  const medSoft = new Float32Array([0.14, -0.1, 0.05]);
  const normMed = normalizeVoiceChannels([medSoft]);
  const medPeak = computePeakAmplitude(normMed);
  assert.ok(medPeak > 0.5 && medPeak <= 0.56, `Expected peak ~0.55, got ${medPeak}`);

  // Already normal conversational voice (peak = 0.35) should not be modified
  const normal = new Float32Array([0.35, -0.25, 0.1]);
  const normNormal = normalizeVoiceChannels([normal]);
  assert.ok(Math.abs(computePeakAmplitude(normNormal) - 0.35) < 1e-6);
});

test('decodeWavBase64ToFloat32 decodes PCM16 WAV cleanly and encodeWavToMp3DataUrl rejects silence', async () => {
  const sampleRate = 44100;
  const silentSamples = new Int16Array(sampleRate);
  const silentWav = buildTestMonoWavBase64(sampleRate, silentSamples);

  const decodedSilent = decodeWavBase64ToFloat32(silentWav);
  assert.equal(decodedSilent.sampleRate, 44100);
  assert.equal(computePeakAmplitude(decodedSilent.channels), 0);

  await assert.rejects(
    () => encodeWavToMp3DataUrl(silentWav, 1000),
    /没有采集到麦克风声音|静音/
  );
});

test('encodeWavToMp3DataUrl converts audible native WAV into rich non-zero MP3 data URL', async () => {
  const sampleRate = 44100;
  const samples = new Int16Array(sampleRate);
  for (let i = 0; i < sampleRate; i += 1) {
    // Audible quiet voice wave (~ -29 dBFS, amplitude 1200)
    samples[i] = Math.round(Math.sin((2 * Math.PI * 440 * i) / sampleRate) * 1200);
  }
  const wavBase64 = buildTestMonoWavBase64(sampleRate, samples);
  const result = await encodeWavToMp3DataUrl(wavBase64, 1000);

  assert.equal(result.durationSec, 1);
  assert.ok(result.dataUrl.startsWith('data:audio/mpeg;base64,'));
  const b64 = result.dataUrl.slice('data:audio/mpeg;base64,'.length);
  const mp3Bytes = Buffer.from(b64, 'base64');
  assert.ok(mp3Bytes.length > 4000);
  assert.equal(mp3Bytes[0], 0xff);
  assert.equal((mp3Bytes[1] & 0xe0) === 0xe0, true);
  // Real encoded non-zero MP3 frame payloads contain rich byte entropy, never ~19-byte zero-frame stubs
  const uniqueBytes = new Set(mp3Bytes.subarray(mp3Bytes.length >> 1, (mp3Bytes.length >> 1) + 512)).size;
  assert.ok(uniqueBytes > 64, `Expected rich non-zero MP3 payload entropy, got uniqueBytes=${uniqueBytes}`);
});

test('inferAudioMimeFromName preserves explicit MIME and falls back safely for octet-stream', () => {
  assert.equal(inferAudioMimeFromName('clip.mp3', ''), 'audio/mpeg');
  assert.equal(inferAudioMimeFromName('memo.m4a', 'application/octet-stream'), 'audio/mp4');
  assert.equal(inferAudioMimeFromName('voice.wav', 'audio/mp3'), 'audio/mpeg');
  assert.equal(inferAudioMimeFromName('note.ogg', ''), 'audio/ogg');
  assert.equal(inferAudioMimeFromName('record.m4a', 'audio/x-m4a'), 'audio/mp4');
});
