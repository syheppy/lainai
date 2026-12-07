export type FontScalePresetId = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface FontScalePreset {
  id: FontScalePresetId;
  label: string;
  shortLabel: string;
  multiplier: number;
}

export const FONT_SCALE_STORAGE_KEY = 'creamy_font_scale_preset';

export const FONT_SCALE_PRESETS: FontScalePreset[] = [
  { id: 'xs', label: '精致小', shortLabel: '极小', multiplier: 0.88 },
  { id: 'sm', label: '偏小', shortLabel: '偏小', multiplier: 0.94 },
  { id: 'md', label: '标准', shortLabel: '标准', multiplier: 1.0 },
  { id: 'lg', label: '偏大', shortLabel: '偏大', multiplier: 1.08 },
  { id: 'xl', label: '舒享大', shortLabel: '超大', multiplier: 1.16 },
];

export const DEFAULT_FONT_SCALE_PRESET: FontScalePresetId = 'md';

export function isFontScalePresetId(value: unknown): value is FontScalePresetId {
  return (
    value === 'xs' ||
    value === 'sm' ||
    value === 'md' ||
    value === 'lg' ||
    value === 'xl'
  );
}

export function resolveFontScaleMultiplier(preset: FontScalePresetId): number {
  const found = FONT_SCALE_PRESETS.find((item) => item.id === preset);
  return found ? found.multiplier : 1.0;
}

export function loadSavedFontScalePreset(): FontScalePresetId {
  if (typeof window === 'undefined') return DEFAULT_FONT_SCALE_PRESET;
  try {
    const saved = window.localStorage.getItem(FONT_SCALE_STORAGE_KEY);
    if (isFontScalePresetId(saved)) {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_FONT_SCALE_PRESET;
}

export function applyAndSaveFontScalePreset(preset: FontScalePresetId): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FONT_SCALE_STORAGE_KEY, preset);
  } catch {
    // ignore storage errors
  }
  const calibrate = (
    window as unknown as { __creamyCalibrateScale?: () => void }
  ).__creamyCalibrateScale;
  if (typeof calibrate === 'function') {
    calibrate();
    return;
  }
  const vw = Math.min(window.innerWidth || 390, 430);
  const basePx = Math.max(10.5, Math.min(14.4, vw / 27.8));
  const nextPx = Math.max(
    9.5,
    Math.min(17.5, basePx * resolveFontScaleMultiplier(preset))
  );
  document.documentElement.style.fontSize = `${nextPx.toFixed(3)}px`;
}
