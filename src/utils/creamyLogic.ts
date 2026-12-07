import {
  AlbumRatioMode,
  BlindBoxCategory,
  BlindBoxItem,
  CandyFlavor,
  CartItem,
  ChatMessageItem,
  ChatReplyQuote,
  CoupleCloudSnapshot,
  CoupleQAItem,
  CoupleSpaceConfig,
  CouponEdgeStampId,
  CouponTicketTheme,
  CustomAnniversaryItem,
  CustomCouponDraft,
  CustomMoodPreset,
  KitchenOrder,
  MAX_POLAROID_PHOTOS,
  MemoryCategory,
  MemoryFilterStyle,
  MemoryItem,
  MenuCategory,
  MenuIllustration,
  MenuItem,
  MoodStickerId,
  MoodToneTheme,
  PartnerRole,
  PetActionType,
  PetBodyZone,
  PetDestinationId,
  PetGrowthStage,
  PetNestThemeId,
  PetPostcard,
  PetSpeciesId,
  PetState,
  PetTreatId,
  PlanCategory,
  PlanItem,
  PolaroidPhotoFrame,
  SweetCandyNote,
} from '../types/creamy';

export interface PetSpeciesMeta {
  id: PetSpeciesId;
  defaultName: string;
  breed: string;
  tagline: string;
  favTreat: string;
}

export const PET_SPECIES_CATALOG: PetSpeciesMeta[] = [
  {
    id: 'mochi_bunny',
    defaultName: '糯米布丁',
    breed: '奶油垂耳兔',
    tagline: '软乎乎棉花糖耳朵，最爱贴贴抱抱',
    favTreat: '草莓舒芙蕾奶冻',
  },
  {
    id: 'caramel_kitty',
    defaultName: '焦糖奶冻',
    breed: '焦糖布偶猫',
    tagline: '呼噜呼噜踩奶高手，粘人小甜心',
    favTreat: '温热羊奶小鱼干',
  },
  {
    id: 'creamy_bear',
    defaultName: '杏仁团子',
    breed: '奶芙泰迪熊',
    tagline: '圆滚滚暖手宝，给人满满安全感',
    favTreat: '蜂蜜黄油华夫饼',
  },
  {
    id: 'strawberry_capybara',
    defaultName: '莓果水豚',
    breed: '草莓水豚君',
    tagline: '情绪巨稳定的佛系萌物，头顶小草莓',
    favTreat: '沁甜柑橘温泉浴',
  },
];

export const PET_FEED_SUGAR_COST = 2;
export const PET_WARM_EGG_SUGAR_COST = 2;
export const PET_MIN_INTERACT_FULLNESS = 30;
export const PET_DAILY_ACTION_LIMIT = 1;

export interface PetTreatMeta {
  id: PetTreatId;
  name: string;
  subtitle: string;
  minLevel: number;
  sugarCost: number;
  fullnessGain: number;
  moodGain: number;
  energyGain: number;
  expGain: number;
  bubbleText: string;
}

export const PET_TREATS_CATALOG: PetTreatMeta[] = [
  {
    id: 'strawberry_daifuku',
    name: '草莓大福',
    subtitle: '饱食+25%',
    minLevel: 1,
    sugarCost: 2,
    fullnessGain: 25,
    moodGain: 8,
    energyGain: 6,
    expGain: 25,
    bubbleText: '软糯草莓大福超甜 (๑´ڡ`๑) ♡',
  },
  {
    id: 'sakura_jelly',
    name: '樱花奶冻',
    subtitle: '心情+15',
    minLevel: 3,
    sugarCost: 1,
    fullnessGain: 12,
    moodGain: 15,
    energyGain: 5,
    expGain: 10,
    bubbleText: '冰凉樱花冻，开心转圈圈 🌸',
  },
  {
    id: 'caramel_pudding',
    name: '焦糖布丁',
    subtitle: '饱食+35%',
    minLevel: 3,
    sugarCost: 3,
    fullnessGain: 35,
    moodGain: 16,
    energyGain: 18,
    expGain: 30,
    bubbleText: '焦糖布丁好香，冒粉红泡泡 ✨',
  },
];

export interface PetDestinationMeta {
  id: PetDestinationId;
  name: string;
  tagline: string;
  souvenir: string;
  postcardTitle: string;
  postcardMessage: string;
  surpriseCandyFlavor: CandyFlavor;
  surpriseCandyText: string;
}

export const PET_DESTINATIONS_CATALOG: PetDestinationMeta[] = [
  {
    id: 'sakura_post',
    name: '樱花邮局',
    tagline: '花瓣邮戳明信片',
    souvenir: '樱花邮票',
    postcardTitle: '樱花邮局的春日下午',
    postcardMessage: '在邮筒旁捡到并蒂樱花瓣，祝你们每天都这么甜 ♡',
    surpriseCandyFlavor: '草莓粉',
    surpriseCandyText: '萌宠从樱花邮局捎回：愿我们的每一次见字如面，都像春风一样软乎乎 ♡',
  },
  {
    id: 'breeze_bakery',
    name: '晚风面包房',
    tagline: '草莓可颂甜香',
    souvenir: '可颂徽章',
    postcardTitle: '烤炉边的黄油速写',
    postcardMessage: '刚出炉的可颂好香，打包一份甜气带回小窝 🥐',
    surpriseCandyFlavor: '奶油杏',
    surpriseCandyText: '萌宠从晚风面包房捎回：下班路上的黄油面包香，想第一时间分你一半 🥐',
  },
  {
    id: 'starlight_lawn',
    name: '星光草坪',
    tagline: '萤火晚风草坡',
    souvenir: '许愿星瓶',
    postcardTitle: '星光草坪的傍晚私语',
    postcardMessage: '把你们的心愿说给星星听啦，它眨眼说会实现 ✨',
    surpriseCandyFlavor: '海盐蓝',
    surpriseCandyText: '萌宠从星光草坪捎回：今晚的星星亮晶晶的，每一颗都在替我说喜欢你 ✨',
  },
];

export interface PetNestThemeMeta {
  id: PetNestThemeId;
  name: string;
  shortDesc: string;
  minLevel: number;
  badgeText: string;
  gradient: string;
  borderColor: string;
}

export const PET_NEST_THEMES: PetNestThemeMeta[] = [
  {
    id: 'sakura_window',
    name: '樱花窗台',
    shortDesc: '柔粉花瓣晨光',
    minLevel: 1,
    badgeText: '🌸 樱花窗台',
    gradient: 'linear-gradient(180deg, #FFF6F8 0%, #FFFBF9 58%, #FDF2F5 100%)',
    borderColor: '#F4DCE2',
  },
  {
    id: 'warm_tent',
    name: '暖光帐篷',
    shortDesc: '奶油串灯小窝',
    minLevel: 2,
    badgeText: '⛺ 暖光帐篷',
    gradient: 'linear-gradient(180deg, #FFF8EC 0%, #FFFDF8 58%, #FDF3E6 100%)',
    borderColor: '#F2DEC2',
  },
  {
    id: 'starlight_lawn',
    name: '星夜草坪',
    shortDesc: '晚风星光微醺',
    minLevel: 4,
    badgeText: '✨ 星夜草坪',
    gradient: 'linear-gradient(180deg, #F5F3FF 0%, #FCFAFF 58%, #FDF2F8 100%)',
    borderColor: '#E4DBF5',
  },
];

export interface MoodStickerMeta {
  id: MoodStickerId;
  label: string;
  emoji: string;
  moodText: string;
  syncHint: string;
  tone?: MoodToneTheme;
  isCustom?: boolean;
  defaultNote?: string;
}

export const MOOD_TONE_PALETTES: Record<
  MoodToneTheme,
  {
    id: MoodToneTheme;
    label: string;
    bg: string;
    border: string;
    selectedBg: string;
    selectedBorder: string;
    swatch: string;
  }
> = {
  pink: {
    id: 'pink',
    label: '樱花粉',
    bg: 'bg-[#FFF9FA]',
    border: 'border-[#F5E0E6]',
    selectedBg: 'bg-[#FDF0F4]',
    selectedBorder: 'border-[#E5738A]',
    swatch: '#FF8FA6',
  },
  amber: {
    id: 'amber',
    label: '奶油杏',
    bg: 'bg-[#FFFBF4]',
    border: 'border-[#F3E5CE]',
    selectedBg: 'bg-[#FFF4DF]',
    selectedBorder: 'border-[#E2A54E]',
    swatch: '#F6BE6A',
  },
  mint: {
    id: 'mint',
    label: '薄荷青',
    bg: 'bg-[#F8FDFB]',
    border: 'border-[#D9EFE5]',
    selectedBg: 'bg-[#E9F9F1]',
    selectedBorder: 'border-[#5BAE87]',
    swatch: '#7AD1A7',
  },
  lavender: {
    id: 'lavender',
    label: '芋泥紫',
    bg: 'bg-[#FAF8FD]',
    border: 'border-[#E7DFF3]',
    selectedBg: 'bg-[#F2ECFA]',
    selectedBorder: 'border-[#9B7BC8]',
    swatch: '#B497DF',
  },
};

export const CUSTOM_MOOD_EMOJIS: string[] = [
  '🫂', '✨', '🍓', '💌', '🌙', '🫧', '🥺', '🍵',
  '🤗', '💓', '🧋', '🍖', '😋', '🛋️', '🍉', '🎮',
  '📖', '🐟', '🤒', '😤', '☁️', '🚀', '🤣', '🍀',
  '🥰', '🍯', '😎', '🎉', '🎧', '🔋', '🍰', '🐾',
  '🌸', '🌧️', '☀️', '💤',
];

export const MOOD_STICKERS_CATALOG: MoodStickerMeta[] = [
  // 原有 8 大经典心情（ID 与文案完全保留）
  {
    id: 'clingy',
    label: '想贴贴',
    emoji: '🫂',
    moodText: '想贴贴充电 🫂',
    syncHint: '正在申请一个五分钟的温暖熊抱 ♡',
    tone: 'pink',
  },
  {
    id: 'energetic',
    label: '超元气',
    emoji: '✨',
    moodText: '今日超元气 ✨',
    syncHint: '快乐电量满格，准备带你去吃好吃的 ♪',
    tone: 'amber',
  },
  {
    id: 'feed_me',
    label: '求投喂',
    emoji: '🍓',
    moodText: '求投喂小甜品 🍓',
    syncHint: '肚肚咕噜叫，呼叫投递草莓小蛋糕 ♡',
    tone: 'pink',
  },
  {
    id: 'miss_you',
    label: '想见你',
    emoji: '💌',
    moodText: '超级想见你 💌',
    syncHint: '见面的倒计时每一秒都在冒粉红泡泡',
    tone: 'pink',
  },
  {
    id: 'sleepy',
    label: '犯困中',
    emoji: '🌙',
    moodText: '迷糊犯困中 🌙',
    syncHint: '眼皮打架啦，需要拍拍后背哄睡服务',
    tone: 'lavender',
  },
  {
    id: 'sweet_love',
    label: '冒粉泡',
    emoji: '🫧',
    moodText: '咕噜冒粉泡 🫧',
    syncHint: '脑海里全是你，连呼吸都在冒甜味泡泡 ♡',
    tone: 'pink',
  },
  {
    id: 'sulky',
    label: '求哄哄',
    emoji: '🥺',
    moodText: '委屈求哄哄 🥺',
    syncHint: '有一点点小情绪，需要一颗甜心方糖哄好',
    tone: 'lavender',
  },
  {
    id: 'working',
    label: '搬砖中',
    emoji: '🍵',
    moodText: '认真搬砖中 🍵',
    syncHint: '努力攒方糖，忙完立刻飞奔去见你 ✨',
    tone: 'mint',
  },
  // 新增 24 个丰富日常与恋爱心情
  {
    id: 'hug_me',
    label: '求抱抱',
    emoji: '🤗',
    moodText: '张手求抱抱 🤗',
    syncHint: '想要钻进你的怀里待一会儿',
    tone: 'pink',
  },
  {
    id: 'heartbeat',
    label: '心动中',
    emoji: '💓',
    moodText: '扑通心动中 💓',
    syncHint: '刚才突然又被你甜到啦',
    tone: 'pink',
  },
  {
    id: 'wait_off_work',
    label: '等下班',
    emoji: '🕰️',
    moodText: '乖乖等下班 🕰️',
    syncHint: '在倒数见到你的分钟数啦',
    tone: 'amber',
  },
  {
    id: 'hear_voice',
    label: '想听声音',
    emoji: '🎧',
    moodText: '想听你声音 🎧',
    syncHint: '好想听你发一条语音跟我说说话',
    tone: 'lavender',
  },
  {
    id: 'love_charge',
    label: '恋爱充电',
    emoji: '🔋',
    moodText: '恋爱充电中 🔋',
    syncHint: '亲一口电量立刻回到 100%',
    tone: 'mint',
  },
  {
    id: 'sky_high',
    label: '心情起飞',
    emoji: '🚀',
    moodText: '快乐起飞中 🚀',
    syncHint: '今天运气和心情全都好到爆棚',
    tone: 'amber',
  },
  {
    id: 'laugh_out',
    label: '笑不停',
    emoji: '🤣',
    moodText: '哈哈笑不停 🤣',
    syncHint: '遇到超好笑的事想马上讲给你听',
    tone: 'amber',
  },
  {
    id: 'lucky_day',
    label: '好运来',
    emoji: '🍀',
    moodText: '今日超幸运 🍀',
    syncHint: '把这份好运气也分你一半呀',
    tone: 'mint',
  },
  {
    id: 'date_wait',
    label: '期待约会',
    emoji: '🥰',
    moodText: '期待见一面 🥰',
    syncHint: '已经开始盘算下一次要一起去哪玩',
    tone: 'pink',
  },
  {
    id: 'daily_sweet',
    label: '今日份甜',
    emoji: '🍯',
    moodText: '今日份很甜 🍯',
    syncHint: '心里甜甜的，像是掉进了蜂蜜罐',
    tone: 'amber',
  },
  {
    id: 'proud',
    label: '骄傲叉腰',
    emoji: '😎',
    moodText: '得意叉会腰 😎',
    syncHint: '今天做了一件超棒的小事，快夸夸我',
    tone: 'amber',
  },
  {
    id: 'celebrate',
    label: '庆祝一下',
    emoji: '🎉',
    moodText: '开心庆祝中 🎉',
    syncHint: '值得小小干杯纪念的快乐时刻',
    tone: 'pink',
  },
  {
    id: 'milk_tea',
    label: '想喝奶茶',
    emoji: '🧋',
    moodText: '嘴馋喝奶茶 🧋',
    syncHint: '想要一杯三分糖去冰的小快乐',
    tone: 'amber',
  },
  {
    id: 'bbq_time',
    label: '炫烤肉中',
    emoji: '🍖',
    moodText: '香香炫烤肉 🍖',
    syncHint: '滋啦滋啦的大肉配米饭最治愈啦',
    tone: 'amber',
  },
  {
    id: 'full_happy',
    label: '吃饱喝足',
    emoji: '😋',
    moodText: '满足吃饱饱 😋',
    syncHint: '摸摸圆滚滚的肚皮，幸福感拉满',
    tone: 'mint',
  },
  {
    id: 'couch_potato',
    label: '宅家躺平',
    emoji: '🛋️',
    moodText: '软绵绵躺平 🛋️',
    syncHint: '进入窝在被窝里的懒洋洋模式',
    tone: 'lavender',
  },
  {
    id: 'drama_melon',
    label: '追剧吃瓜',
    emoji: '🍉',
    moodText: '抱瓜追剧中 🍉',
    syncHint: '舒服躺着看剧，顺便给你留一块甜瓜',
    tone: 'mint',
  },
  {
    id: 'gaming',
    label: '游戏开黑',
    emoji: '🎮',
    moodText: '专注上分中 🎮',
    syncHint: '打完这一局马上回来陪你聊天',
    tone: 'lavender',
  },
  {
    id: 'reading',
    label: '安静看书',
    emoji: '📖',
    moodText: '安静充充电 📖',
    syncHint: '窝在角落安静看会儿书或学习',
    tone: 'mint',
  },
  {
    id: 'slacking_fish',
    label: '摸鱼划水',
    emoji: '🐟',
    moodText: '悄悄摸会鱼 🐟',
    syncHint: '忙里偷闲游出来跟你冒个泡泡',
    tone: 'mint',
  },
  {
    id: 'little_tired',
    label: '有点累',
    emoji: '😮‍💨',
    moodText: '忙完有点累 😮‍💨',
    syncHint: '想靠在你肩膀上休息五分钟',
    tone: 'lavender',
  },
  {
    id: 'unwell',
    label: '不舒服',
    emoji: '🤒',
    moodText: '有点不舒服 🤒',
    syncHint: '状态不太佳，需要温柔关心和多喝温水',
    tone: 'lavender',
  },
  {
    id: 'angry_cute',
    label: '生气气',
    emoji: '😤',
    moodText: '哼哼生气气 😤',
    syncHint: '鼓起腮帮子，限你三秒内来哄我',
    tone: 'pink',
  },
  {
    id: 'daydream',
    label: '发呆放空',
    emoji: '☁️',
    moodText: '云朵发呆中 ☁️',
    syncHint: '脑子放空中，一不小心又想到你啦',
    tone: 'mint',
  },
];

export const PET_STAGE_ORDER: PetGrowthStage[] = [
  'egg',
  'baby',
  'toddler',
  'youth',
  'bloom',
  'adult',
];

export const PET_STAGE_CATALOG: Array<{
  stage: PetGrowthStage;
  label: string;
  shortLabel: string;
  minLevel: number;
  desc: string;
  unlockFeature: string;
}> = [
  {
    stage: 'egg',
    label: '灵宠蛋',
    shortLabel: '蛋期',
    minLevel: 1,
    desc: '双人爱意孕育中',
    unlockFeature: '基础喂食 · 摸摸',
  },
  {
    stage: 'baby',
    label: '破壳幼崽',
    shortLabel: '幼崽',
    minLevel: 2,
    desc: '顶着半片蛋壳的奶团',
    unlockFeature: '解锁「洗香香」与「头饰装扮」',
  },
  {
    stage: 'toddler',
    label: '学步团子',
    shortLabel: '团子',
    minLevel: 3,
    desc: '长出软萌腮红与嫩芽',
    unlockFeature: '解锁「甜品点心」与「陪玩」',
  },
  {
    stage: 'youth',
    label: '元气少年',
    shortLabel: '少年',
    minLevel: 4,
    desc: '活力满满追毛线球',
    unlockFeature: '解锁「哄睡」与「品种切换」',
  },
  {
    stage: 'bloom',
    label: '樱花仙子',
    shortLabel: '仙子',
    minLevel: 5,
    desc: '身披樱花花瓣领结',
    unlockFeature: '解锁「外出旅行」寄明信片',
  },
  {
    stage: 'adult',
    label: '蜜糖完全体',
    shortLabel: '完全体',
    minLevel: 6,
    desc: '守护光环与满级羁绊',
    unlockFeature: '解锁「星光光环」全图鉴满级',
  },
];

export function resolvePetStageFromLevel(level: number): PetGrowthStage {
  if (level <= 1) return 'egg';
  if (level === 2) return 'baby';
  if (level === 3) return 'toddler';
  if (level === 4) return 'youth';
  if (level === 5) return 'bloom';
  return 'adult';
}

export function validatePetInteraction(
  pet: PetState,
  action: PetActionType,
  currentSugar: number
): {
  allowed: boolean;
  sugarCost: number;
  reason?: string;
} {
  if (action === 'feed') {
    if (currentSugar < PET_FEED_SUGAR_COST) {
      return {
        allowed: false,
        sugarCost: PET_FEED_SUGAR_COST,
        reason: `方糖不足 ${PET_FEED_SUGAR_COST} 颗啦，快去完成日常心愿或问答攒方糖吧～`,
      };
    }
    return { allowed: true, sugarCost: PET_FEED_SUGAR_COST };
  }

  if (action === 'warm_egg') {
    if (currentSugar < PET_WARM_EGG_SUGAR_COST) {
      return {
        allowed: false,
        sugarCost: PET_WARM_EGG_SUGAR_COST,
        reason: `注入爱意需消耗 ${PET_WARM_EGG_SUGAR_COST} 颗方糖，当前方糖不足哦～`,
      };
    }
    return { allowed: true, sugarCost: PET_WARM_EGG_SUGAR_COST };
  }

  if (pet.fullness < PET_MIN_INTERACT_FULLNESS) {
    return {
      allowed: false,
      sugarCost: 0,
      reason: `小家伙肚子饿扁啦（饱食度低于 ${PET_MIN_INTERACT_FULLNESS}%），请先点击「喂食」消耗方糖喂饱它吧～`,
    };
  }

  return { allowed: true, sugarCost: 0 };
}

/**
 * Returns the real current local date formatted as YYYY-MM-DD.
 */
export function getTodayDateString(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Shifts a YYYY-MM-DD date string by deltaDays and returns a YYYY-MM-DD string.
 */
export function shiftDateByDays(
  baseDateStr: string,
  deltaDays: number
): string {
  const parts = baseDateStr.split('-').map(Number);
  const baseUtc =
    parts.length === 3 && !parts.some(Number.isNaN)
      ? Date.UTC(parts[0], parts[1] - 1, parts[2])
      : Date.now();
  const shifted = new Date(baseUtc + deltaDays * 86400000);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseYmdToUtcMs(dateStr: string): number {
  const parts = dateStr.split('-').map(Number);
  if (parts.length === 3 && !parts.some(Number.isNaN)) {
    return Date.UTC(parts[0], parts[1] - 1, parts[2]);
  }
  return Number.NaN;
}

/**
 * Calculates the number of days together since startDateStr based on the real current date.
 * Following couple anniversary convention, the anniversary start day itself counts as Day 1.
 */
export function calculateDaysTogether(
  startDateStr: string,
  nowDateStr: string = getTodayDateString()
): number {
  const startMs = parseYmdToUtcMs(startDateStr);
  const nowMs = parseYmdToUtcMs(nowDateStr);
  if (Number.isNaN(startMs) || Number.isNaN(nowMs)) {
    return 520;
  }
  const diffDays = Math.floor((nowMs - startMs) / (1000 * 60 * 60 * 24));
  return Math.max(1, diffDays + 1);
}

/**
 * Calculates the next romantic milestone and real-time progress percentage.
 */
export function calculateNextMilestone(daysTogether: number): {
  prevDays: number;
  targetDays: number;
  daysRemaining: number;
  progressPercent: number;
  title: string;
} {
  const milestones = [
    { days: 30, title: '相恋满月纪念' },
    { days: 100, title: '相恋 100 天纪念' },
    { days: 200, title: '相恋 200 天纪念' },
    { days: 365, title: '一周年纸婚纪念' },
    { days: 520, title: '520 心动纪念日' },
    { days: 600, title: '相伴 600 天里程碑' },
    { days: 730, title: '两周年棉婚纪念' },
    { days: 1000, title: '千日相守纪念日' },
    { days: 1314, title: '1314 一生一世纪念' },
  ];

  let prevDays = 0;
  for (const m of milestones) {
    if (daysTogether < m.days) {
      const progressPercent = Math.min(
        99,
        Math.max(6, Math.round((daysTogether / m.days) * 100))
      );
      return {
        prevDays,
        targetDays: m.days,
        daysRemaining: m.days - daysTogether,
        progressPercent,
        title: m.title,
      };
    }
    prevDays = m.days;
  }

  const prevHundred = Math.floor(daysTogether / 100) * 100;
  const nextHundred = prevHundred + 100;
  const daysRemaining = nextHundred - daysTogether;
  const progressPercent = Math.min(
    99,
    Math.max(6, Math.round((daysTogether / nextHundred) * 100))
  );
  return {
    prevDays: prevHundred,
    targetDays: nextHundred,
    daysRemaining,
    progressPercent,
    title: `相伴 ${nextHundred} 天纪念`,
  };
}

export interface CoupleMilestoneProgressSummary {
  daysTogether: number;
  anniversaryTargetDays: number;
  anniversaryDaysRemaining: number;
  anniversaryTitle: string;
  anniversaryProgressPercent: number;
  completedWishes: number;
  totalWishes: number;
  wishlistMilestoneTarget: number;
  wishesRemainingToMilestone: number;
  nextWishTitle: string | null;
  nextWishId: string | null;
  nextWishCountdownDays: number;
  wishlistProgressPercent: number;
  dynamicProgressPercent: number;
}

/**
 * Calculates real-time countdown days and dynamic progress for both the next love anniversary
 * and the couple's wishlist achievement milestone.
 */
export function calculateCoupleMilestoneProgress(
  anniversaryDate: string,
  plans: PlanItem[],
  nowDateStr: string = getTodayDateString()
): CoupleMilestoneProgressSummary {
  const daysTogether = calculateDaysTogether(anniversaryDate, nowDateStr);
  const anniversaryMilestone = calculateNextMilestone(daysTogether);

  const completedWishes = plans.filter((p) => p.completed).length;
  const totalWishes = plans.length;
  const wishlistProgressPercent =
    totalWishes === 0
      ? 0
      : Math.min(100, Math.round((completedWishes / totalWishes) * 100));

  const wishMilestones = [3, 5, 10, 15, 20, 30, 50];
  const wishlistMilestoneTarget =
    wishMilestones.find((m) => m > completedWishes) ??
    Math.max(totalWishes, completedWishes + 1);
  const wishesRemainingToMilestone = Math.max(
    0,
    wishlistMilestoneTarget - completedWishes
  );

  const pendingPlans = [...plans]
    .filter((p) => !p.completed)
    .sort((a, b) => a.targetDate.localeCompare(b.targetDate));
  const nextPending = pendingPlans[0] ?? null;

  let nextWishCountdownDays = 0;
  if (nextPending) {
    const nowMs = parseYmdToUtcMs(nowDateStr);
    const targetMs = parseYmdToUtcMs(nextPending.targetDate);
    if (!Number.isNaN(nowMs) && !Number.isNaN(targetMs)) {
      const diffDays = Math.ceil((targetMs - nowMs) / (1000 * 60 * 60 * 24));
      nextWishCountdownDays = Math.max(1, diffDays);
    } else {
      nextWishCountdownDays = anniversaryMilestone.daysRemaining;
    }
  }

  return {
    daysTogether,
    anniversaryTargetDays: anniversaryMilestone.targetDays,
    anniversaryDaysRemaining: anniversaryMilestone.daysRemaining,
    anniversaryTitle: anniversaryMilestone.title,
    anniversaryProgressPercent: anniversaryMilestone.progressPercent,
    completedWishes,
    totalWishes,
    wishlistMilestoneTarget,
    wishesRemainingToMilestone,
    nextWishTitle: nextPending ? nextPending.title : null,
    nextWishId: nextPending ? nextPending.id : null,
    nextWishCountdownDays,
    wishlistProgressPercent,
    dynamicProgressPercent: Math.min(
      99,
      Math.round(
        anniversaryMilestone.progressPercent * 0.7 +
          wishlistProgressPercent * 0.3
      )
    ),
  };
}


/**
 * Filters Polaroid memories by category.
 */
export function filterMemories(memories: MemoryItem[], category: MemoryCategory): MemoryItem[] {
  if (category === '全部回忆') {
    return memories;
  }
  return memories.filter((item) => item.category === category);
}

export interface MemoryMonthGroup {
  key: string;
  label: string;
  year: string;
  monthText: string;
  items: MemoryItem[];
}

/**
 * Groups Polaroid memories by YYYY-MM month (newest month first) while keeping
 * undated memories (e.g. pet travel postcards) in a dedicated chapter at the end.
 */
export function groupMemoriesByMonth(memories: MemoryItem[]): MemoryMonthGroup[] {
  const datedMap = new Map<string, MemoryMonthGroup>();
  const specialItems: MemoryItem[] = [];

  for (const item of memories) {
    const match = (item.date || '').match(/(\d{4})[.\-/年](\d{1,2})/);
    if (match) {
      const year = match[1];
      const monthNum = String(Number(match[2])).padStart(2, '0');
      const key = `${year}-${monthNum}`;
      const existing = datedMap.get(key);
      if (existing) {
        existing.items.push(item);
      } else {
        datedMap.set(key, {
          key,
          label: `${year}年${Number(monthNum)}月`,
          year,
          monthText: `${Number(monthNum)}月`,
          items: [item],
        });
      }
    } else {
      specialItems.push(item);
    }
  }

  const sortPinnedFirst = (items: MemoryItem[]): MemoryItem[] => {
    const pinned = items.filter((m) => m.isPinned);
    const unpinned = items.filter((m) => !m.isPinned);
    return [...pinned, ...unpinned];
  };

  const groups = Array.from(datedMap.values())
    .sort((a, b) => b.key.localeCompare(a.key))
    .map((group) => ({
      ...group,
      items: sortPinnedFirst(group.items),
    }));

  if (specialItems.length > 0) {
    groups.push({
      key: 'special-travel',
      label: '旅途与小日常',
      year: '',
      monthText: '拾光',
      items: sortPinnedFirst(specialItems),
    });
  }

  return groups;
}

/**
 * Returns memories flattened in the exact monthly / pinned visual order
 * used for sequential prev/next navigation on mobile detail view.
 */
export function flattenOrderedMemories(memories: MemoryItem[]): MemoryItem[] {
  return groupMemoriesByMonth(memories).flatMap((group) => group.items);
}

function hashStringDeterministic(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Resolves the Polaroid media aspect class using either the per-memory ratio
 * ('auto' follows user's short/tall selection, defaulting unset cards to 'short' 4:3)
 * or a global album override ('short' 4:3 / 'tall' 3:4).
 */
export function resolveMemoryAspectClass(
  memory: Pick<MemoryItem, 'cardRatio'>,
  albumMode: AlbumRatioMode = 'auto'
): string {
  if (albumMode === 'short') return 'aspect-[4/3]';
  if (albumMode === 'tall') return 'aspect-[3/4]';
  return memory.cardRatio === 'tall' ? 'aspect-[3/4]' : 'aspect-[4/3]';
}

export interface PolaroidScatterStyle {
  rotateDeg: number;
  tapePosition: 'none' | 'left' | 'right' | 'center';
  tapeBg: string;
}

const SCATTER_TILTS_LEFT = [-1.4, 0.85, -1.05, 1.3];
const SCATTER_TILTS_RIGHT = [1.25, -1.35, 0.95, -0.8];
const WASHI_TAPE_COLORS = [
  'rgba(255, 198, 211, 0.62)',
  'rgba(246, 217, 169, 0.64)',
  'rgba(205, 226, 210, 0.60)',
  'rgba(221, 206, 240, 0.58)',
];
const TAPE_POSITIONS: PolaroidScatterStyle['tapePosition'][] = [
  'center',
  'none',
  'left',
  'none',
  'right',
  'none',
];

/**
 * Deterministic light-touch Polaroid scrapbooking tilt & translucent washi tape
 * so cards feel hand-placed on paper without crowding or jittering across renders.
 */
export function resolvePolaroidScatterStyle(
  memoryId: string,
  indexInMonth: number
): PolaroidScatterStyle {
  const seed = hashStringDeterministic(`${memoryId}:${indexInMonth}`);
  const isRightCol = indexInMonth % 2 === 1;
  const tiltPalette = isRightCol ? SCATTER_TILTS_RIGHT : SCATTER_TILTS_LEFT;
  const rotateDeg = tiltPalette[seed % tiltPalette.length];
  const tapePosition = TAPE_POSITIONS[(seed >>> 3) % TAPE_POSITIONS.length];
  const tapeBg = WASHI_TAPE_COLORS[(seed >>> 6) % WASHI_TAPE_COLORS.length];
  return { rotateDeg, tapePosition, tapeBg };
}

export function nextAlbumRatioMode(current: AlbumRatioMode): AlbumRatioMode {
  if (current === 'auto') return 'short';
  if (current === 'short') return 'tall';
  return 'auto';
}

export function resolveAlbumRatioModeMeta(mode: AlbumRatioMode): {
  shortLabel: string;
  description: string;
} {
  if (mode === 'short') {
    return { shortLabel: '短图', description: '全员短图 4:3' };
  }
  if (mode === 'tall') {
    return { shortLabel: '长图', description: '全员长图 3:4' };
  }
  return { shortLabel: '自选', description: '按每张自选画幅' };
}

export type FilterMixBlendMode =
  | 'normal'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'darken'
  | 'lighten'
  | 'color-dodge'
  | 'color-burn'
  | 'soft-light'
  | 'hard-light'
  | 'hue'
  | 'color'
  | 'exclusion';

export interface MemoryFilterMeta {
  id: MemoryFilterStyle;
  shortLabel: string;
  name: string;
  cssFilter: string;
  underlayBg?: string;
  underlayBlend?: FilterMixBlendMode;
  underlayOpacity?: number;
  overlayBg?: string;
  overlayBlend?: FilterMixBlendMode;
  overlayOpacity?: number;
  vignetteShadow: string;
  swatchBg: string;
}

export const MEMORY_FILTER_CATALOG: MemoryFilterMeta[] = [
  {
    id: 'original',
    shortLabel: '原图',
    name: '原片直出',
    cssFilter: 'none',
    vignetteShadow: 'inset 0 0 18px rgba(158, 62, 81, 0.06)',
    swatchBg: 'linear-gradient(135deg, #FFFDF8 0%, #F5E6EA 100%)',
  },
  {
    id: 'creamy_magazine',
    shortLabel: '奶油',
    name: '奶油画报 · Reyes',
    cssFilter: 'sepia(0.18) brightness(1.07) contrast(0.9) saturate(0.86)',
    underlayBg: 'rgb(42, 34, 32)',
    underlayBlend: 'lighten',
    underlayOpacity: 0.45,
    overlayBg: '#efcdad',
    overlayBlend: 'soft-light',
    overlayOpacity: 0.5,
    vignetteShadow: 'inset 0 0 18px rgba(120, 82, 64, 0.08)',
    swatchBg: 'linear-gradient(135deg, #F6E5D4 0%, #E7C3A8 100%)',
  },
  {
    id: 'kodak_film',
    shortLabel: '胶片',
    name: '日系胶片 · Lark',
    cssFilter: 'contrast(0.92) brightness(1.06) saturate(1.12)',
    underlayBg: 'rgb(32, 37, 56)',
    underlayBlend: 'color-dodge',
    underlayOpacity: 0.52,
    overlayBg: 'rgba(244, 240, 232, 0.72)',
    overlayBlend: 'darken',
    overlayOpacity: 1,
    vignetteShadow: 'inset 0 0 18px rgba(42, 48, 56, 0.08)',
    swatchBg: 'linear-gradient(135deg, #D5E2DA 0%, #F3DFC1 100%)',
  },
  {
    id: 'paris_sunset',
    shortLabel: '落日',
    name: '黄金时刻 · Mayfair',
    cssFilter: 'contrast(1.08) brightness(1.1) saturate(1.12)',
    underlayBg: 'radial-gradient(circle at 38% 36%, rgba(238, 202, 152, 0.72), transparent 82%)',
    underlayBlend: 'overlay',
    underlayOpacity: 0.55,
    overlayBg: 'radial-gradient(circle at 42% 40%, rgba(255, 224, 204, 0.25), rgba(140, 88, 36, 0.34))',
    overlayBlend: 'multiply',
    overlayOpacity: 0.48,
    vignetteShadow: 'inset 0 0 20px rgba(96, 52, 28, 0.12)',
    swatchBg: 'linear-gradient(135deg, #FFD39E 0%, #E08F72 100%)',
  },
  {
    id: 'monochrome_vogue',
    shortLabel: '黑白',
    name: '银盐纪实 · Moon',
    cssFilter: 'grayscale(1) contrast(1.14) brightness(1.08)',
    underlayBg: 'rgb(54, 54, 54)',
    underlayBlend: 'lighten',
    underlayOpacity: 1,
    overlayBg: 'rgb(160, 160, 160)',
    overlayBlend: 'soft-light',
    overlayOpacity: 0.85,
    vignetteShadow: 'inset 0 0 20px rgba(0, 0, 0, 0.14)',
    swatchBg: 'linear-gradient(135deg, #E2E0DF 0%, #4A4849 100%)',
  },
  {
    id: 'retro_hongkong',
    shortLabel: '港风',
    name: '胶片夜色 · X-Pro',
    cssFilter: 'sepia(0.24) contrast(1.12) brightness(1.04) saturate(1.14)',
    underlayBg: 'rgb(28, 44, 40)',
    underlayBlend: 'lighten',
    underlayOpacity: 0.58,
    overlayBg: 'radial-gradient(circle, rgba(235, 232, 218, 0.35) 38%, rgba(43, 42, 138, 0.38) 120%)',
    overlayBlend: 'soft-light',
    overlayOpacity: 0.78,
    vignetteShadow: 'inset 0 0 22px rgba(24, 34, 32, 0.16)',
    swatchBg: 'linear-gradient(135deg, #3D7E73 0%, #D49A5A 100%)',
  },
  {
    id: 'cool_nordic',
    shortLabel: '清冷',
    name: '极简通透 · Perpetua',
    cssFilter: 'contrast(1.14) brightness(1.04) saturate(1.12)',
    underlayBg: 'linear-gradient(to bottom, rgba(0, 91, 154, 0.24), rgba(230, 193, 61, 0.16))',
    underlayBlend: 'soft-light',
    underlayOpacity: 0.85,
    overlayBg: 'rgba(127, 187, 227, 0.2)',
    overlayBlend: 'overlay',
    overlayOpacity: 0.9,
    vignetteShadow: 'inset 0 0 18px rgba(38, 56, 82, 0.1)',
    swatchBg: 'linear-gradient(135deg, #98C6E8 0%, #6A8FB5 100%)',
  },
  {
    id: 'rose_velvet',
    shortLabel: '柔粉',
    name: '法式柔光 · Aden',
    cssFilter: 'hue-rotate(-10deg) contrast(0.94) saturate(0.92) brightness(1.12)',
    underlayBg: 'rgb(52, 32, 42)',
    underlayBlend: 'lighten',
    underlayOpacity: 0.42,
    overlayBg: 'linear-gradient(155deg, rgba(246, 206, 222, 0.42), rgba(214, 198, 234, 0.24))',
    overlayBlend: 'soft-light',
    overlayOpacity: 0.8,
    vignetteShadow: 'inset 0 0 18px rgba(132, 52, 76, 0.1)',
    swatchBg: 'linear-gradient(135deg, #FAD4E1 0%, #CE8CA6 100%)',
  },
];

export function resolveMemoryFilterMeta(
  filterStyle?: MemoryFilterStyle
): MemoryFilterMeta {
  return (
    MEMORY_FILTER_CATALOG.find((item) => item.id === filterStyle) ||
    MEMORY_FILTER_CATALOG[0]
  );
}

/**
 * Filters couple plans by category.
 */
export function filterPlans(plans: PlanItem[], category: PlanCategory): PlanItem[] {
  if (category === '全部计划') {
    return plans;
  }
  if (category === '待实现') {
    return plans.filter((item) => !item.completed);
  }
  if (category === '已达成') {
    return plans.filter((item) => item.completed);
  }
  return plans.filter((item) => item.category === category);
}

/**
 * Toggles a plan item's completion status and returns updated metrics.
 */
export function togglePlanItem(
  plans: PlanItem[],
  planId: string
): {
  plans: PlanItem[];
  completedCount: number;
  totalCount: number;
  progressPercent: number;
} {
  const nextPlans = plans.map((item) =>
    item.id === planId ? { ...item, completed: !item.completed } : item
  );
  const completedCount = nextPlans.filter((item) => item.completed).length;
  const totalCount = nextPlans.length;
  const progressPercent =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  return {
    plans: nextPlans,
    completedCount,
    totalCount,
    progressPercent,
  };
}

/**
 * Calculates cart item count, heart cost total, and hydrated items.
 */
export function calculateCartTotals(
  cart: CartItem[],
  menu: MenuItem[]
): {
  totalItems: number;
  totalHearts: number;
  itemsWithDetails: Array<MenuItem & { quantity: number }>;
} {
  const itemsWithDetails: Array<MenuItem & { quantity: number }> = [];
  let totalItems = 0;
  let totalHearts = 0;

  for (const cartEntry of cart) {
    if (cartEntry.quantity <= 0) continue;
    const found = menu.find((m) => m.id === cartEntry.menuId);
    if (!found) continue;
    totalItems += cartEntry.quantity;
    totalHearts += found.heartCost * cartEntry.quantity;
    itemsWithDetails.push({
      ...found,
      quantity: cartEntry.quantity,
    });
  }

  return {
    totalItems,
    totalHearts,
    itemsWithDetails,
  };
}

/**
 * Updates pet state deterministically when an interaction button is pressed.
 * Note: Feeding ('feed') and warming ('warm_egg') consume sugar cubes (`sugarCost`),
 * and NO pet interaction increases sugar cubes (`rewardHearts` is always 0).
 */
export function interactWithPet(
  pet: PetState,
  action: PetActionType,
  timeLabel = '刚刚'
): {
  nextPet: PetState;
  rewardHearts: number;
  sugarCost: number;
  evolved: boolean;
  previousStage: PetGrowthStage;
  nextStage: PetGrowthStage;
  logMessage: string;
  dailyLimitReached?: boolean;
} {
  let fullnessDelta = 0;
  let moodDelta = 0;
  let energyDelta = 0;
  let cleanlinessDelta = 0;
  let expGain = 15;
  let sugarCost = 0;
  const rewardHearts = 0;
  let bubble = '';
  let logText = '';

  const currentStage = pet.stage ?? resolvePetStageFromLevel(pet.level);
  const isEgg = currentStage === 'egg';
  const isLimitedDailyAction =
    action === 'pet' ||
    action === 'bath' ||
    action === 'play' ||
    action === 'sleep';
  const prevCounts = pet.dailyActionCounts ?? {};
  const usedCount = prevCounts[action] ?? 0;

  if (isLimitedDailyAction && usedCount >= PET_DAILY_ACTION_LIMIT) {
    const sweetLimitBubbles: Record<
      Extract<PetActionType, 'pet' | 'bath' | 'play' | 'sleep'>,
      string
    > = {
      pet: '呼噜呼噜～今日摸摸经验已满，纯粹贴贴撒娇 ♡',
      bath: '已经香喷喷啦，今日洗护经验已满 ✨',
      play: '跑累趴下啦，今日陪玩经验已满 ♪',
      sleep: '已经睡饱饱啦，今日哄睡经验已满 ♡',
    };
    const nextMood = Math.min(100, pet.mood + 2);
    return {
      nextPet: {
        ...pet,
        mood: nextMood,
        statusBubble: sweetLimitBubbles[action],
        lastAction: action,
      },
      rewardHearts: 0,
      sugarCost: 0,
      evolved: false,
      previousStage: currentStage,
      nextStage: currentStage,
      logMessage: sweetLimitBubbles[action],
      dailyLimitReached: true,
    };
  }

  switch (action) {
    case 'warm_egg':
      fullnessDelta = 10;
      moodDelta = 15;
      energyDelta = 10;
      cleanlinessDelta = 5;
      expGain = 25;
      sugarCost = PET_WARM_EGG_SUGAR_COST;
      bubble = isEgg ? '咔嚓！蛋壳暖洋洋地晃了晃 ♡' : '收到满满方糖偏爱 ✨';
      logText = `注入温暖爱意，经验 +${expGain}`;
      break;
    case 'feed':
      fullnessDelta = 25;
      moodDelta = 10;
      energyDelta = 8;
      cleanlinessDelta = -2;
      expGain = 25;
      sugarCost = PET_FEED_SUGAR_COST;
      bubble = isEgg
        ? '咕噜噜～吸收方糖营养液 ♡'
        : '草莓大福好甜，肚肚饱饱 (๑´ڡ`๑)';
      logText = `喂食草莓大福，饱食度 +25%`;
      break;
    case 'pet':
      fullnessDelta = -10;
      moodDelta = 12;
      energyDelta = 2;
      cleanlinessDelta = 2;
      expGain = 8;
      sugarCost = 0;
      bubble = isEgg ? '隔着蛋壳摸摸，开心地晃了晃 ♡' : '呼噜呼噜～最喜欢被摸摸头啦 ♡';
      logText = `温柔抚摸了${pet.name}`;
      break;
    case 'bath':
      fullnessDelta = -10;
      moodDelta = 10;
      energyDelta = 2;
      cleanlinessDelta = 24;
      expGain = 8;
      sugarCost = 0;
      bubble = '桃子泡泡浴好舒服 🛁';
      logText = `为${pet.name}洗香香`;
      break;
    case 'play':
      fullnessDelta = -12;
      moodDelta = 15;
      energyDelta = -10;
      cleanlinessDelta = -4;
      expGain = 10;
      sugarCost = 0;
      bubble = '扑住粉色毛线球啦 ♪';
      logText = `陪${pet.name}开心玩耍`;
      break;
    case 'sleep':
      fullnessDelta = -10;
      moodDelta = 8;
      energyDelta = 24;
      cleanlinessDelta = 0;
      expGain = 8;
      sugarCost = 0;
      bubble = '盖好小毯子做甜梦 Zzz...';
      logText = `哄${pet.name}安稳入睡`;
      break;
  }

  const nextFullness = Math.min(100, Math.max(10, pet.fullness + fullnessDelta));
  const nextMood = Math.min(100, Math.max(15, pet.mood + moodDelta));
  const nextEnergy = Math.min(100, Math.max(15, pet.energy + energyDelta));
  const nextCleanliness = Math.min(
    100,
    Math.max(20, (pet.cleanliness ?? 90) + cleanlinessDelta)
  );

  let nextExp = pet.exp + expGain;
  let nextLevel = pet.level;
  let nextMaxExp = pet.maxExp;
  let nextStage: PetGrowthStage = currentStage;
  let evolved = false;

  if (nextExp >= pet.maxExp) {
    nextExp = nextExp - pet.maxExp;
    nextLevel += 1;
    nextMaxExp = Math.round(pet.maxExp * 1.45);

    const currentIdx = PET_STAGE_ORDER.indexOf(currentStage);
    const levelStageIdx = PET_STAGE_ORDER.indexOf(
      resolvePetStageFromLevel(nextLevel)
    );
    const nextIdx = Math.min(
      PET_STAGE_ORDER.length - 1,
      Math.max(currentIdx + 1, levelStageIdx)
    );
    nextStage = PET_STAGE_ORDER[nextIdx];

    if (nextStage !== currentStage) {
      evolved = true;
      const nextMeta = PET_STAGE_CATALOG.find((s) => s.stage === nextStage);
      nextLevel = Math.max(nextLevel, nextMeta?.minLevel ?? nextLevel);
      bubble = `🎉 进化为「${nextMeta?.label || '新形态'}」(Lv.${nextLevel})！${nextMeta?.unlockFeature || ''}`;
      logText = `进化为「${nextMeta?.label || '新形态'}」，${nextMeta?.unlockFeature || ''}`;
    } else {
      bubble = `升到 Lv.${nextLevel} 啦 ✨`;
    }
  }

  // Update daily co-parenting tasks completion
  const nextTasks = pet.dailyTasks?.map((t) => {
    if (t.id === 'task-hatch' && (action === 'warm_egg' || action === 'pet')) {
      return { ...t, completed: true };
    }
    if (t.id === 'task-feed' && action === 'feed') {
      return { ...t, completed: true };
    }
    if (
      t.id === 'task-care' &&
      (action === 'bath' || action === 'pet' || action === 'play')
    ) {
      return { ...t, completed: true };
    }
    return t;
  });

  const nextDailyCounts: Partial<Record<PetActionType, number>> = {
    ...prevCounts,
    ...(isLimitedDailyAction ? { [action]: usedCount + 1 } : {}),
  };

  const newEntry = {
    id: `diary-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    time: timeLabel,
    text: logText,
    intimacyDelta: expGain,
  };

  return {
    nextPet: {
      ...pet,
      stage: nextStage,
      level: nextLevel,
      exp: nextExp,
      maxExp: nextMaxExp,
      fullness: nextFullness,
      mood: nextMood,
      energy: nextEnergy,
      cleanliness: nextCleanliness,
      statusBubble: bubble,
      lastAction: action,
      dailyTasks: nextTasks,
      dailyActionCounts: nextDailyCounts,
      diary: [newEntry, ...pet.diary.slice(0, 7)],
    },
    rewardHearts,
    sugarCost,
    evolved,
    previousStage: currentStage,
    nextStage,
    logMessage: logText,
    dailyLimitReached: false,
  };
}

/**
 * Feeds the pet with a specific dessert treat from PET_TREATS_CATALOG.
 */
export function feedPetWithTreat(
  pet: PetState,
  treatId: PetTreatId,
  currentSugar: number,
  timeLabel = '刚刚'
): {
  allowed: boolean;
  reason?: string;
  nextPet: PetState;
  sugarCost: number;
  evolved: boolean;
  previousStage: PetGrowthStage;
  nextStage: PetGrowthStage;
  treatName: string;
} {
  const treat =
    PET_TREATS_CATALOG.find((t) => t.id === treatId) || PET_TREATS_CATALOG[0];
  const currentStage = pet.stage ?? resolvePetStageFromLevel(pet.level);

  if (currentSugar < treat.sugarCost) {
    return {
      allowed: false,
      reason: `品尝「${treat.name}」需要 ${treat.sugarCost} 颗方糖，当前方糖不足哦～`,
      nextPet: pet,
      sugarCost: 0,
      evolved: false,
      previousStage: currentStage,
      nextStage: currentStage,
      treatName: treat.name,
    };
  }

  // If strawberry_daifuku is selected, we can use the same progression rules
  const nextFullness = Math.min(100, pet.fullness + treat.fullnessGain);
  const nextMood = Math.min(100, pet.mood + treat.moodGain);
  const nextEnergy = Math.min(100, pet.energy + treat.energyGain);
  const nextCleanliness = Math.max(20, (pet.cleanliness ?? 90) - 1);

  let nextExp = pet.exp + treat.expGain;
  let nextLevel = pet.level;
  let nextMaxExp = pet.maxExp;
  let nextStage: PetGrowthStage = currentStage;
  let evolved = false;
  let bubble =
    currentStage === 'egg'
      ? `吸收了「${treat.name}」的甜蜜能量 ♡`
      : treat.bubbleText;
  let logText = `投喂「${treat.name}」，饱食度 +${treat.fullnessGain}%`;

  if (nextExp >= pet.maxExp) {
    nextExp -= pet.maxExp;
    nextLevel += 1;
    nextMaxExp = Math.round(pet.maxExp * 1.45);
    const currentIdx = PET_STAGE_ORDER.indexOf(currentStage);
    const levelStageIdx = PET_STAGE_ORDER.indexOf(
      resolvePetStageFromLevel(nextLevel)
    );
    const nextIdx = Math.min(
      PET_STAGE_ORDER.length - 1,
      Math.max(currentIdx + 1, levelStageIdx)
    );
    nextStage = PET_STAGE_ORDER[nextIdx];
    if (nextStage !== currentStage) {
      evolved = true;
      const nextMeta = PET_STAGE_CATALOG.find((s) => s.stage === nextStage);
      nextLevel = Math.max(nextLevel, nextMeta?.minLevel ?? nextLevel);
      bubble = `🎉 进化为「${nextMeta?.label || '新形态'}」(Lv.${nextLevel})！${nextMeta?.unlockFeature || ''}`;
      logText = `进化为「${nextMeta?.label || '新形态'}」，${nextMeta?.unlockFeature || ''}`;
    }
  }

  const nextTasks = pet.dailyTasks?.map((t) =>
    t.id === 'task-feed' ? { ...t, completed: true } : t
  );

  const newEntry = {
    id: `diary-treat-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    time: timeLabel,
    text: logText,
    intimacyDelta: treat.expGain,
  };

  return {
    allowed: true,
    nextPet: {
      ...pet,
      stage: nextStage,
      level: nextLevel,
      exp: nextExp,
      maxExp: nextMaxExp,
      fullness: nextFullness,
      mood: nextMood,
      energy: nextEnergy,
      cleanliness: nextCleanliness,
      statusBubble: bubble,
      lastAction: 'feed',
      dailyTasks: nextTasks,
      diary: [newEntry, ...pet.diary.slice(0, 7)],
    },
    sugarCost: treat.sugarCost,
    evolved,
    previousStage: currentStage,
    nextStage,
    treatName: treat.name,
  };
}

/**
 * Triggers a lightweight body-zone touch reaction on the pet stage (Easter egg).
 */
export function touchPetBodyZone(
  pet: PetState,
  zone: PetBodyZone
): {
  nextPet: PetState;
  reactionTitle: string;
} {
  const isEgg = (pet.stage ?? resolvePetStageFromLevel(pet.level)) === 'egg';
  const reactions: Record<
    PetBodyZone,
    { title: string; eggBubble: string; petBubble: string }
  > = {
    head: {
      title: '摸了摸头顶 ♡',
      eggBubble: '蛋壳轻轻顶了顶你的掌心 ♡',
      petBubble: `舒服得耳朵都垂下来啦 ♡`,
    },
    cheek: {
      title: '戳了戳软脸 ♪',
      eggBubble: '蛋壳泛起一圈樱花柔光 ♪',
      petBubble: '脸颊像糯米团子一样Q弹 (*/ω＼*)',
    },
    belly: {
      title: '挠了挠肚皮 ✨',
      eggBubble: '蛋里传来甜甜的晃动声 ✨',
      petBubble: '露出奶油小肚皮向你撒娇 ✨',
    },
  };

  const chosen = reactions[zone];
  const nextMood = Math.min(100, pet.mood + 2);

  return {
    nextPet: {
      ...pet,
      mood: nextMood,
      statusBubble: isEgg ? chosen.eggBubble : chosen.petBubble,
    },
    reactionTitle: chosen.title,
  };
}

/**
 * Dispatches the pet on a cozy mini-outing to a romantic destination.
 */
export function startPetTravel(
  pet: PetState,
  destinationId: PetDestinationId,
  timeLabel = '刚刚'
): {
  nextPet: PetState;
  destinationName: string;
} {
  const dest =
    PET_DESTINATIONS_CATALOG.find((d) => d.id === destinationId) ||
    PET_DESTINATIONS_CATALOG[0];

  return {
    nextPet: {
      ...pet,
      travelState: {
        active: true,
        destinationId: dest.id,
        startedAt: timeLabel,
      },
      statusBubble: `正在「${dest.name}」散步寻宝中 💌`,
    },
    destinationName: dest.name,
  };
}

/**
 * Welcomes the pet back from its mini-outing, unlocking a commemorative couple postcard and +15 EXP.
 */
export function completePetTravel(
  pet: PetState,
  timeLabel = '刚刚'
): {
  nextPet: PetState;
  postcard: PetPostcard | null;
  surpriseCandyNote: Omit<SweetCandyNote, 'id'> | null;
  evolved: boolean;
  previousStage: PetGrowthStage;
  nextStage: PetGrowthStage;
} {
  const currentStage = pet.stage ?? resolvePetStageFromLevel(pet.level);
  if (!pet.travelState?.active) {
    return {
      nextPet: pet,
      postcard: null,
      surpriseCandyNote: null,
      evolved: false,
      previousStage: currentStage,
      nextStage: currentStage,
    };
  }

  const dest =
    PET_DESTINATIONS_CATALOG.find(
      (d) => d.id === pet.travelState?.destinationId
    ) || PET_DESTINATIONS_CATALOG[0];

  const newPostcard: PetPostcard = {
    id: `pc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    destinationId: dest.id,
    destinationName: dest.name,
    title: dest.postcardTitle,
    message: dest.postcardMessage,
    souvenir: dest.souvenir,
    surpriseNote: dest.surpriseCandyText,
    date: timeLabel,
  };

  const surpriseCandyNote: Omit<SweetCandyNote, 'id'> = {
    author: pet.name || '萌宠信使',
    content: dest.surpriseCandyText,
    flavor: dest.surpriseCandyFlavor,
    date: '萌宠捎回',
    unlocked: false,
  };

  let nextExp = pet.exp + 15;
  let nextLevel = pet.level;
  let nextMaxExp = pet.maxExp;
  let nextStage: PetGrowthStage = currentStage;
  let evolved = false;
  let bubble = `从「${dest.name}」带回了明信片与糖果纸条 💌`;

  if (nextExp >= pet.maxExp) {
    nextExp -= pet.maxExp;
    nextLevel += 1;
    nextMaxExp = Math.round(pet.maxExp * 1.45);
    const currentIdx = PET_STAGE_ORDER.indexOf(currentStage);
    const levelStageIdx = PET_STAGE_ORDER.indexOf(
      resolvePetStageFromLevel(nextLevel)
    );
    const nextIdx = Math.min(
      PET_STAGE_ORDER.length - 1,
      Math.max(currentIdx + 1, levelStageIdx)
    );
    nextStage = PET_STAGE_ORDER[nextIdx];
    if (nextStage !== currentStage) {
      evolved = true;
      const nextMeta = PET_STAGE_CATALOG.find((s) => s.stage === nextStage);
      nextLevel = Math.max(nextLevel, nextMeta?.minLevel ?? nextLevel);
      bubble = `🎉 旅行归来收获满满经验，${pet.name}进化到了「${nextMeta?.label || '新阶段'}」(Lv.${nextLevel}) ✨`;
    }
  }

  const newEntry = {
    id: `diary-travel-${Date.now()}`,
    time: timeLabel,
    text: `${pet.name}从「${dest.name}」散步归来，寄回明信片《${dest.postcardTitle}》并捎回一张糖果纸条`,
    intimacyDelta: 15,
  };

  return {
    nextPet: {
      ...pet,
      level: nextLevel,
      exp: nextExp,
      maxExp: nextMaxExp,
      stage: nextStage,
      statusBubble: bubble,
      travelState: null,
      postcards: [newPostcard, ...(pet.postcards ?? [])],
      diary: [newEntry, ...pet.diary.slice(0, 7)],
    },
    postcard: newPostcard,
    surpriseCandyNote,
    evolved,
    previousStage: currentStage,
    nextStage,
  };
}

/**
 * Switches the pet nest background theme if the pet meets the minimum level requirement.
 */
export function switchPetNestTheme(
  pet: PetState,
  themeId: PetNestThemeId
): {
  nextPet: PetState;
  unlocked: boolean;
  themeName: string;
} {
  const theme =
    PET_NEST_THEMES.find((t) => t.id === themeId) || PET_NEST_THEMES[0];
  if (pet.level < theme.minLevel) {
    return {
      nextPet: pet,
      unlocked: false,
      themeName: theme.name,
    };
  }
  return {
    nextPet: {
      ...pet,
      nestTheme: theme.id,
      statusBubble: `小窝换上了「${theme.name}」布置，好温馨呀 ♡`,
    },
    unlocked: true,
    themeName: theme.name,
  };
}

export function customPresetToStickerMeta(custom: CustomMoodPreset): MoodStickerMeta {
  return {
    id: custom.id,
    label: custom.label,
    emoji: custom.emoji,
    moodText: `${custom.label} ${custom.emoji}`,
    syncHint: custom.note?.trim() || `此刻的专属心情：${custom.label} ${custom.emoji}`,
    tone: custom.tone || 'pink',
    isCustom: true,
    defaultNote: custom.note?.trim() || '',
  };
}

export function resolveMoodStickerMeta(
  stickerId: MoodStickerId | undefined,
  customPresets: CustomMoodPreset[] = []
): MoodStickerMeta {
  if (stickerId) {
    const custom = customPresets.find((c) => c.id === stickerId);
    if (custom) return customPresetToStickerMeta(custom);
    const preset = MOOD_STICKERS_CATALOG.find((s) => s.id === stickerId);
    if (preset) return preset;
  }
  return MOOD_STICKERS_CATALOG[0];
}

export function formatRelativeMoodTime(isoStr?: string): string {
  if (!isoStr) return '';
  const ts = Date.parse(isoStr);
  if (!Number.isFinite(ts)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return '刚刚';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}分钟前`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}小时前`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay}天前`;
}

/**
 * Updates a partner's mood sticker on the Home page and synchronizes the live status line.
 */
export function updatePartnerMoodSticker(
  config: CoupleSpaceConfig,
  role: 'A' | 'B',
  stickerId: MoodStickerId,
  customNote?: string
): {
  nextConfig: CoupleSpaceConfig;
  stickerLabel: string;
  stickerEmoji: string;
  moodNote: string;
  syncLine: string;
} {
  const customPresets = config.customMoodPresets || [];
  const sticker = resolveMoodStickerMeta(stickerId, customPresets);
  const trimmedNote =
    typeof customNote === 'string'
      ? customNote.trim().slice(0, 20)
      : sticker.isCustom
        ? (sticker.defaultNote || '').slice(0, 20)
        : '';
  const actorName = role === 'A' ? config.partnerAName : config.partnerBName;
  const syncLine = trimmedNote
    ? `${actorName} 贴上了「${sticker.label}」· ${trimmedNote}`
    : `${actorName} 贴上了「${sticker.label}」· ${sticker.syncHint}`;
  const nowIso = new Date().toISOString();

  const nextConfig: CoupleSpaceConfig =
    role === 'A'
      ? {
          ...config,
          partnerASticker: sticker.id,
          partnerAMood: sticker.moodText,
          partnerAMoodNote: trimmedNote,
          partnerAMoodUpdatedAt: nowIso,
          moodSyncLine: syncLine,
        }
      : {
          ...config,
          partnerBSticker: sticker.id,
          partnerBMood: sticker.moodText,
          partnerBMoodNote: trimmedNote,
          partnerBMoodUpdatedAt: nowIso,
          moodSyncLine: syncLine,
        };

  return {
    nextConfig,
    stickerLabel: sticker.label,
    stickerEmoji: sticker.emoji,
    moodNote: trimmedNote,
    syncLine,
  };
}

export const COUPON_THEME_PALETTES: Record<
  CouponTicketTheme,
  {
    id: CouponTicketTheme;
    label: string;
    cardGradient: string;
    selectedGradient: string;
    border: string;
    selectedBorder: string;
    stubBg: string;
    notchBorder: string;
    dashBorder: string;
    accentText: string;
    badgeBg: string;
    badgeBorder: string;
    buttonBg: string;
    swatchColor: string;
  }
> = {
  rose: {
    id: 'rose',
    label: '草莓奶霜粉',
    cardGradient: 'linear-gradient(180deg, #FFFDF9 0%, #FFF7F9 100%)',
    selectedGradient: 'linear-gradient(180deg, #FFFDF9 0%, #FFF0F4 100%)',
    border: '#F2DCE2',
    selectedBorder: '#FF8A9E',
    stubBg: 'rgba(255, 245, 248, 0.78)',
    notchBorder: '#F0DCE3',
    dashBorder: '#ECD6DF',
    accentText: '#9E3E51',
    badgeBg: '#FFF0F3',
    badgeBorder: '#F5C6D2',
    buttonBg: '#FF8A9E',
    swatchColor: '#FF8A9E',
  },
  peach: {
    id: 'peach',
    label: '蜜桃乌龙橘',
    cardGradient: 'linear-gradient(180deg, #FFFDF9 0%, #FFF6EE 100%)',
    selectedGradient: 'linear-gradient(180deg, #FFFDF9 0%, #FFEDE0 100%)',
    border: '#F2DFD0',
    selectedBorder: '#F29B76',
    stubBg: 'rgba(255, 244, 234, 0.8)',
    notchBorder: '#F0DFD1',
    dashBorder: '#EAD5C3',
    accentText: '#9C4D2B',
    badgeBg: '#FFF3E8',
    badgeBorder: '#F5C8A8',
    buttonBg: '#F29B76',
    swatchColor: '#F4A27E',
  },
  matcha: {
    id: 'matcha',
    label: '抹茶芝士绿',
    cardGradient: 'linear-gradient(180deg, #FFFDF9 0%, #F2FBF6 100%)',
    selectedGradient: 'linear-gradient(180deg, #FFFDF9 0%, #E7F7EE 100%)',
    border: '#D5EDE0',
    selectedBorder: '#6BBF98',
    stubBg: 'rgba(238, 250, 243, 0.8)',
    notchBorder: '#D5EDE0',
    dashBorder: '#C5E6D4',
    accentText: '#2E6B4E',
    badgeBg: '#EBF8F0',
    badgeBorder: '#B4E3C8',
    buttonBg: '#6BBF98',
    swatchColor: '#76C8A2',
  },
  caramel: {
    id: 'caramel',
    label: '海盐焦糖金',
    cardGradient: 'linear-gradient(180deg, #FFFDF9 0%, #FDF6EA 100%)',
    selectedGradient: 'linear-gradient(180deg, #FFFDF9 0%, #FAF0DC 100%)',
    border: '#EDE0C9',
    selectedBorder: '#D9A76A',
    stubBg: 'rgba(252, 244, 229, 0.82)',
    notchBorder: '#EDE0C9',
    dashBorder: '#E5D3B5',
    accentText: '#7C5329',
    badgeBg: '#FBF3E4',
    badgeBorder: '#E6CCA0',
    buttonBg: '#D9A76A',
    swatchColor: '#E0B278',
  },
  lavender: {
    id: 'lavender',
    label: '星夜薰衣草',
    cardGradient: 'linear-gradient(180deg, #FFFDF9 0%, #F7F3FF 100%)',
    selectedGradient: 'linear-gradient(180deg, #FFFDF9 0%, #EFE8FF 100%)',
    border: '#E2D8F5',
    selectedBorder: '#9F86D9',
    stubBg: 'rgba(245, 240, 255, 0.8)',
    notchBorder: '#E2D8F5',
    dashBorder: '#D6C8F0',
    accentText: '#5B428F',
    badgeBg: '#F3EEFF',
    badgeBorder: '#CFC0F2',
    buttonBg: '#9F86D9',
    swatchColor: '#A992E0',
  },
};

export const ALL_COUPON_ILLUSTRATIONS: Array<{
  id: MenuIllustration;
  label: string;
}> = [
  { id: 'hug_card', label: '暖心熊抱' },
  { id: 'kiss_card', label: '草莓亲亲' },
  { id: 'praise_card', label: '夸夸甜筒' },
  { id: 'coquetry_coupon', label: '撒娇特权' },
  { id: 'massage_coupon', label: '揉肩按摩' },
  { id: 'lullaby_coupon', label: '晚安哄睡' },
  { id: 'date_voucher', label: '心动约会' },
  { id: 'sweet_treat', label: '甜品投喂' },
  { id: 'no_angry_coupon', label: '不许生气' },
  { id: 'favor_coupon', label: '贴心跑腿' },
  { id: 'mood_bucket', label: '委屈抱抱桶' },
  { id: 'mood_recycler', label: '情绪回收站' },
  { id: 'milk_tea_toast', label: '奶茶碰杯' },
  { id: 'movie_popcorn', label: '窝家看片' },
  { id: 'hair_blowdry', label: '吹干长发' },
  { id: 'dish_washing', label: '免洗碗券' },
  { id: 'midnight_ramen', label: '夜宵煮面' },
  { id: 'back_scratch', label: '挠背哄睡' },
  { id: 'photo_boyfriend', label: '专属摄影' },
  { id: 'flower_surprise', label: '鲜花惊喜' },
  { id: 'game_companion', label: '陪玩上分' },
  { id: 'shopping_cart', label: '清空心愿' },
];

export const COUPON_EDGE_STAMPS: Array<{
  id: CouponEdgeStampId;
  label: string;
}> = [
  { id: 'balloon', label: '告白气球' },
  { id: 'cat_paw', label: '肉垫猫爪' },
  { id: 'star', label: '祈愿星星' },
  { id: 'milk_tea', label: '珍珠奶茶' },
  { id: 'sakura', label: '春野樱花' },
  { id: 'clover', label: '幸运四叶' },
  { id: 'strawberry', label: '奶油草莓' },
  { id: 'ribbon', label: '甜心礼结' },
];

/**
 * Creates a custom DIY coupon/menu item in OrderView supporting 0-999 sugar cube cost
 * (including 0-sugar free coupons) and rich visual/rule customization.
 */
export function createCustomMenuItem(
  menu: MenuItem[],
  draft: CustomCouponDraft
): {
  menu: MenuItem[];
  created: MenuItem;
} {
  const rawCost =
    typeof draft.heartCost === 'number' && !Number.isNaN(draft.heartCost)
      ? Math.round(draft.heartCost)
      : 3;
  const safeCost = Math.min(999, Math.max(0, rawCost));
  const safePrep =
    typeof draft.prepMinutes === 'number' && !Number.isNaN(draft.prepMinutes)
      ? Math.min(1440, Math.max(1, Math.round(draft.prepMinutes)))
      : 10;

  const created: MenuItem = {
    id: `menu-custom-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    name: draft.name.trim() || '专属定制卡券',
    description:
      draft.description?.trim() ||
      '我们亲手定制的专属心意卡券，随时凭券向对方温柔兑现 ♡',
    category: draft.category || '心动卡券',
    heartCost: safeCost,
    prepMinutes: safePrep,
    tag: draft.stampText?.trim() || draft.tag?.trim() || '专属定制',
    illustration: draft.illustration || 'praise_card',
    orderedCount: 0,
    coverMode: draft.coverMode ?? 'illustration',
    customCoverUrl: draft.customCoverUrl,
    customCoverEmoji: draft.customCoverEmoji,
    ticketTheme: draft.ticketTheme ?? 'rose',
    edgeStamps: draft.edgeStamps ?? [],
    stampText: draft.stampText?.trim() || draft.tag?.trim() || '专属定制',
    validityText: draft.validityText?.trim() || '永久有效',
    maxUses: draft.maxUses ?? null,
    assignee: draft.assignee?.trim() || 'TA 专属兑现',
    promiseClause:
      draft.promiseClause?.trim() ||
      '凭此券召唤，对方不得以任何理由推脱耍赖 ♡',
    isCustom: true,
  };

  return {
    menu: [created, ...menu],
    created,
  };
}

/**
 * Updates an existing coupon/menu item with new visual, price, or contract fields.
 */
export function updateMenuItem(
  menu: MenuItem[],
  itemId: string,
  draft: Partial<CustomCouponDraft>
): {
  menu: MenuItem[];
  updated: MenuItem | null;
} {
  let updated: MenuItem | null = null;
  const nextMenu = menu.map((item) => {
    if (item.id !== itemId) return item;
    const rawCost =
      typeof draft.heartCost === 'number' && !Number.isNaN(draft.heartCost)
        ? Math.round(draft.heartCost)
        : item.heartCost;
    const safeCost = Math.min(999, Math.max(0, rawCost));
    const safePrep =
      typeof draft.prepMinutes === 'number' && !Number.isNaN(draft.prepMinutes)
        ? Math.min(1440, Math.max(1, Math.round(draft.prepMinutes)))
        : item.prepMinutes;

    const nextStamp =
      draft.stampText !== undefined
        ? draft.stampText.trim()
        : item.stampText ?? item.tag;

    updated = {
      ...item,
      name: draft.name !== undefined ? draft.name.trim() || item.name : item.name,
      description:
        draft.description !== undefined
          ? draft.description.trim() || item.description
          : item.description,
      category: draft.category ?? item.category,
      heartCost: safeCost,
      prepMinutes: safePrep,
      illustration: draft.illustration ?? item.illustration,
      tag: nextStamp || item.tag,
      coverMode: draft.coverMode ?? item.coverMode ?? 'illustration',
      customCoverUrl:
        draft.customCoverUrl !== undefined
          ? draft.customCoverUrl
          : item.customCoverUrl,
      customCoverEmoji:
        draft.customCoverEmoji !== undefined
          ? draft.customCoverEmoji
          : item.customCoverEmoji,
      ticketTheme: draft.ticketTheme ?? item.ticketTheme ?? 'rose',
      edgeStamps:
        draft.edgeStamps !== undefined
          ? draft.edgeStamps
          : item.edgeStamps ?? [],
      stampText: nextStamp,
      validityText:
        draft.validityText !== undefined
          ? draft.validityText.trim() || '永久有效'
          : item.validityText,
      maxUses: draft.maxUses !== undefined ? draft.maxUses : item.maxUses,
      assignee:
        draft.assignee !== undefined
          ? draft.assignee.trim() || 'TA 专属兑现'
          : item.assignee,
      promiseClause:
        draft.promiseClause !== undefined
          ? draft.promiseClause.trim()
          : item.promiseClause,
    };
    return updated;
  });

  return {
    menu: nextMenu,
    updated,
  };
}

/**
 * Deletes / shelves a coupon from the menu list.
 */
export function deleteMenuItem(
  menu: MenuItem[],
  itemId: string
): {
  menu: MenuItem[];
  removed: MenuItem | null;
} {
  const removed = menu.find((item) => item.id === itemId) ?? null;
  return {
    menu: menu.filter((item) => item.id !== itemId),
    removed,
  };
}

/**
 * Switches pet species and updates breed & default name nicely.
 */
export function selectPetSpecies(
  pet: PetState,
  speciesId: PetSpeciesId,
  timeLabel = '刚刚'
): PetState {
  const found =
    PET_SPECIES_CATALOG.find((s) => s.id === speciesId) ||
    PET_SPECIES_CATALOG[0];
  const isDefaultName = PET_SPECIES_CATALOG.some(
    (s) => s.defaultName === pet.name
  );
  const nextName = isDefaultName ? found.defaultName : pet.name;
  const currentStage = pet.stage ?? resolvePetStageFromLevel(pet.level);

  const newEntry = {
    id: `diary-sp-${Date.now()}`,
    time: timeLabel,
    text: `切换萌宠伙伴为「${found.breed} · ${nextName}」`,
    intimacyDelta: 10,
  };

  return {
    ...pet,
    speciesId: found.id,
    name: nextName,
    breed: found.breed,
    statusBubble:
      currentStage === 'egg'
        ? `这是一颗正在孕育「${found.breed}」的心动蛋，最爱${found.favTreat} ♡`
        : `嗨～我是你们的${found.breed}「${nextName}」，${found.tagline} ♡`,
    diary: [newEntry, ...pet.diary.slice(0, 7)],
  };
}

/**
 * Switches the pet's growth stage among already-unlocked stages.
 * Enforces a level threshold so locked stages require EXP evolution first.
 */
export function switchPetGrowthStage(
  pet: PetState,
  targetStage: PetGrowthStage
): {
  nextPet: PetState;
  stageLabel: string;
  unlocked: boolean;
} {
  const meta =
    PET_STAGE_CATALOG.find((s) => s.stage === targetStage) ||
    PET_STAGE_CATALOG[0];

  if (pet.level < meta.minLevel) {
    return {
      nextPet: pet,
      stageLabel: meta.label,
      unlocked: false,
    };
  }

  return {
    nextPet: {
      ...pet,
      stage: targetStage,
      statusBubble:
        targetStage === 'egg'
          ? `回到温暖的心动蛋壳里回顾初心，随时可切换回已进化形态 ♡`
          : `已切换至已解锁的「${meta.label}」形态！${meta.desc} ✨`,
    },
    stageLabel: meta.label,
    unlocked: true,
  };
}

/**
 * Claims a completed daily co-parenting task reward (grants pet EXP & fullness, 0 sugar cubes).
 */
export function claimPetDailyTask(
  pet: PetState,
  taskId: string
): {
  nextPet: PetState;
  rewardSugar: number;
  evolved: boolean;
  previousStage: PetGrowthStage;
  nextStage: PetGrowthStage;
  claimedTaskTitle: string | null;
} {
  const tasks = pet.dailyTasks ?? [];
  const target = tasks.find((t) => t.id === taskId);
  const currentStage = pet.stage ?? resolvePetStageFromLevel(pet.level);
  if (!target || !target.completed || target.claimed) {
    return {
      nextPet: pet,
      rewardSugar: 0,
      evolved: false,
      previousStage: currentStage,
      nextStage: currentStage,
      claimedTaskTitle: null,
    };
  }

  let nextExp = pet.exp + target.rewardExp;
  let nextLevel = pet.level;
  let nextMaxExp = pet.maxExp;
  let nextStage: PetGrowthStage = currentStage;
  let evolved = false;
  let bubble = `领取了合养任务「${target.title}」成长奖励，经验值 +${target.rewardExp} EXP ♡`;

  if (nextExp >= pet.maxExp) {
    nextExp -= pet.maxExp;
    nextLevel += 1;
    nextMaxExp = Math.round(pet.maxExp * 1.2);
    const currentIdx = PET_STAGE_ORDER.indexOf(currentStage);
    const levelStageIdx = PET_STAGE_ORDER.indexOf(
      resolvePetStageFromLevel(nextLevel)
    );
    const nextIdx = Math.min(
      PET_STAGE_ORDER.length - 1,
      Math.max(currentIdx + 1, levelStageIdx)
    );
    nextStage = PET_STAGE_ORDER[nextIdx];
    if (nextStage !== currentStage) {
      evolved = true;
      const nextMeta = PET_STAGE_CATALOG.find((s) => s.stage === nextStage);
      bubble = `🎉 完成合养任务经验满格！「${pet.name}」进化到了「${nextMeta?.label || '新阶段'}」 ✨`;
    }
  }

  return {
    nextPet: {
      ...pet,
      level: nextLevel,
      exp: nextExp,
      maxExp: nextMaxExp,
      stage: nextStage,
      statusBubble: bubble,
      dailyTasks: tasks.map((t) =>
        t.id === taskId ? { ...t, claimed: true } : t
      ),
    },
    rewardSugar: 0,
    evolved,
    previousStage: currentStage,
    nextStage,
    claimedTaskTitle: target.title,
  };
}

export const CANDY_NOTE_UNLOCK_COST = 2;

/**
 * Calculates percentage of unlocked notes in the Sweet Candy Jar (0 to 100).
 */
export function calculateCandyJarProgress(
  candyCount: number,
  candyTarget: number
): number {
  const safeTarget = Math.max(1, candyTarget);
  return Math.min(100, Math.max(0, Math.round((candyCount / safeTarget) * 100)));
}

/**
 * Adds a folded sweet love-note into the jar (unlocked defaults to false, rewardHearts is 0).
 */
export function addSweetCandyNote(
  notes: SweetCandyNote[],
  candyCount: number,
  newNote: Omit<SweetCandyNote, 'id'>
): {
  candyNotes: SweetCandyNote[];
  candyCount: number;
  rewardHearts: number;
} {
  const created: SweetCandyNote = {
    ...newNote,
    unlocked: newNote.unlocked ?? false,
    id: `candy-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  };
  return {
    candyNotes: [created, ...notes],
    candyCount: candyCount + 1,
    rewardHearts: 0,
  };
}

/**
 * Unlocks a specific folded love-note in the jar by spending 2 sugar cubes (`CANDY_NOTE_UNLOCK_COST`).
 * Already unlocked notes can be viewed anytime for 0 sugar cubes.
 */
export function unlockSweetCandyNote(
  notes: SweetCandyNote[],
  noteId: string,
  currentSugar: number
): {
  candyNotes: SweetCandyNote[];
  unlockedNote: SweetCandyNote | null;
  sugarCost: number;
  allowed: boolean;
  newlyUnlocked: boolean;
  reason?: string;
} {
  const target = notes.find((n) => n.id === noteId);
  if (!target) {
    return {
      candyNotes: notes,
      unlockedNote: null,
      sugarCost: 0,
      allowed: false,
      newlyUnlocked: false,
      reason: '未找到对应的小纸条',
    };
  }

  if (target.unlocked) {
    return {
      candyNotes: notes,
      unlockedNote: target,
      sugarCost: 0,
      allowed: true,
      newlyUnlocked: false,
    };
  }

  if (currentSugar < CANDY_NOTE_UNLOCK_COST) {
    return {
      candyNotes: notes,
      unlockedNote: null,
      sugarCost: 0,
      allowed: false,
      newlyUnlocked: false,
      reason: `拆开小纸条需要 ${CANDY_NOTE_UNLOCK_COST} 颗方糖，当前方糖不足哦～`,
    };
  }

  let unlockedItem: SweetCandyNote | null = null;
  const nextNotes = notes.map((item) => {
    if (item.id !== noteId) return item;
    unlockedItem = { ...item, unlocked: true };
    return unlockedItem;
  });

  return {
    candyNotes: nextNotes,
    unlockedNote: unlockedItem,
    sugarCost: CANDY_NOTE_UNLOCK_COST,
    allowed: true,
    newlyUnlocked: true,
  };
}

/**
 * Shakes the Candy Jar to draw a love-note:
 * - If sealed (`!unlocked`) notes exist, spends 2 sugar cubes to randomly unwrap one and permanently unlock it.
 * - If all notes are already unlocked, draws one for free (0 sugar cubes) to reminisce.
 */
export function shakeSweetCandyJar(
  notes: SweetCandyNote[],
  currentSugar: number,
  excludeId?: string,
  indexSeed?: number
): {
  candyNotes: SweetCandyNote[];
  drawnNote: SweetCandyNote | null;
  sugarCost: number;
  allowed: boolean;
  newlyUnlocked: boolean;
  reason?: string;
} {
  if (notes.length === 0) {
    return {
      candyNotes: notes,
      drawnNote: null,
      sugarCost: 0,
      allowed: false,
      newlyUnlocked: false,
      reason: '糖果罐里还没有小纸条，先写一句塞进去吧 ♡',
    };
  }

  const lockedPool = notes.filter((n) => !n.unlocked);
  if (lockedPool.length > 0) {
    if (currentSugar < CANDY_NOTE_UNLOCK_COST) {
      return {
        candyNotes: notes,
        drawnNote: null,
        sugarCost: 0,
        allowed: false,
        newlyUnlocked: false,
        reason: `摇出并拆开小纸条需要 ${CANDY_NOTE_UNLOCK_COST} 颗方糖，快去完成心愿或问答攒方糖吧～`,
      };
    }

    const idx =
      typeof indexSeed === 'number'
        ? Math.abs(indexSeed) % lockedPool.length
        : Math.floor(Math.random() * lockedPool.length);
    const chosen = lockedPool[idx];
    const unlockedRes = unlockSweetCandyNote(notes, chosen.id, currentSugar);
    return {
      candyNotes: unlockedRes.candyNotes,
      drawnNote: unlockedRes.unlockedNote,
      sugarCost: unlockedRes.sugarCost,
      allowed: unlockedRes.allowed,
      newlyUnlocked: unlockedRes.newlyUnlocked,
      reason: unlockedRes.reason,
    };
  }

  // All notes are already unlocked -> free random review
  const reviewPool =
    notes.length > 1 && excludeId
      ? notes.filter((n) => n.id !== excludeId)
      : notes;
  const idx =
    typeof indexSeed === 'number'
      ? Math.abs(indexSeed) % reviewPool.length
      : Math.floor(Math.random() * reviewPool.length);
  const picked = reviewPool[idx];

  return {
    candyNotes: notes,
    drawnNote: picked,
    sugarCost: 0,
    allowed: true,
    newlyUnlocked: false,
  };
}

/**
 * Filters and draws a capsule from the blind box pool.
 */
export function drawBlindBoxCapsule(
  boxes: BlindBoxItem[],
  category: BlindBoxCategory | '全部盲盒',
  indexSeed?: number
): BlindBoxItem | null {
  const pool =
    category === '全部盲盒'
      ? boxes
      : boxes.filter((item) => item.category === category);
  if (pool.length === 0) return null;
  const idx =
    typeof indexSeed === 'number'
      ? Math.abs(indexSeed) % pool.length
      : Math.floor(Math.random() * pool.length);
  return pool[idx];
}

/**
 * Submits partner's answer to a Couple Q&A question and unlocks the card.
 */
export function answerCoupleQA(
  qaList: CoupleQAItem[],
  qaId: string,
  answerText: string,
  role: 'A' | 'B' = 'B'
): {
  coupleQA: CoupleQAItem[];
  unlockedNow: boolean;
  rewardHearts: number;
} {
  const trimmed = answerText.trim();
  if (!trimmed) {
    return { coupleQA: qaList, unlockedNow: false, rewardHearts: 0 };
  }

  let unlockedNow = false;
  const nextList = qaList.map((item) => {
    if (item.id !== qaId) return item;
    const nextA = role === 'A' ? trimmed : item.partnerAAnswer;
    const nextB = role === 'B' ? trimmed : item.partnerBAnswer;
    const bothAnswered = Boolean(nextA.trim() && nextB.trim());
    if (!item.unlocked && bothAnswered) {
      unlockedNow = true;
    }
    return {
      ...item,
      partnerAAnswer: nextA,
      partnerBAnswer: nextB,
      unlocked: item.unlocked || bothAnswered,
    };
  });

  return {
    coupleQA: nextList,
    unlockedNow,
    rewardHearts: unlockedNow ? 2 : 0,
  };
}

export interface HandbookGuideSection {
  id: 'sugar' | 'wishlist' | 'polaroid';
  emoji: string;
  title: string;
  tag: string;
  summary: string;
  tips: string[];
}

export const HANDBOOK_GUIDE_SECTIONS: HandbookGuideSection[] = [
  {
    id: 'sugar',
    emoji: '🍬',
    title: '甜心方糖 · 专属恋爱小货币',
    tag: '攒糖与花糖',
    summary:
      '方糖是你们在共享空间里的甜蜜见证，每一颗都来自双向奔赴的日常互动。',
    tips: [
      '怎么攒：首页拍拍红心互动、打勾完成心愿清单、解锁每日默契问答，每次可收获 1~2 颗方糖。',
      '怎么花：去「点单」兑现专属特权券、给「萌宠」投喂零食升级、或去「糖果罐」拆开TA藏好的情话纸条。',
    ],
  },
  {
    id: 'wishlist',
    emoji: '✨',
    title: '心愿清单 · 一起实现的浪漫',
    tag: '双人打卡',
    summary:
      '把「以后想一起做的事」写进规划页，让每一次期待都有迹可循。',
    tips: [
      '随手许愿：无论是看一场海边日落，还是周末一起逛菜市场做晚饭，都能放进清单分类管理。',
      '打卡奖励：每携手打勾完成一项心愿，恋爱进度条都会往前跳动，并自动掉落方糖奖励。',
    ],
  },
  {
    id: 'polaroid',
    emoji: '📸',
    title: '拍立得相册 · 定格心动瞬间',
    tag: '手账留白',
    summary:
      '用温润的奶油相纸留住散落在日子里的闪光片段，越翻越有温度。',
    tips: [
      '仪式感记录：在首页点击「+ 记录」，选一张插画或相片，附上当时的日期、坐标与心动碎碎念。',
      '同频回味：支持按「日常 / 旅行 / 纪念」筛选翻阅，随时为彼此珍藏的拍立得点亮红心。',
    ],
  },
];

/**
 * Synchronizes partner A & B nicknames across all existing handbook records
 * (candy notes, love letters, blind boxes, plans, custom coupons, and status banners),
 * safely handling swaps (A <-> B) and migrating any leftover seed names ('阿泽' / '小糯').
 */
export function syncPartnerNamesInData(
  input: {
    config: CoupleSpaceConfig;
    plans: PlanItem[];
    menu: MenuItem[];
    memories?: MemoryItem[];
  },
  oldNameA: string,
  oldNameB: string,
  newNameA: string,
  newNameB: string
): {
  config: CoupleSpaceConfig;
  plans: PlanItem[];
  menu: MenuItem[];
  memories: MemoryItem[];
} {
  const tokenA = '\u0000__PARTNER_A__\u0000';
  const tokenB = '\u0000__PARTNER_B__\u0000';

  const replaceNames = (str: string | undefined): string => {
    if (!str) return '';
    let out = str;
    const sourcesA = Array.from(
      new Set([oldNameA.trim(), '阿泽'].filter(Boolean))
    ).sort((a, b) => b.length - a.length);
    const sourcesB = Array.from(
      new Set([oldNameB.trim(), '小糯'].filter(Boolean))
    ).sort((a, b) => b.length - a.length);

    for (const sA of sourcesA) {
      out = out.split(sA).join(tokenA);
    }
    for (const sB of sourcesB) {
      out = out.split(sB).join(tokenB);
    }
    return out.split(tokenA).join(newNameA).split(tokenB).join(newNameB);
  };

  const replaceExactOrEmbedded = (val: string): string => {
    const trimmed = val.trim();
    if (trimmed === oldNameA.trim() || trimmed === '阿泽') return newNameA;
    if (trimmed === oldNameB.trim() || trimmed === '小糯') return newNameB;
    return replaceNames(val);
  };

  const nextConfig: CoupleSpaceConfig = {
    ...input.config,
    partnerAName: newNameA,
    partnerBName: newNameB,
    moodSyncLine: input.config.moodSyncLine
      ? replaceNames(input.config.moodSyncLine)
      : input.config.moodSyncLine,
    lastPingMessage: replaceNames(input.config.lastPingMessage),
    candyNotes: input.config.candyNotes.map((n) => ({
      ...n,
      author: replaceExactOrEmbedded(n.author),
      content: replaceNames(n.content),
    })),
    loveLetters: input.config.loveLetters.map((l) => ({
      ...l,
      from: replaceExactOrEmbedded(l.from),
      title: replaceNames(l.title),
      preview: replaceNames(l.preview),
    })),
    blindBoxes: input.config.blindBoxes.map((b) => ({
      ...b,
      title: replaceNames(b.title),
      hint: replaceNames(b.hint),
    })),
  };

  const nextPlans: PlanItem[] = input.plans.map((p) => ({
    ...p,
    title: replaceNames(p.title),
    note: replaceNames(p.note),
    assignee: replaceNames(p.assignee),
  }));

  const nextMenu: MenuItem[] = input.menu.map((m) => ({
    ...m,
    description: replaceNames(m.description),
    ...(m.assignee ? { assignee: replaceNames(m.assignee) } : {}),
    ...(m.promiseClause
      ? { promiseClause: replaceNames(m.promiseClause) }
      : {}),
  }));

  const nextMemories: MemoryItem[] = (input.memories || []).map((mem) => ({
    ...mem,
    title: replaceNames(mem.title),
    caption: replaceNames(mem.caption),
    location: replaceNames(mem.location),
    ...(mem.partnerTag ? { partnerTag: replaceNames(mem.partnerTag) } : {}),
    ...(mem.backNotes
      ? {
          backNotes: mem.backNotes.map((n) => ({
            ...n,
            author: replaceNames(n.author),
            text: replaceNames(n.text),
          })),
        }
      : {}),
  }));

  return {
    config: nextConfig,
    plans: nextPlans,
    menu: nextMenu,
    memories: nextMemories,
  };
}

/**
 * T05 Intelligent Snapshot Merge (Optimistic Concurrency Resolution):
 * Intelligently merges local dirty snapshot with latest remote snapshot from server (HTTP 409 Conflict),
 * ensuring neither partner's edits are lost:
 * - Memories: union by id, preserving latest edits
 * - Plans: union by id, maintaining completed status if checked by either partner
 * - Menu & Orders: union by id
 * - Candy notes & Love letters: union by id, preserving unlocked states
 * - Q&A: union answers A & B, preserving unlocked status
 * - Pet: monotonically preserves highest level, exp, and merges diary notes
 */
export function appendDeletedId(
  prevDeleted: string[] | undefined,
  ...ids: string[]
): string[] {
  const next = new Set<string>(prevDeleted || []);
  for (const id of ids) {
    if (id) next.add(id);
  }
  return Array.from(next).slice(-400);
}

export function mergeCoupleSnapshots(
  local: CoupleCloudSnapshot,
  remote: CoupleCloudSnapshot
): CoupleCloudSnapshot {
  const deletedSet = new Set<string>([
    ...(remote.config?.deletedIds || []),
    ...(local.config?.deletedIds || []),
  ]);
  const mergedDeletedIds = Array.from(deletedSet).slice(-400);

  // 1. Memories — keep newly created local-only Polaroids at the front (newest-first)
  // while preserving remote relative order and merging likes on shared items.
  const remoteIdSet = new Set<string>();
  const mergedRemoteMemories: MemoryItem[] = [];
  const localById = new Map<string, MemoryItem>();
  for (const m of local.memories || []) {
    if (m && m.id && !deletedSet.has(m.id)) {
      localById.set(m.id, m);
    }
  }
  for (const rMem of remote.memories || []) {
    if (!rMem || !rMem.id || deletedSet.has(rMem.id)) continue;
    remoteIdSet.add(rMem.id);
    const lMem = localById.get(rMem.id);
    mergedRemoteMemories.push(
      lMem ? mergeMemoryItemWithLikes(rMem, lMem) : rMem
    );
  }
  const localOnlyMemories: MemoryItem[] = [];
  for (const lMem of local.memories || []) {
    if (!lMem || !lMem.id || deletedSet.has(lMem.id)) continue;
    if (!remoteIdSet.has(lMem.id)) {
      localOnlyMemories.push(lMem);
    }
  }
  const mergedMemories = [...localOnlyMemories, ...mergedRemoteMemories];

  // 2. Plans
  const planMap = new Map<string, PlanItem>();
  for (const p of remote.plans || []) {
    if (!deletedSet.has(p.id)) planMap.set(p.id, { ...p });
  }
  for (const p of local.plans || []) {
    if (deletedSet.has(p.id)) continue;
    if (planMap.has(p.id)) {
      const existing = planMap.get(p.id)!;
      planMap.set(p.id, {
        ...existing,
        ...p,
        completed: existing.completed || p.completed,
      });
    } else {
      planMap.set(p.id, { ...p });
    }
  }
  const mergedPlans = Array.from(planMap.values());

  // 3. Menu
  const menuMap = new Map<string, MenuItem>();
  for (const m of remote.menu || []) {
    if (!deletedSet.has(m.id)) menuMap.set(m.id, m);
  }
  for (const m of local.menu || []) {
    if (!deletedSet.has(m.id)) menuMap.set(m.id, m);
  }
  const mergedMenu = Array.from(menuMap.values());

  // 4. Orders
  const mergedOrders = mergeKitchenOrders(
    local.orders || [],
    remote.orders || [],
    deletedSet
  );

  // 5. Config sub-entities (candyNotes, loveLetters, blindBoxes, coupleQAs)
  const candyMap = new Map<string, SweetCandyNote>();
  for (const c of remote.config?.candyNotes || []) {
    if (!deletedSet.has(c.id)) candyMap.set(c.id, { ...c });
  }
  for (const c of local.config?.candyNotes || []) {
    if (deletedSet.has(c.id)) continue;
    if (candyMap.has(c.id)) {
      const existing = candyMap.get(c.id)!;
      candyMap.set(c.id, {
        ...c,
        unlocked: existing.unlocked || c.unlocked,
      });
    } else {
      candyMap.set(c.id, { ...c });
    }
  }

  const letterMap = new Map();
  for (const l of remote.config?.loveLetters || []) {
    if (!deletedSet.has(l.id)) letterMap.set(l.id, l);
  }
  for (const l of local.config?.loveLetters || []) {
    if (!deletedSet.has(l.id)) letterMap.set(l.id, l);
  }

  const blindBoxMap = new Map();
  for (const b of remote.config?.blindBoxes || []) {
    if (!deletedSet.has(b.id)) blindBoxMap.set(b.id, b);
  }
  for (const b of local.config?.blindBoxes || []) {
    if (!deletedSet.has(b.id)) blindBoxMap.set(b.id, b);
  }

  const qaMap = new Map<string, CoupleQAItem>();
  for (const q of remote.config?.coupleQA || []) {
    if (!deletedSet.has(q.id)) qaMap.set(q.id, { ...q });
  }
  for (const q of local.config?.coupleQA || []) {
    if (deletedSet.has(q.id)) continue;
    if (qaMap.has(q.id)) {
      const ex = qaMap.get(q.id)!;
      qaMap.set(q.id, {
        ...ex,
        ...q,
        partnerAAnswer: q.partnerAAnswer || ex.partnerAAnswer,
        partnerBAnswer: q.partnerBAnswer || ex.partnerBAnswer,
        unlocked: ex.unlocked || q.unlocked,
      });
    } else {
      qaMap.set(q.id, { ...q });
    }
  }

  const customMoodMap = new Map<string, CustomMoodPreset>();
  for (const cm of remote.config?.customMoodPresets || []) {
    if (!deletedSet.has(cm.id)) customMoodMap.set(cm.id, { ...cm });
  }
  for (const cm of local.config?.customMoodPresets || []) {
    if (!deletedSet.has(cm.id)) customMoodMap.set(cm.id, { ...cm });
  }

  const pickFresherRoleMood = (
    localTs: string | undefined,
    remoteTs: string | undefined
  ): 'local' | 'remote' => {
    const lt = localTs ? Date.parse(localTs) : 0;
    const rt = remoteTs ? Date.parse(remoteTs) : 0;
    if (rt > lt) return 'remote';
    return 'local';
  };

  const aSource =
    pickFresherRoleMood(
      local.config?.partnerAMoodUpdatedAt,
      remote.config?.partnerAMoodUpdatedAt
    ) === 'remote'
      ? remote.config
      : local.config;
  const bSource =
    pickFresherRoleMood(
      local.config?.partnerBMoodUpdatedAt,
      remote.config?.partnerBMoodUpdatedAt
    ) === 'remote'
      ? remote.config
      : local.config;

  const heroCoverSource =
    pickFresherRoleMood(
      local.config?.heroCoverUpdatedAt,
      remote.config?.heroCoverUpdatedAt
    ) === 'remote'
      ? remote.config
      : local.config;

  const quickPingSource =
    pickFresherRoleMood(
      local.config?.quickPingAt,
      remote.config?.quickPingAt
    ) === 'remote'
      ? remote.config
      : local.config;

  const mergedCandyNotes = Array.from(candyMap.values());

  const mergedConfig: CoupleSpaceConfig = {
    ...(remote.config || local.config),
    ...(local.config || {}),
    partnerASticker: aSource?.partnerASticker ?? local.config?.partnerASticker,
    partnerAMood: aSource?.partnerAMood ?? local.config?.partnerAMood,
    partnerAMoodNote: aSource?.partnerAMoodNote,
    partnerAMoodUpdatedAt: aSource?.partnerAMoodUpdatedAt,
    partnerBSticker: bSource?.partnerBSticker ?? local.config?.partnerBSticker,
    partnerBMood: bSource?.partnerBMood ?? local.config?.partnerBMood,
    partnerBMoodNote: bSource?.partnerBMoodNote,
    partnerBMoodUpdatedAt: bSource?.partnerBMoodUpdatedAt,
    heroCoverMode: heroCoverSource?.heroCoverMode,
    heroCoverUrl: heroCoverSource?.heroCoverUrl,
    heroCoverMemoryId: heroCoverSource?.heroCoverMemoryId,
    heroCoverSlideIndex: heroCoverSource?.heroCoverSlideIndex,
    heroCoverPosition: heroCoverSource?.heroCoverPosition,
    heroCoverUpdatedAt: heroCoverSource?.heroCoverUpdatedAt,
    quickPingFrom: quickPingSource?.quickPingFrom,
    quickPingBadge: quickPingSource?.quickPingBadge,
    quickPingNote: quickPingSource?.quickPingNote,
    quickPingAt: quickPingSource?.quickPingAt,
    customMoodPresets: Array.from(customMoodMap.values()),
    candyNotes: mergedCandyNotes,
    candyCount: mergedCandyNotes.length,
    loveLetters: Array.from(letterMap.values()),
    blindBoxes: Array.from(blindBoxMap.values()),
    coupleQA: Array.from(qaMap.values()),
    ...(mergedDeletedIds.length > 0 ? { deletedIds: mergedDeletedIds } : {}),
  };

  // 6. Pet state
  const diaryMap = new Map();
  for (const d of remote.pet?.diary || []) {
    if (!deletedSet.has(d.id)) diaryMap.set(d.id, d);
  }
  for (const d of local.pet?.diary || []) {
    if (!deletedSet.has(d.id)) diaryMap.set(d.id, d);
  }

  const mergedPet: PetState = {
    ...(remote.pet || local.pet),
    ...(local.pet || {}),
    level: Math.max(local.pet?.level || 1, remote.pet?.level || 1),
    exp: Math.max(local.pet?.exp || 0, remote.pet?.exp || 0),
    diary: Array.from(diaryMap.values()),
  };

  const mergedRewarded = Array.from(
    new Set([...(remote.rewardedPlanIds || []), ...(local.rewardedPlanIds || [])])
  );

  return {
    config: mergedConfig,
    memories: mergedMemories,
    plans: mergedPlans,
    menu: mergedMenu,
    orders: mergedOrders,
    pet: mergedPet,
    rewardedPlanIds: mergedRewarded,
  };
}

/**
 * Protects non-deleted local Polaroid memories from being wiped out when an
 * incoming remote sync/poll arrives before local upload finishes or when a
 * stale device snapshot lacks recently created memories.
 */
export function rescueNonDeletedMemories(
  sourceMemories: MemoryItem[] | undefined,
  targetMemories: MemoryItem[] | undefined,
  deletedIds?: string[]
): { memories: MemoryItem[]; rescuedIds: string[] } {
  const deletedSet = new Set<string>(deletedIds || []);
  const cleanTarget = (targetMemories || []).filter(
    (m) => m && m.id && !deletedSet.has(m.id)
  );
  const targetIdSet = new Set<string>(cleanTarget.map((m) => m.id));
  const rescued: MemoryItem[] = [];
  const rescuedIds: string[] = [];

  for (const m of sourceMemories || []) {
    if (!m || !m.id || deletedSet.has(m.id)) continue;
    if (!targetIdSet.has(m.id)) {
      targetIdSet.add(m.id);
      rescued.push(m);
      rescuedIds.push(m.id);
    }
  }

  if (rescued.length === 0) {
    return { memories: cleanTarget, rescuedIds: [] };
  }
  return {
    memories: [...rescued, ...cleanTarget],
    rescuedIds,
  };
}

function isUploadedServerMediaUrl(url: unknown): url is string {
  return (
    typeof url === 'string' &&
    (url.startsWith('/api/photos/') ||
      url.startsWith('/api/audio/') ||
      url.startsWith('/api/videos/'))
  );
}

function isInlineBase64MediaUrl(url: unknown): url is string {
  return (
    typeof url === 'string' &&
    (url.startsWith('data:image/') || url.startsWith('data:audio/'))
  );
}

/**
 * Adopts clean `/api/photos/:id` and `/api/audio/:id` URLs returned from an
 * in-flight `saveCloudState` response into the live React snapshot WITHOUT
 * clobbering any memories, edits, or items added while the network request was in flight.
 */
export function adoptSanitizedMediaIntoSnapshot(
  live: CoupleCloudSnapshot,
  sanitized: CoupleCloudSnapshot
): CoupleCloudSnapshot {
  const sanitizedMemById = new Map<string, MemoryItem>();
  for (const m of sanitized.memories || []) {
    if (m && m.id) sanitizedMemById.set(m.id, m);
  }

  let memoriesChanged = false;
  const nextMemories = (live.memories || []).map((mem) => {
    const clean = sanitizedMemById.get(mem.id);
    if (!clean) return mem;

    let itemChanged = false;
    let nextPhotoUrl = mem.photoDataUrl;
    if (
      isInlineBase64MediaUrl(mem.photoDataUrl) &&
      isUploadedServerMediaUrl(clean.photoDataUrl)
    ) {
      nextPhotoUrl = clean.photoDataUrl;
      itemChanged = true;
    }

    let nextVoiceUrl = mem.voiceStickerUrl;
    if (
      isInlineBase64MediaUrl(mem.voiceStickerUrl) &&
      isUploadedServerMediaUrl(clean.voiceStickerUrl)
    ) {
      nextVoiceUrl = clean.voiceStickerUrl;
      itemChanged = true;
    }

    let nextExtra = mem.extraPhotos;
    if (
      Array.isArray(mem.extraPhotos) &&
      Array.isArray(clean.extraPhotos) &&
      mem.extraPhotos.length === clean.extraPhotos.length
    ) {
      let extraChanged = false;
      const mappedExtra = mem.extraPhotos.map((ep, idx) => {
        const cleanEp = clean.extraPhotos?.[idx];
        if (
          ep &&
          cleanEp &&
          isInlineBase64MediaUrl(ep.photoDataUrl) &&
          isUploadedServerMediaUrl(cleanEp.photoDataUrl)
        ) {
          extraChanged = true;
          return { ...ep, photoDataUrl: cleanEp.photoDataUrl };
        }
        return ep;
      });
      if (extraChanged) {
        nextExtra = mappedExtra;
        itemChanged = true;
      }
    }

    if (!itemChanged) return mem;
    memoriesChanged = true;
    return {
      ...mem,
      photoDataUrl: nextPhotoUrl,
      voiceStickerUrl: nextVoiceUrl,
      ...(nextExtra !== undefined ? { extraPhotos: nextExtra } : {}),
    };
  });

  const sanitizedMenuById = new Map<string, MenuItem>();
  for (const item of sanitized.menu || []) {
    if (item && item.id) sanitizedMenuById.set(item.id, item);
  }

  let menuChanged = false;
  const nextMenu = (live.menu || []).map((item) => {
    const clean = sanitizedMenuById.get(item.id);
    if (
      clean &&
      isInlineBase64MediaUrl(item.customCoverUrl) &&
      isUploadedServerMediaUrl(clean.customCoverUrl)
    ) {
      menuChanged = true;
      return { ...item, customCoverUrl: clean.customCoverUrl };
    }
    return item;
  });

  let nextConfig = live.config;
  if (live.config && sanitized.config) {
    let cfgChanged = false;
    const patchedConfig = { ...live.config };
    if (
      isInlineBase64MediaUrl(live.config.partnerAAvatar) &&
      isUploadedServerMediaUrl(sanitized.config.partnerAAvatar)
    ) {
      patchedConfig.partnerAAvatar = sanitized.config.partnerAAvatar;
      cfgChanged = true;
    }
    if (
      isInlineBase64MediaUrl(live.config.partnerBAvatar) &&
      isUploadedServerMediaUrl(sanitized.config.partnerBAvatar)
    ) {
      patchedConfig.partnerBAvatar = sanitized.config.partnerBAvatar;
      cfgChanged = true;
    }
    if (
      isInlineBase64MediaUrl(live.config.heroCoverUrl) &&
      isUploadedServerMediaUrl(sanitized.config.heroCoverUrl)
    ) {
      patchedConfig.heroCoverUrl = sanitized.config.heroCoverUrl;
      cfgChanged = true;
    }
    if (cfgChanged) {
      nextConfig = patchedConfig;
    }
  }

  if (!memoriesChanged && !menuChanged && nextConfig === live.config) {
    return live;
  }

  return {
    ...live,
    config: nextConfig,
    memories: memoriesChanged ? nextMemories : live.memories,
    menu: menuChanged ? nextMenu : live.menu,
  };
}

function clampPhotoPositionCoord(val: unknown): number {
  const num = typeof val === 'number' && Number.isFinite(val) ? val : 50;
  return Math.min(100, Math.max(0, Math.round(num)));
}

export function normalizePhotoPosition(
  pos?: { x?: number; y?: number } | null
): { x: number; y: number } {
  return {
    x: clampPhotoPositionCoord(pos?.x),
    y: clampPhotoPositionCoord(pos?.y),
  };
}

function normalizeLiveVideoUrl(
  url: unknown,
  allowEphemeral = false
): string | undefined {
  if (typeof url !== 'string') return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (
    trimmed.startsWith('/api/videos/') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://')
  ) {
    return trimmed;
  }
  if (allowEphemeral && trimmed.startsWith('blob:')) {
    return trimmed;
  }
  return undefined;
}

function normalizeLiveDurationMs(val: unknown): number | undefined {
  if (typeof val !== 'number' || !Number.isFinite(val) || val <= 0) {
    return undefined;
  }
  return Math.min(60_000, Math.max(100, Math.round(val)));
}

/**
 * Resolves all photos attached to a Polaroid memory (cover + extraPhotos),
 * keeping full backward compatibility with legacy single-photo cards and capping at 9.
 * Preserves optional Live Photo video metadata per frame.
 */
export function resolveMemoryPhotos(
  memory?: Pick<
    MemoryItem,
    'photoDataUrl' | 'photoPosition' | 'liveVideoUrl' | 'liveDurationMs' | 'extraPhotos'
  > | null
): PolaroidPhotoFrame[] {
  if (!memory) return [];
  const frames: PolaroidPhotoFrame[] = [];
  if (typeof memory.photoDataUrl === 'string' && memory.photoDataUrl.trim()) {
    const liveVideoUrl = normalizeLiveVideoUrl(memory.liveVideoUrl, true);
    const liveDurationMs = liveVideoUrl
      ? normalizeLiveDurationMs(memory.liveDurationMs)
      : undefined;
    frames.push({
      photoDataUrl: memory.photoDataUrl.trim(),
      photoPosition: normalizePhotoPosition(memory.photoPosition),
      ...(liveVideoUrl ? { liveVideoUrl } : {}),
      ...(liveDurationMs !== undefined ? { liveDurationMs } : {}),
    });
  }
  if (Array.isArray(memory.extraPhotos)) {
    for (const item of memory.extraPhotos) {
      if (
        item &&
        typeof item.photoDataUrl === 'string' &&
        item.photoDataUrl.trim() &&
        frames.length < MAX_POLAROID_PHOTOS
      ) {
        const liveVideoUrl = normalizeLiveVideoUrl(item.liveVideoUrl, true);
        const liveDurationMs = liveVideoUrl
          ? normalizeLiveDurationMs(item.liveDurationMs)
          : undefined;
        frames.push({
          photoDataUrl: item.photoDataUrl.trim(),
          photoPosition: normalizePhotoPosition(item.photoPosition),
          ...(liveVideoUrl ? { liveVideoUrl } : {}),
          ...(liveDurationMs !== undefined ? { liveDurationMs } : {}),
        });
      }
    }
  }
  return frames.slice(0, MAX_POLAROID_PHOTOS);
}

/**
 * Splits a multi-photo array back into backward-compatible MemoryItem fields
 * (photoDataUrl/photoPosition/liveVideoUrl for frame 0, extraPhotos for frames 1..8).
 * Ephemeral blob:/data: video URLs are stripped so they never pollute cloud snapshots.
 */
export function serializeMemoryPhotos(
  frames: Array<Partial<PolaroidPhotoFrame> | null | undefined>
): Pick<
  MemoryItem,
  'photoDataUrl' | 'photoPosition' | 'liveVideoUrl' | 'liveDurationMs' | 'extraPhotos'
> {
  const clean: PolaroidPhotoFrame[] = [];
  for (const item of frames) {
    if (
      item &&
      typeof item.photoDataUrl === 'string' &&
      item.photoDataUrl.trim() &&
      clean.length < MAX_POLAROID_PHOTOS
    ) {
      const liveVideoUrl = normalizeLiveVideoUrl(item.liveVideoUrl, false);
      const liveDurationMs = liveVideoUrl
        ? normalizeLiveDurationMs(item.liveDurationMs)
        : undefined;
      clean.push({
        photoDataUrl: item.photoDataUrl.trim(),
        photoPosition: normalizePhotoPosition(item.photoPosition),
        ...(liveVideoUrl ? { liveVideoUrl } : {}),
        ...(liveDurationMs !== undefined ? { liveDurationMs } : {}),
      });
    }
  }
  if (clean.length === 0) {
    return {};
  }
  return {
    photoDataUrl: clean[0].photoDataUrl,
    photoPosition: clean[0].photoPosition,
    ...(clean[0].liveVideoUrl ? { liveVideoUrl: clean[0].liveVideoUrl } : {}),
    ...(clean[0].liveDurationMs !== undefined
      ? { liveDurationMs: clean[0].liveDurationMs }
      : {}),
    ...(clean.length > 1 ? { extraPhotos: clean.slice(1) } : {}),
  };
}

/**
 * Returns a clean updated MemoryItem whose photo fields reflect the edited frame list,
 * removing stale photoDataUrl / liveVideoUrl / extraPhotos keys when frames are deleted or reordered.
 */
export function applySerializedPhotosToMemory(
  memory: MemoryItem,
  frames: Array<Partial<PolaroidPhotoFrame> | null | undefined>
): MemoryItem {
  const {
    photoDataUrl: _oldUrl,
    photoPosition: _oldPos,
    liveVideoUrl: _oldLiveUrl,
    liveDurationMs: _oldLiveDur,
    extraPhotos: _oldExtra,
    ...rest
  } = memory;
  const serialized = serializeMemoryPhotos(frames);
  return {
    ...rest,
    ...serialized,
  };
}

/**
 * Builds a compact, immutable quote snapshot for a chat reply bubble.
 */
export function buildChatReplyQuote(
  msg: ChatMessageItem,
  config: Pick<CoupleSpaceConfig, 'partnerAName' | 'partnerBName'>
): ChatReplyQuote {
  const senderName =
    msg.senderRole === 'AI'
      ? '小鱼'
      : msg.senderRole === 'A'
      ? config.partnerAName || '哥哥'
      : config.partnerBName || '姐姐';

  let preview = '';
  if (msg.type === 'image') {
    preview = '[相片]';
  } else if (msg.type === 'audio') {
    const sec =
      typeof msg.audioDurationSec === 'number' && msg.audioDurationSec > 0
        ? Math.min(30, Math.max(1, Math.round(msg.audioDurationSec)))
        : 10;
    preview = `[语音 ${sec}"]`;
  } else {
    const normalized = String(msg.content || '').replace(/\s+/g, ' ').trim();
    if (!normalized) {
      preview = msg.audioUrl ? '[语音消息]' : '[消息]';
    } else if (normalized.length > 56) {
      preview = `${normalized.slice(0, 55)}…`;
    } else {
      preview = normalized;
    }
  }

  return {
    id: msg.id,
    senderRole: msg.senderRole,
    senderName,
    type: msg.type,
    preview,
  };
}

export interface HeroCelebrationState {
  isCelebration: boolean;
  reason: 'anniversary' | 'special_day' | 'hundred_days' | 'custom' | null;
  badgeLabel: string;
  headline: string;
}

function parseYmdParts(
  dateStr?: string
): { year: number; month: number; day: number } | null {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return { year: parts[0], month: parts[1], day: parts[2] };
}

/**
 * Determines whether today triggers the Hero Card celebration mode based on
 * the couple's primary anniversary, special numeric days, 100-day milestones,
 * or user-defined custom anniversaries.
 */
export function resolveHeroCelebrationState(
  anniversaryDate: string,
  nowDateStr: string = getTodayDateString(),
  customAnniversaries?: CustomAnniversaryItem[]
): HeroCelebrationState {
  const daysTogether = calculateDaysTogether(anniversaryDate, nowDateStr);
  const startParts = parseYmdParts(anniversaryDate);
  const nowParts = parseYmdParts(nowDateStr);

  if (
    startParts &&
    nowParts &&
    startParts.month === nowParts.month &&
    startParts.day === nowParts.day
  ) {
    const years = nowParts.year - startParts.year;
    if (years >= 1) {
      return {
        isCelebration: true,
        reason: 'anniversary',
        badgeLabel: `相恋 ${years} 周年`,
        headline: `今天是你们相恋第 ${years} 周年，周年快乐 ♡`,
      };
    }
    if (years === 0 && daysTogether === 1) {
      return {
        isCelebration: true,
        reason: 'anniversary',
        badgeLabel: '纪念起点 Day 1',
        headline: '属于你们的手账故事今天正式开启啦 ♡',
      };
    }
  }

  if (daysTogether === 520) {
    return {
      isCelebration: true,
      reason: 'special_day',
      badgeLabel: '520 心动纪念',
      headline: '相恋第 520 天，满屏心动都给你 ♡',
    };
  }

  if (daysTogether === 1314) {
    return {
      isCelebration: true,
      reason: 'special_day',
      badgeLabel: '1314 一生一世',
      headline: '相伴第 1314 天，往后继续并肩看世界 ♡',
    };
  }

  if (daysTogether === 30) {
    return {
      isCelebration: true,
      reason: 'hundred_days',
      badgeLabel: '相恋满月 30 天',
      headline: '不知不觉一起甜了整整 30 天啦 ✨',
    };
  }

  if (daysTogether > 0 && daysTogether % 100 === 0) {
    return {
      isCelebration: true,
      reason: 'hundred_days',
      badgeLabel: `第 ${daysTogether} 天纪念`,
      headline: `恭喜解锁相伴第 ${daysTogether} 天里程碑 ✨`,
    };
  }

  if (Array.isArray(customAnniversaries) && nowParts) {
    for (const item of customAnniversaries) {
      if (!item || !item.date || !item.title) continue;
      const itemParts = parseYmdParts(item.date);
      if (!itemParts) continue;
      const exactMatch = item.date === nowDateStr;
      const annualRecurringMatch =
        itemParts.year <= nowParts.year &&
        itemParts.month === nowParts.month &&
        itemParts.day === nowParts.day;
      if (exactMatch || annualRecurringMatch) {
        return {
          isCelebration: true,
          reason: 'custom',
          badgeLabel: item.title,
          headline: `今天是「${item.title}」，记得给彼此一个拥抱 ♡`,
        };
      }
    }
  }

  return {
    isCelebration: false,
    reason: null,
    badgeLabel: '',
    headline: '',
  };
}

export interface ResolvedHeroCover {
  active: boolean;
  mode: 'default' | 'custom' | 'memory';
  imageUrl: string | null;
  position: { x: number; y: number };
  scale: number;
  memoryTitle?: string;
}

export function clampHeroCoverScale(raw?: number | null): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return 1;
  return Math.round(Math.min(2.2, Math.max(1, raw)) * 100) / 100;
}

/**
 * Resolves the Hero Card cover strictly from explicit user choice in config.
 * Never auto-picks pinned or recent Polaroid photos unless manually chosen.
 */
export function resolveHeroCoverImage(
  config: Pick<
    CoupleSpaceConfig,
    | 'heroCoverMode'
    | 'heroCoverUrl'
    | 'heroCoverMemoryId'
    | 'heroCoverSlideIndex'
    | 'heroCoverPosition'
  >,
  memories: MemoryItem[]
): ResolvedHeroCover {
  const resolvedScale = clampHeroCoverScale(config.heroCoverPosition?.scale);

  if (config.heroCoverMode === 'memory' && config.heroCoverMemoryId) {
    const matched = memories.find((m) => m.id === config.heroCoverMemoryId);
    if (matched) {
      const frames = resolveMemoryPhotos(matched);
      if (frames.length > 0) {
        const rawIdx =
          typeof config.heroCoverSlideIndex === 'number' &&
          Number.isFinite(config.heroCoverSlideIndex)
            ? Math.trunc(config.heroCoverSlideIndex)
            : 0;
        const safeIdx = Math.max(0, Math.min(frames.length - 1, rawIdx));
        const frame = frames[safeIdx];
        if (frame?.photoDataUrl) {
          return {
            active: true,
            mode: 'memory',
            imageUrl: frame.photoDataUrl,
            position: normalizePhotoPosition(
              config.heroCoverPosition ?? frame.photoPosition
            ),
            scale: resolvedScale,
            memoryTitle: matched.title,
          };
        }
      }
    }
  }

  if (
    config.heroCoverMode === 'custom' &&
    typeof config.heroCoverUrl === 'string' &&
    config.heroCoverUrl.trim()
  ) {
    return {
      active: true,
      mode: 'custom',
      imageUrl: config.heroCoverUrl.trim(),
      position: normalizePhotoPosition(config.heroCoverPosition),
      scale: resolvedScale,
    };
  }

  return {
    active: false,
    mode: 'default',
    imageUrl: null,
    position: { x: 50, y: 50 },
    scale: 1,
  };
}

export interface ActiveQuickPingBubble {
  fromRole: PartnerRole;
  badge: string;
  note?: string;
  createdAt: string;
}

export const QUICK_PING_TTL_MS = 12 * 60 * 60 * 1000;

/**
 * Resolves the active quick-ping speech bubble for the「今日心情」wall.
 * Automatically expires after 12 hours or when explicitly cleared.
 */
export function resolveActiveQuickPing(
  config: Pick<
    CoupleSpaceConfig,
    'quickPingFrom' | 'quickPingBadge' | 'quickPingNote' | 'quickPingAt'
  >,
  nowMs: number = Date.now()
): ActiveQuickPingBubble | null {
  if (
    (config.quickPingFrom !== 'A' && config.quickPingFrom !== 'B') ||
    typeof config.quickPingBadge !== 'string' ||
    !config.quickPingBadge.trim() ||
    typeof config.quickPingAt !== 'string' ||
    !config.quickPingAt
  ) {
    return null;
  }

  const ts = Date.parse(config.quickPingAt);
  if (!Number.isFinite(ts) || nowMs - ts > QUICK_PING_TTL_MS) {
    return null;
  }

  const cleanBadge = config.quickPingBadge.trim().slice(0, 16);
  const cleanNote =
    typeof config.quickPingNote === 'string'
      ? config.quickPingNote.trim().slice(0, 24)
      : '';

  return {
    fromRole: config.quickPingFrom,
    badge: cleanBadge,
    ...(cleanNote ? { note: cleanNote } : {}),
    createdAt: config.quickPingAt,
  };
}

/**
 * Resolves per-role like state for a Polaroid memory.
 * Treats legacy auto-created `likedByMe: true` (without `likedByRoles`)
 * as unliked so old photos never show phantom pre-filled red hearts.
 */
export function resolveMemoryLikeState(
  memory: Pick<MemoryItem, 'likes' | 'likedByMe' | 'likedByRoles'>,
  myRole: PartnerRole = 'B'
): { likedByMe: boolean; likeCount: number } {
  if (Array.isArray(memory.likedByRoles)) {
    const uniqueRoles = Array.from(
      new Set(
        memory.likedByRoles.filter(
          (r): r is PartnerRole => r === 'A' || r === 'B'
        )
      )
    );
    return {
      likedByMe: uniqueRoles.includes(myRole),
      likeCount: uniqueRoles.length,
    };
  }

  // Legacy items saved before per-role likedByRoles existed were auto-seeded
  // with { likes: 1, likedByMe: true } on creation; strip that phantom +1.
  const rawLikes = typeof memory.likes === 'number' && Number.isFinite(memory.likes)
    ? memory.likes
    : 0;
  const normalizedCount = memory.likedByMe
    ? Math.max(0, rawLikes - 1)
    : Math.max(0, rawLikes);

  return {
    likedByMe: false,
    likeCount: normalizedCount,
  };
}

export function toggleMemoryLikeForRole(
  memory: MemoryItem,
  myRole: PartnerRole,
  nowIso: string = new Date().toISOString()
): { memory: MemoryItem; nextLiked: boolean } {
  const baseRoles: PartnerRole[] = Array.isArray(memory.likedByRoles)
    ? Array.from(
        new Set(
          memory.likedByRoles.filter(
            (r): r is PartnerRole => r === 'A' || r === 'B'
          )
        )
      )
    : [];

  const wasLiked = baseRoles.includes(myRole);
  const nextRoles: PartnerRole[] = wasLiked
    ? baseRoles.filter((r) => r !== myRole)
    : [...baseRoles, myRole];

  return {
    nextLiked: !wasLiked,
    memory: {
      ...memory,
      likedByRoles: nextRoles,
      likedByAt: {
        ...(memory.likedByAt || {}),
        [myRole]: nowIso,
      },
      likedByMe: false,
      likes: nextRoles.length,
    },
  };
}

export function mergeMemoryItemWithLikes(
  remoteMem: MemoryItem,
  localMem: MemoryItem
): MemoryItem {
  const remoteHasRoles = Array.isArray(remoteMem.likedByRoles);
  const localHasRoles = Array.isArray(localMem.likedByRoles);

  if (!remoteHasRoles && !localHasRoles) {
    return localMem;
  }

  if (remoteHasRoles && !localHasRoles) {
    return {
      ...localMem,
      likedByRoles: remoteMem.likedByRoles,
      likedByAt: remoteMem.likedByAt,
      likedByMe: false,
      likes: remoteMem.likedByRoles!.length,
    };
  }

  if (localHasRoles && !remoteHasRoles) {
    return {
      ...localMem,
      likedByMe: false,
      likes: localMem.likedByRoles!.length,
    };
  }

  const nextRoles: PartnerRole[] = [];
  const nextAt: Partial<Record<PartnerRole, string>> = {};
  for (const role of ['A', 'B'] as const) {
    const rTs = Date.parse(remoteMem.likedByAt?.[role] || '') || 0;
    const lTs = Date.parse(localMem.likedByAt?.[role] || '') || 0;
    const rLiked = remoteMem.likedByRoles!.includes(role);
    const lLiked = localMem.likedByRoles!.includes(role);
    const useRemote =
      rTs === 0 && lTs === 0 ? rLiked && !lLiked : rTs > lTs;
    const finalLiked = useRemote ? rLiked : lLiked;
    if (finalLiked) nextRoles.push(role);
    const chosenAt = useRemote
      ? remoteMem.likedByAt?.[role]
      : localMem.likedByAt?.[role] || remoteMem.likedByAt?.[role];
    if (chosenAt) nextAt[role] = chosenAt;
  }

  return {
    ...localMem,
    likedByRoles: nextRoles,
    ...(Object.keys(nextAt).length > 0 ? { likedByAt: nextAt } : {}),
    likedByMe: false,
    likes: nextRoles.length,
  };
}

const KITCHEN_ORDER_STATUS_WEIGHT: Record<KitchenOrder['status'], number> = {
  待TA接单: 1,
  甜蜜兑现中: 2,
  已温柔兑现: 3,
  已取消: 4,
};

/**
 * Returns true once an order is archived/completed for history display.
 * Legacy fulfilled orders saved before `fulfilledAt` existed are auto-closed.
 */
export function isOrderClosedForHistory(order: KitchenOrder): boolean {
  if (order.closedAt) return true;
  if (order.status === '已取消') return true;
  if (order.status === '已温柔兑现' && !order.fulfilledAt) return true;
  return false;
}

/**
 * Determines whether an order should stay in the active workspace for `myRole`.
 * Once the fulfiller marks an order fulfilled, it closes out of their active view immediately,
 * while remaining briefly visible as a 1-tap dismissible receipt for the requester until closed.
 */
export function isOrderActiveForRole(
  order: KitchenOrder,
  myRole: PartnerRole
): boolean {
  if (isOrderClosedForHistory(order)) return false;
  if (order.status === '已温柔兑现') {
    if (order.fulfilledBy === myRole) return false;
    if (order.fromRole && order.fromRole !== myRole) return false;
    return true;
  }
  return true;
}

export function isOrderAwaitingMyFulfillment(
  order: KitchenOrder,
  myRole: PartnerRole
): boolean {
  if (isOrderClosedForHistory(order)) return false;
  if (order.status !== '待TA接单' && order.status !== '甜蜜兑现中') {
    return false;
  }
  return !order.fromRole || order.fromRole !== myRole;
}

export function mergeKitchenOrders(
  localOrders: KitchenOrder[],
  remoteOrders: KitchenOrder[],
  deletedSet: Set<string> = new Set()
): KitchenOrder[] {
  const orderMap = new Map<string, KitchenOrder>();

  const upsert = (incoming: KitchenOrder) => {
    if (!incoming || !incoming.id || deletedSet.has(incoming.id)) return;
    const existing = orderMap.get(incoming.id);
    if (!existing) {
      orderMap.set(incoming.id, { ...incoming });
      return;
    }

    const existingW = KITCHEN_ORDER_STATUS_WEIGHT[existing.status] || 0;
    const incomingW = KITCHEN_ORDER_STATUS_WEIGHT[incoming.status] || 0;
    const existingTs = Date.parse(existing.updatedAt || '') || 0;
    const incomingTs = Date.parse(incoming.updatedAt || '') || 0;

    const winner =
      incomingW > existingW
        ? incoming
        : existingW > incomingW
        ? existing
        : incomingTs >= existingTs
        ? incoming
        : existing;
    const loser = winner === incoming ? existing : incoming;

    orderMap.set(incoming.id, {
      ...loser,
      ...winner,
      closedAt: winner.closedAt || loser.closedAt,
      fulfilledAt: winner.fulfilledAt || loser.fulfilledAt,
      fulfilledBy: winner.fulfilledBy || loser.fulfilledBy,
      createdAtTs: winner.createdAtTs ?? loser.createdAtTs,
      updatedAt: winner.updatedAt || loser.updatedAt,
    });
  };

  for (const o of remoteOrders || []) upsert(o);
  for (const o of localOrders || []) upsert(o);

  return Array.from(orderMap.values()).sort(
    (a, b) => (b.createdAtTs || 0) - (a.createdAtTs || 0)
  );
}






