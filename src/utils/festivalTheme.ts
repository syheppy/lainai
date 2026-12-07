import { CustomAnniversaryItem } from '../types/creamy';
import {
  calculateDaysTogether,
  getTodayDateString,
  resolveHeroCelebrationState,
} from './creamyLogic';

export type FestivalThemeId =
  | 'anniversary'
  | 'newyear'
  | 'birthday'
  | 'milestone';

export type FestivalOverrideMode = 'auto' | 'off' | FestivalThemeId;

export interface ActiveFestivalState {
  active: boolean;
  theme: FestivalThemeId | null;
  isPreview: boolean;
  badgeLabel: string;
  headline: string;
  subline: string;
  actionLabel: string;
  moodSectionTitle: string;
  chatHint: string;
  quickBlessings: [string, string, string];
  orderRibbonTitle: string;
  orderRibbonSub: string;
  petGreeting: string;
  navCrest: string;
  tapeColors: [string, string, string];
  /** Upcoming year label for New Year transition badge (e.g. "2026 → 2027") */
  yearTransitionLabel?: string;
  /** Epoch ms of upcoming midnight Jan 1 when on Dec 31 or previewing newyear */
  countdownTargetMs?: number;
}

export const FESTIVAL_OVERRIDE_STORAGE_KEY = 'creamy_festival_override_mode';

export const FESTIVAL_MODE_OPTIONS: Array<{
  id: FestivalOverrideMode;
  label: string;
  shortLabel: string;
  icon: string;
  swatchBg: string;
  swatchAccent: string;
}> = [
  {
    id: 'auto',
    label: '自动跟随纪念日/跨年',
    shortLabel: '自动',
    icon: '✨',
    swatchBg: '#FFFDF8',
    swatchAccent: '#FF8A9E',
  },
  {
    id: 'newyear',
    label: '冬夜星火 · 跨年烟火',
    shortLabel: '跨年烟火',
    icon: '🎆',
    swatchBg: '#161A3A',
    swatchAccent: '#F8CE78',
  },
  {
    id: 'anniversary',
    label: '巴黎火漆 · 周年典藏',
    shortLabel: '红绒周年',
    icon: '🥂',
    swatchBg: '#631F35',
    swatchAccent: '#EBC67E',
  },
  {
    id: 'birthday',
    label: '法式糖霜 · 奶油生辰',
    shortLabel: '糖霜生辰',
    icon: '🎂',
    swatchBg: '#FFF2DC',
    swatchAccent: '#F59352',
  },
  {
    id: 'milestone',
    label: '京都樱花 · 百日信笺',
    shortLabel: '京都樱花',
    icon: '🌸',
    swatchBg: '#FFEAF1',
    swatchAccent: '#FF7EA0',
  },
  {
    id: 'off',
    label: '关闭节日装扮',
    shortLabel: '关闭',
    icon: '🌙',
    swatchBg: '#F4EFEE',
    swatchAccent: '#9A8B8A',
  },
];

export function isFestivalOverrideMode(val: unknown): val is FestivalOverrideMode {
  return (
    val === 'auto' ||
    val === 'off' ||
    val === 'anniversary' ||
    val === 'newyear' ||
    val === 'birthday' ||
    val === 'milestone'
  );
}

export function loadSavedFestivalMode(): FestivalOverrideMode {
  if (typeof window === 'undefined') return 'auto';
  try {
    const raw = window.localStorage.getItem(FESTIVAL_OVERRIDE_STORAGE_KEY);
    if (isFestivalOverrideMode(raw)) return raw;
  } catch {
    // ignore storage errors
  }
  return 'auto';
}

export function saveFestivalMode(mode: FestivalOverrideMode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FESTIVAL_OVERRIDE_STORAGE_KEY, mode);
  } catch {
    // ignore storage errors
  }
}

function parseDateParts(ymd: string): {
  year: number;
  month: number;
  day: number;
} | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((ymd || '').trim());
  if (!m) return null;
  return {
    year: Number(m[1]),
    month: Number(m[2]),
    day: Number(m[3]),
  };
}

const INACTIVE_FESTIVAL_STATE: ActiveFestivalState = {
  active: false,
  theme: null,
  isPreview: false,
  badgeLabel: '',
  headline: '',
  subline: '',
  actionLabel: '',
  moodSectionTitle: '今日心情',
  chatHint: '',
  quickBlessings: ['新年快乐', '周年快乐', '我爱你'],
  orderRibbonTitle: '',
  orderRibbonSub: '',
  petGreeting: '',
  navCrest: '',
  tapeColors: [
    'rgba(255, 198, 211, 0.56)',
    'rgba(255, 229, 185, 0.64)',
    'rgba(232, 213, 248, 0.56)',
  ],
};

function buildThemeDecorations(
  theme: FestivalThemeId,
  opts: {
    badgeLabel: string;
    headline: string;
    subline: string;
    isPreview: boolean;
    yearTransitionLabel?: string;
    countdownTargetMs?: number;
  }
): ActiveFestivalState {
  switch (theme) {
    case 'newyear':
      return {
        active: true,
        theme: 'newyear',
        isPreview: opts.isPreview,
        badgeLabel: opts.badgeLabel,
        headline: opts.headline,
        subline: opts.subline,
        actionLabel: '点燃烟花',
        moodSectionTitle: '星夜心情',
        chatHint: '跨年星夜围炉 · 点击下方祝福语或发送「新年快乐」绽放烟火',
        quickBlessings: ['🎆 新年快乐！', '🥂 敬我们的新一年', '✨ 一起看漫天烟花'],
        orderRibbonTitle: '午夜食堂 · 跨年金券阁营业中',
        orderRibbonSub: '挑一张星夜烫金礼券，把新一岁的偏爱提前预定给 TA',
        petGreeting: '屋顶的灯笼都点亮啦，新的一年也要和你们贴贴看烟花 🎆',
        navCrest: '🎆',
        tapeColors: [
          'rgba(244, 198, 114, 0.72)',
          'rgba(148, 158, 232, 0.65)',
          'rgba(242, 144, 178, 0.65)',
        ],
        yearTransitionLabel: opts.yearTransitionLabel,
        countdownTargetMs: opts.countdownTargetMs,
      };
    case 'birthday':
      return {
        active: true,
        theme: 'birthday',
        isPreview: opts.isPreview,
        badgeLabel: opts.badgeLabel,
        headline: opts.headline,
        subline: opts.subline,
        actionLabel: '吹蜡烛许愿',
        moodSectionTitle: '生辰心情',
        chatHint: '奶油生辰派对 · 点一句生日祝福触发漫天派对彩带',
        quickBlessings: ['🎂 生日快乐！', '🕯️ 愿你岁岁常欢愉', '🎁 今天寿星你最大'],
        orderRibbonTitle: '寿星专属特权 · 甜蜜礼券屋',
        orderRibbonSub: '今天寿星最大！快挑一张心意券向 TA 兑现无条件宠爱吧',
        petGreeting: '我戴好派对小帽啦！祝今天的小寿星愿望统统实现 🎂',
        navCrest: '🎂',
        tapeColors: [
          'rgba(255, 194, 122, 0.72)',
          'rgba(255, 152, 174, 0.66)',
          'rgba(154, 214, 186, 0.66)',
        ],
      };
    case 'milestone':
      return {
        active: true,
        theme: 'milestone',
        isPreview: opts.isPreview,
        badgeLabel: opts.badgeLabel,
        headline: opts.headline,
        subline: opts.subline,
        actionLabel: '摇落樱花雨',
        moodSectionTitle: '花见心情',
        chatHint: '京都樱花纪念 · 点一句心动私语让温柔樱瓣飘满屏幕',
        quickBlessings: ['🌸 纪念日快乐', '💌 谢谢你的出现', '✨ 下个百天继续牵手'],
        orderRibbonTitle: '樱花信笺 · 限定礼券屋',
        orderRibbonSub: '每一个值得铭记的朝夕，都适合兑现一张温柔小礼券',
        petGreeting: '树枝上的樱花全开啦，连空气都是甜丝丝的 🌸',
        navCrest: '🌸',
        tapeColors: [
          'rgba(255, 174, 198, 0.72)',
          'rgba(246, 210, 148, 0.68)',
          'rgba(255, 196, 214, 0.72)',
        ],
      };
    case 'anniversary':
    default:
      return {
        active: true,
        theme: 'anniversary',
        isPreview: opts.isPreview,
        badgeLabel: opts.badgeLabel,
        headline: opts.headline,
        subline: opts.subline,
        actionLabel: '洒香槟星雨',
        moodSectionTitle: '周年心情',
        chatHint: '红绒火漆典藏 · 点一句周年誓言触发香槟玫瑰星雨',
        quickBlessings: ['🥂 周年快乐 ♡', '💍 爱你一如初见', '🌹 520 永远热恋'],
        orderRibbonTitle: '巴黎金箔 · 周年典藏礼券馆',
        orderRibbonSub: '感谢一路相伴，挑一张烫金心意券为今天盖上专属火漆',
        petGreeting: '今天是你们的超重要周年日，我也戴上小金冠来庆祝啦 👑',
        navCrest: '✦',
        tapeColors: [
          'rgba(232, 186, 108, 0.74)',
          'rgba(176, 62, 92, 0.56)',
          'rgba(242, 206, 142, 0.72)',
        ],
      };
  }
}

/**
 * Resolves the active site-wide festival state from date + couple config + optional user preview override.
 */
export function resolveActiveFestivalState(params: {
  anniversaryDate: string;
  nowDateStr?: string;
  customAnniversaries?: CustomAnniversaryItem[];
  overrideMode?: FestivalOverrideMode;
  partnerAName?: string;
  partnerBName?: string;
}): ActiveFestivalState {
  const {
    anniversaryDate,
    nowDateStr = getTodayDateString(),
    customAnniversaries,
    overrideMode = 'auto',
    partnerAName = '阿泽',
    partnerBName = '小糯',
  } = params;

  if (overrideMode === 'off') {
    return INACTIVE_FESTIVAL_STATE;
  }

  const daysTogether = calculateDaysTogether(anniversaryDate, nowDateStr);
  const nowParts = parseDateParts(nowDateStr);
  const year = nowParts?.year ?? new Date().getFullYear();
  const heroState = resolveHeroCelebrationState(
    anniversaryDate,
    nowDateStr,
    customAnniversaries
  );

  // Explicit user preview/manual theme selection
  if (overrideMode !== 'auto') {
    if (overrideMode === 'newyear') {
      const isJan1 = nowParts?.month === 1 && nowParts?.day === 1;
      const targetYear = isJan1 ? year : year + 1;
      const targetMidnight = new Date(targetYear, 0, 1, 0, 0, 0).getTime();
      return buildThemeDecorations('newyear', {
        isPreview: true,
        badgeLabel: isJan1 ? `${year} 新年快乐` : `${year} → ${targetYear} 跨年星夜`,
        headline: isJan1
          ? `${year} 新年快乐，新的一岁继续偏爱你 ♡`
          : `星河迎新岁 · 共赴 ${targetYear} 第一缕晨光`,
        subline: `${partnerAName} & ${partnerBName} · 相伴第 ${daysTogether} 天`,
        yearTransitionLabel: `${isJan1 ? year - 1 : year} ✦ ${targetYear}`,
        countdownTargetMs: !isJan1 && targetMidnight > Date.now() ? targetMidnight : undefined,
      });
    }
    if (overrideMode === 'birthday') {
      return buildThemeDecorations('birthday', {
        isPreview: true,
        badgeLabel: '法式生辰派对',
        headline: '岁岁常欢愉，年年皆胜意，生日快乐 ♡',
        subline: `${partnerAName} & ${partnerBName} · 点亮蜡烛许下今年最甜的愿望`,
      });
    }
    if (overrideMode === 'milestone') {
      return buildThemeDecorations('milestone', {
        isPreview: true,
        badgeLabel: heroState.isCelebration
          ? heroState.badgeLabel
          : `相伴 ${daysTogether} 天`,
        headline: heroState.isCelebration
          ? heroState.headline
          : `樱吹雪下 · 已经并肩走过 ${daysTogether} 个朝夕 ♡`,
        subline: `${partnerAName} & ${partnerBName} · 京都樱花信笺限定版`,
      });
    }
    return buildThemeDecorations('anniversary', {
      isPreview: true,
      badgeLabel:
        heroState.isCelebration && heroState.reason === 'anniversary'
          ? heroState.badgeLabel
          : `相恋 ${daysTogether} 天典藏`,
      headline:
        heroState.isCelebration && heroState.reason === 'anniversary'
          ? heroState.headline
          : `红绒烫金 · 与你相伴的第 ${daysTogether} 天 ♡`,
      subline: `${partnerAName} & ${partnerBName} · 巴黎火漆典藏限定版`,
    });
  }

  // Automatic Date Detection ('auto')
  // 1. Dec 31 (New Year's Eve) & Jan 1 (New Year's Day)
  if (nowParts && nowParts.month === 12 && nowParts.day === 31) {
    const nextYear = nowParts.year + 1;
    const targetMidnight = new Date(nextYear, 0, 1, 0, 0, 0).getTime();
    const extraBadge = heroState.isCelebration ? ` · ${heroState.badgeLabel}` : '';
    return buildThemeDecorations('newyear', {
      isPreview: false,
      badgeLabel: `${nowParts.year} 跨年夜${extraBadge}`,
      headline: `今夜星河长明，一起倒数迎接 ${nextYear} ✦`,
      subline: `${partnerAName} & ${partnerBName} · 相伴第 ${daysTogether} 天`,
      yearTransitionLabel: `${nowParts.year} ✦ ${nextYear}`,
      countdownTargetMs: targetMidnight,
    });
  }

  if (nowParts && nowParts.month === 1 && nowParts.day === 1) {
    const extraBadge = heroState.isCelebration ? ` · ${heroState.badgeLabel}` : '';
    return buildThemeDecorations('newyear', {
      isPreview: false,
      badgeLabel: `${nowParts.year} 新年快乐${extraBadge}`,
      headline: `${nowParts.year} 第一天，新的一岁继续并肩看世界 ♡`,
      subline: `${partnerAName} & ${partnerBName} · 相伴第 ${daysTogether} 天`,
      yearTransitionLabel: `${nowParts.year - 1} ✦ ${nowParts.year}`,
    });
  }

  // 2. Anniversary / Birthday / 520 / 100-day / Custom Anniversaries
  if (heroState.isCelebration) {
    if (
      heroState.reason === 'custom' &&
      /生日|生辰|birthday|bday/i.test(heroState.badgeLabel)
    ) {
      return buildThemeDecorations('birthday', {
        isPreview: false,
        badgeLabel: heroState.badgeLabel,
        headline: `今天是「${heroState.badgeLabel}」，愿所有温柔如期而至 🎂`,
        subline: `${partnerAName} & ${partnerBName} · 相伴第 ${daysTogether} 天`,
      });
    }

    if (
      heroState.reason === 'anniversary' ||
      heroState.reason === 'special_day'
    ) {
      return buildThemeDecorations('anniversary', {
        isPreview: false,
        badgeLabel: heroState.badgeLabel,
        headline: heroState.headline,
        subline: `${partnerAName} & ${partnerBName} · 专属纪念典藏日`,
      });
    }

    return buildThemeDecorations('milestone', {
      isPreview: false,
      badgeLabel: heroState.badgeLabel,
      headline: heroState.headline,
      subline: `${partnerAName} & ${partnerBName} · 相伴第 ${daysTogether} 天`,
    });
  }

  return INACTIVE_FESTIVAL_STATE;
}

const BLESSING_TRIGGER_REGEX =
  /(新年快乐|跨年快乐|元旦快乐|周年快乐|纪念日快乐|生日快乐|生辰快乐|放烟花|烟花|520|1314|永远爱你|我爱你)/i;

/**
 * Checks whether an outgoing/incoming chat message should trigger a gentle celebratory burst
 * when a festival theme is currently active.
 */
export function isFestivalBlessingMessage(text: string): boolean {
  if (!text) return false;
  return BLESSING_TRIGGER_REGEX.test(text);
}
