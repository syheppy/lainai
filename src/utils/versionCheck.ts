export interface AppVersionInfo {
  versionCode: number;
  versionName: string;
  apk: string;
  notes: string;
  force?: boolean;
  isWelcomeMode?: boolean;
  currentVersionName: string;
  currentVersionCode: number;
  hasUpdate: boolean;
  downloadUrl: string;
  checkedAt: number;
}

export const CURRENT_APP_VERSION = '2.0.8-preview';
export const CURRENT_APP_BUILD = 46;

export const DEFAULT_RELEASE_NOTES =
  '✨ 方糖小馆 · 奶油恋爱手账（纯前端交互预览版）';

export function shouldCheckVersionSilently(): boolean {
  return false;
}

export function recordVersionCheckTimestamp(): void {
  // no-op in preview mode
}

export async function fetchAppVersionInfo(
  _baseUrl: string
): Promise<AppVersionInfo | null> {
  return null;
}
