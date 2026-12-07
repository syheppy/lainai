import { Capacitor, registerPlugin } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

export const isNativeApp = (): boolean => {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
};

/** 初始化原生外观：状态栏沉浸式、浅色背景深色图标 */
export async function initNativeChrome(): Promise<void> {
  if (!isNativeApp()) return;
  try {
    await StatusBar.setStyle({ style: Style.Light });
    await StatusBar.setBackgroundColor({ color: '#FFF8F3' });
    await StatusBar.setOverlaysWebView({ overlay: false });
  } catch {
    // 个别机型不支持，忽略
  }
}

/**
 * 注册安卓返回键处理。handler 返回 true 表示已消费返回事件，
 * 返回 false 则交给默认行为（调用方决定是否退出 App）。
 */
export function registerBackButton(
  handler: () => boolean
): () => void {
  if (!isNativeApp()) return () => undefined;
  let lastBackAt = 0;
  const sub = CapApp.addListener('backButton', () => {
    if (handler()) return;
    const now = Date.now();
    if (now - lastBackAt < 1800) {
      void CapApp.exitApp();
      return;
    }
    lastBackAt = now;
    window.dispatchEvent(
      new CustomEvent('creamy-toast', { detail: '再按一次返回键退出 ♡' })
    );
  });
  return () => {
    void sub.then((h) => h.remove());
  };
}

/** 原生震动；非原生环境返回 false 让调用方走 navigator.vibrate */
export function nativeHaptic(pattern: number | number[]): boolean {
  if (!isNativeApp()) return false;
  const strong = Array.isArray(pattern)
    ? pattern.reduce((a, b) => a + b, 0) > 40
    : pattern > 20;
  void Haptics.impact({
    style: strong ? ImpactStyle.Medium : ImpactStyle.Light,
  }).catch(() => undefined);
  return true;
}

/**
 * 检查更新：读取服务器 /app/version.json（已升级为 App 内甜美弹窗，保留作为兼容接口）
 */
export async function checkForAppUpdate(
  _baseUrl: string
): Promise<void> {
  // 逻辑已升级移入 fetchAppVersionInfo 与 VersionUpdateModal
}

interface KeepAlivePluginApi {
  start(opts: { baseUrl: string; token: string; role: string }): Promise<void>;
  stop(): Promise<void>;
  status(): Promise<{ running: boolean; batteryWhitelisted: boolean }>;
  requestBatteryWhitelist(): Promise<void>;
  updateWidgetData(opts: {
    anniversaryDate: string;
    daysTogether: number;
    partnerName: string;
    partnerMood: string;
    partnerSticker?: string;
    partnerStickerEmoji?: string;
    syncHint?: string;
  }): Promise<void>;
  openExternalUrl(opts: { url: string }): Promise<void>;
  downloadAndInstallApk(opts: { url: string }): Promise<{ ok: boolean }>;
  installExistingApk(): Promise<void>;
  saveImageToGallery(opts: {
    dataUrl: string;
    fileName: string;
  }): Promise<{ ok: boolean; savedTo?: string }>;
  downloadArchiveToDownloads(opts: {
    url: string;
    token?: string;
    fileName?: string;
  }): Promise<{ ok: boolean; savedTo?: string }>;
  addListener(
    eventName: 'apkDownloadProgress',
    listenerFunc: (data: {
      percent: number;
      status: 'downloading' | 'done' | 'error';
      error?: string;
    }) => void
  ): Promise<{ remove: () => void }>;
  startVoiceRecording(): Promise<{ ok: boolean; sampleRate?: number }>;
  stopVoiceRecording(): Promise<{
    ok: boolean;
    wavBase64: string;
    sampleRate: number;
    durationMs: number;
    peakAmplitude: number;
  }>;
  cancelVoiceRecording(): Promise<{ ok: boolean }>;
}

export async function downloadAndInstallApkNative(
  downloadUrl: string,
  onProgress?: (
    percent: number,
    status: 'downloading' | 'done' | 'error'
  ) => void
): Promise<{ ok: boolean; error?: string }> {
  if (!isNativeApp()) {
    return { ok: false, error: 'not_native' };
  }
  let listenerHandle: { remove: () => void } | null = null;
  try {
    listenerHandle = await KeepAlive.addListener(
      'apkDownloadProgress',
      (data) => {
        onProgress?.(data.percent, data.status);
      }
    );
    await KeepAlive.downloadAndInstallApk({ url: downloadUrl });
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    };
  } finally {
    if (listenerHandle) {
      try {
        listenerHandle.remove();
      } catch {
        // ignore
      }
    }
  }
}

export async function installExistingApkNative(): Promise<boolean> {
  if (!isNativeApp()) return false;
  try {
    await KeepAlive.installExistingApk();
    return true;
  } catch {
    return false;
  }
}

export async function saveImageNative(
  dataUrl: string,
  fileName: string
): Promise<{
  supported: boolean;
  ok: boolean;
  savedTo?: string;
  error?: string;
}> {
  if (!isNativeApp()) {
    return { supported: false, ok: false };
  }
  try {
    const res = await KeepAlive.saveImageToGallery({ dataUrl, fileName });
    return { supported: true, ok: Boolean(res?.ok), savedTo: res?.savedTo };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const lower = message.toLowerCase();
    if (lower.includes('unimplemented') || lower.includes('not implemented')) {
      return { supported: false, ok: false, error: message };
    }
    return { supported: true, ok: false, error: message };
  }
}

export async function downloadArchiveNative(opts: {
  url: string;
  token?: string;
  fileName?: string;
}): Promise<{
  supported: boolean;
  ok: boolean;
  savedTo?: string;
  error?: string;
}> {
  if (!isNativeApp()) {
    return { supported: false, ok: false };
  }
  try {
    const res = await KeepAlive.downloadArchiveToDownloads(opts);
    return { supported: true, ok: Boolean(res?.ok), savedTo: res?.savedTo };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const lower = message.toLowerCase();
    if (lower.includes('unimplemented') || lower.includes('not implemented')) {
      return { supported: false, ok: false, error: message };
    }
    return { supported: true, ok: false, error: message };
  }
}

export async function openSystemBrowser(url: string): Promise<void> {
  if (!url) return;
  if (isNativeApp()) {
    try {
      await KeepAlive.openExternalUrl({ url });
      return;
    } catch {
      // fallback to browser window
    }
  }
  try {
    window.open(url, '_system');
  } catch {
    window.open(url, '_blank');
  }
}

const KeepAlive = registerPlugin<KeepAlivePluginApi>('KeepAlive');
const KEEPALIVE_PREF_KEY = 'creamy_bg_keepalive';
let keepAliveActive = false;

export async function syncNativeWidget(data: {
  anniversaryDate: string;
  daysTogether: number;
  partnerName: string;
  partnerMood: string;
  partnerSticker?: string;
  partnerStickerEmoji?: string;
  syncHint?: string;
}): Promise<void> {
  if (!isNativeApp()) return;
  try {
    await KeepAlive.updateWidgetData(data);
  } catch (err) {
    console.warn('[syncNativeWidget] Failed to update desktop widget:', err);
  }
}

export function isKeepAliveActive(): boolean {
  return keepAliveActive;
}

export function isKeepAliveEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(KEEPALIVE_PREF_KEY) !== '0';
  } catch {
    return true;
  }
}

export function setKeepAliveEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEEPALIVE_PREF_KEY, enabled ? '1' : '0');
  } catch {
    // ignore
  }
}

export async function startKeepAlive(
  baseUrl: string,
  token: string,
  role: string
): Promise<void> {
  if (!isNativeApp() || !isKeepAliveEnabled() || !token) {
    keepAliveActive = false;
    return;
  }
  try {
    await KeepAlive.start({
      baseUrl: baseUrl || '',
      token,
      role: role || 'B',
    });
    keepAliveActive = true;
  } catch {
    keepAliveActive = false;
  }
}

export async function stopKeepAlive(): Promise<void> {
  keepAliveActive = false;
  if (!isNativeApp()) return;
  try {
    await KeepAlive.stop();
  } catch {
    // ignore
  }
}

export async function getKeepAliveStatus(): Promise<{
  running: boolean;
  batteryWhitelisted: boolean;
} | null> {
  if (!isNativeApp()) return null;
  try {
    return await KeepAlive.status();
  } catch {
    return null;
  }
}

export async function requestBatteryWhitelist(): Promise<void> {
  if (!isNativeApp()) return;
  try {
    await KeepAlive.requestBatteryWhitelist();
  } catch {
    // ignore
  }
}

export interface NativeVoiceStopResult {
  ok: boolean;
  wavBase64: string;
  sampleRate: number;
  durationMs: number;
  peakAmplitude: number;
}

export async function startVoiceRecordingNative(): Promise<{ ok: boolean; sampleRate?: number }> {
  if (!isNativeApp()) {
    throw new Error('当前非原生 Android 环境，无法调用原生录音');
  }
  return KeepAlive.startVoiceRecording();
}

export async function stopVoiceRecordingNative(): Promise<NativeVoiceStopResult> {
  if (!isNativeApp()) {
    throw new Error('当前非原生 Android 环境，无法结束原生录音');
  }
  return KeepAlive.stopVoiceRecording();
}

export async function cancelVoiceRecordingNative(): Promise<void> {
  if (!isNativeApp()) return;
  try {
    await KeepAlive.cancelVoiceRecording();
  } catch {
    // ignore
  }
}
