export type NavTabId = 'home' | 'chat' | 'order' | 'pet' | 'more';

export type MemoryCategory = '全部回忆' | '甜蜜日常' | '旅行足迹' | '纪念日';

export type IllustrationScene =
  | 'cafe_date'
  | 'sunset_beach'
  | 'picnic_cake'
  | 'cinema_night'
  | 'pottery_studio'
  | 'snow_fireworks'
  | 'sakura_train'
  | 'camping_starlight'
  | 'bookshop_rain'
  | 'ferris_wheel';

export type PolaroidFrameStyle =
  | 'classic_cream'
  | 'washi_tape'
  | 'doodle_sketch'
  | 'date_stamp'
  | 'lace_ribbon'
  | 'film_diary'
  | 'cherry_blossom'
  | 'starry_sparkle'
  | 'film_sprocket'
  | 'love_ticket'
  | 'cat_ears'
  | 'botanical_leaf'
  | 'magazine_cover'
  | 'gingham_picnic'
  | 'wax_seal'
  | 'music_player'
  | 'seaside_shell'
  | 'postcard_airmail';

export type MemoryFilterStyle =
  | 'original'
  | 'kodak_film'
  | 'creamy_magazine'
  | 'paris_sunset'
  | 'monochrome_vogue'
  | 'retro_hongkong'
  | 'cool_nordic'
  | 'rose_velvet';

export interface MemoryStickyNote {
  id: string;
  author: string;
  text: string;
  createdAt?: string;
}

export type MemoryCardRatio = 'short' | 'tall';

export type AlbumRatioMode = 'auto' | 'short' | 'tall';

export const MAX_POLAROID_PHOTOS = 9;

export interface PolaroidPhotoFrame {
  photoDataUrl: string;
  photoPosition?: { x: number; y: number };
  liveVideoUrl?: string;
  liveDurationMs?: number;
}

export interface MemoryItem {
  id: string;
  title: string;
  caption: string;
  date: string;
  location: string;
  category: Exclude<MemoryCategory, '全部回忆'>;
  scene: IllustrationScene;
  photoDataUrl?: string;
  photoPosition?: { x: number; y: number };
  liveVideoUrl?: string;
  liveDurationMs?: number;
  extraPhotos?: PolaroidPhotoFrame[];
  frameStyle?: PolaroidFrameStyle;
  filterStyle?: MemoryFilterStyle;
  cardRatio?: MemoryCardRatio;
  isPinned?: boolean;
  voiceStickerUrl?: string;
  voiceStickerDurationSec?: number;
  voiceStickerAuthor?: string;
  likes: number;
  likedByMe: boolean;
  likedByRoles?: PartnerRole[];
  likedByAt?: Partial<Record<PartnerRole, string>>;
  rotationDeg: number;
  partnerTag: string;
  weather: string;
  backNotes?: MemoryStickyNote[];
}

export type PlanCategory = string;

export interface PlanStepItem {
  id: string;
  text: string;
  done: boolean;
}

export interface PlanItem {
  id: string;
  title: string;
  note: string;
  targetDate: string;
  category: string;
  completed: boolean;
  assignee: string;
  priority: string;
  steps?: PlanStepItem[];
}

export type MenuCategory =
  | '全部心意'
  | '心动卡券'
  | '撒娇特权'
  | '小情绪治愈'
  | '甜蜜契约';

export type MenuIllustration =
  | 'praise_card'
  | 'kiss_card'
  | 'hug_card'
  | 'coquetry_coupon'
  | 'mood_bucket'
  | 'no_angry_coupon'
  | 'mood_recycler'
  | 'favor_coupon'
  | 'lullaby_coupon'
  | 'massage_coupon'
  | 'date_voucher'
  | 'sweet_treat'
  | 'milk_tea_toast'
  | 'movie_popcorn'
  | 'hair_blowdry'
  | 'dish_washing'
  | 'midnight_ramen'
  | 'back_scratch'
  | 'photo_boyfriend'
  | 'flower_surprise'
  | 'game_companion'
  | 'shopping_cart';

export type CouponTicketTheme =
  | 'rose'
  | 'peach'
  | 'matcha'
  | 'caramel'
  | 'lavender';

export type CouponEdgeStampId =
  | 'balloon'
  | 'cat_paw'
  | 'star'
  | 'milk_tea'
  | 'sakura'
  | 'clover'
  | 'strawberry'
  | 'ribbon';

export type CouponCoverMode = 'illustration' | 'photo' | 'emoji';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: Exclude<MenuCategory, '全部心意'>;
  heartCost: number;
  prepMinutes: number;
  tag: string;
  illustration: MenuIllustration;
  orderedCount: number;
  coverMode?: CouponCoverMode;
  customCoverUrl?: string;
  customCoverEmoji?: string;
  ticketTheme?: CouponTicketTheme;
  edgeStamps?: CouponEdgeStampId[];
  stampText?: string;
  validityText?: string;
  maxUses?: number | null;
  assignee?: string;
  promiseClause?: string;
  isCustom?: boolean;
}

export interface CustomCouponDraft {
  name: string;
  description?: string;
  category: Exclude<MenuCategory, '全部心意'>;
  heartCost: number;
  prepMinutes?: number;
  illustration: MenuIllustration;
  tag?: string;
  coverMode?: CouponCoverMode;
  customCoverUrl?: string;
  customCoverEmoji?: string;
  ticketTheme?: CouponTicketTheme;
  edgeStamps?: CouponEdgeStampId[];
  stampText?: string;
  validityText?: string;
  maxUses?: number | null;
  assignee?: string;
  promiseClause?: string;
}


export interface CartItem {
  menuId: string;
  quantity: number;
}

export type KitchenOrderStatus =
  | '待TA接单'
  | '甜蜜兑现中'
  | '已温柔兑现'
  | '已取消';

export interface KitchenOrder {
  id: string;
  items: Array<{ name: string; quantity: number; heartCost: number }>;
  totalHearts: number;
  sweetNote: string;
  createdAt: string;
  createdAtTs?: number;
  updatedAt?: string;
  status: KitchenOrderStatus;
  fromRole?: PartnerRole;
  fulfilledAt?: string;
  fulfilledBy?: PartnerRole;
  closedAt?: string;
}

export type PetAccessory =
  | 'strawberry_beret'
  | 'apricot_bib'
  | 'peach_ribbon'
  | 'star_crown'
  | 'none';

export type PetActionType =
  | 'warm_egg'
  | 'feed'
  | 'pet'
  | 'bath'
  | 'play'
  | 'sleep';

export type PetSpeciesId =
  | 'mochi_bunny'
  | 'caramel_kitty'
  | 'creamy_bear'
  | 'strawberry_capybara';

export type PetGrowthStage =
  | 'egg'
  | 'baby'
  | 'toddler'
  | 'youth'
  | 'bloom'
  | 'adult';


export type PetTreatId =
  | 'strawberry_daifuku'
  | 'sakura_jelly'
  | 'caramel_pudding';

export type PetBodyZone = 'head' | 'cheek' | 'belly';

export type PetDestinationId =
  | 'sakura_post'
  | 'breeze_bakery'
  | 'starlight_lawn';

export type PetNestThemeId =
  | 'sakura_window'
  | 'warm_tent'
  | 'starlight_lawn';

export type MoodToneTheme = 'pink' | 'amber' | 'mint' | 'lavender';

export type PresetMoodStickerId =
  | 'clingy'
  | 'energetic'
  | 'feed_me'
  | 'miss_you'
  | 'sleepy'
  | 'sweet_love'
  | 'sulky'
  | 'working'
  | 'hug_me'
  | 'heartbeat'
  | 'wait_off_work'
  | 'hear_voice'
  | 'love_charge'
  | 'sky_high'
  | 'laugh_out'
  | 'lucky_day'
  | 'date_wait'
  | 'daily_sweet'
  | 'proud'
  | 'celebrate'
  | 'milk_tea'
  | 'bbq_time'
  | 'full_happy'
  | 'couch_potato'
  | 'drama_melon'
  | 'gaming'
  | 'reading'
  | 'slacking_fish'
  | 'little_tired'
  | 'unwell'
  | 'angry_cute'
  | 'daydream';

export type MoodStickerId = PresetMoodStickerId | (string & {});

export interface CustomMoodPreset {
  id: string;
  label: string;
  emoji: string;
  note?: string;
  tone?: MoodToneTheme;
  createdBy: PartnerRole;
  createdAt: string;
}

export interface PetPostcard {
  id: string;
  destinationId: PetDestinationId;
  destinationName: string;
  title: string;
  message: string;
  souvenir: string;
  surpriseNote?: string;
  date: string;
}

export interface PetDailyTask {
  id: string;
  title: string;
  rewardSugar: number;
  rewardExp: number;
  completed: boolean;
  claimed: boolean;
}

export interface PetDiaryEntry {
  id: string;
  time: string;
  text: string;
  intimacyDelta: number;
}

export interface PetState {
  name: string;
  breed: string;
  speciesId?: PetSpeciesId;
  stage?: PetGrowthStage;
  nestTheme?: PetNestThemeId;
  level: number;
  exp: number;
  maxExp: number;
  fullness: number;
  mood: number;
  energy: number;
  cleanliness?: number;
  accessory: PetAccessory;
  statusBubble: string;
  lastAction: PetActionType;
  diary: PetDiaryEntry[];
  dailyTasks?: PetDailyTask[];
  dailyActionCounts?: Partial<Record<PetActionType, number>>;
  travelState?: {
    active: boolean;
    destinationId: PetDestinationId;
    startedAt: string;
  } | null;
  postcards?: PetPostcard[];
}


export type PartnerRole = 'A' | 'B';

export type CandyFlavor = '草莓粉' | '奶油杏' | '薄荷蜜' | '海盐蓝';

export interface SweetCandyNote {
  id: string;
  author: string;
  content: string;
  flavor: CandyFlavor;
  date: string;
  unlocked?: boolean;
}

export type BlindBoxCategory = '甜蜜约会' | '撒娇惩罚' | '日常决定';

export type BlindBoxColorTheme = '樱花粉' | '奶油黄' | '奶霜白';

export interface BlindBoxItem {
  id: string;
  category: BlindBoxCategory;
  colorTheme?: BlindBoxColorTheme;
  title: string;
  hint: string;
}

export interface CoupleQAItem {
  id: string;
  date: string;
  question: string;
  partnerAAnswer: string;
  partnerBAnswer: string;
  unlocked: boolean;
}

export interface CustomAnniversaryItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
}

export type WaxSealStyle =
  | 'strawberry'
  | 'rose_gold'
  | 'laurel_apricot'
  | 'starlight';

export type LetterPaperTheme =
  | 'cream_ruled'
  | 'sakura_petal'
  | 'vintage_parchment'
  | 'twilight_star';

export interface LoveLetterItem {
  id: string;
  from: string;
  unlockDate: string;
  title: string;
  preview: string;
  opened: boolean;
  waxSeal?: WaxSealStyle;
  paperTheme?: LetterPaperTheme;
  scheduledDate?: string;
}

export interface CoupleSpaceConfig {
  partnerAName: string;
  partnerBName: string;
  partnerAAvatar?: string;
  partnerBAvatar?: string;
  heroCoverMode?: 'default' | 'custom' | 'memory';
  heroCoverUrl?: string;
  heroCoverMemoryId?: string;
  heroCoverSlideIndex?: number;
  heroCoverPosition?: { x: number; y: number; scale?: number };
  heroCoverUpdatedAt?: string;
  partnerAMood: string;
  partnerBMood: string;
  partnerASticker?: MoodStickerId;
  partnerBSticker?: MoodStickerId;
  partnerAMoodNote?: string;
  partnerBMoodNote?: string;
  partnerAMoodUpdatedAt?: string;
  partnerBMoodUpdatedAt?: string;
  customMoodPresets?: CustomMoodPreset[];
  moodSyncLine?: string;
  anniversaryTitle?: string;
  anniversaryDate: string; // YYYY-MM-DD
  customAnniversaries?: CustomAnniversaryItem[];
  heartPoints: number;
  pingCount: number;
  lastPingMessage: string;
  lastPingTime: string;
  quickPingFrom?: PartnerRole;
  quickPingBadge?: string;
  quickPingNote?: string;
  quickPingAt?: string;
  candyJarGoalName: string;
  candyTarget: number;
  candyCount: number;
  candyNotes: SweetCandyNote[];
  blindBoxes: BlindBoxItem[];
  coupleQA: CoupleQAItem[];
  settings: {
    soundAndHaptics?: boolean;
    morningNightRemind: boolean;
    pinAnniversaryBanner: boolean;
    handwrittenPolaroidFont: boolean;
    liveTetherPulse: boolean;
  };
  loveLetters: LoveLetterItem[];
  deletedIds?: string[];
}

export type SecondaryPageRoute =
  | { type: 'calendar' }
  | { type: 'plan-overview' }
  | { type: 'memory-create' }
  | { type: 'memory-detail'; memoryId: string }
  | { type: 'plan-create' }
  | { type: 'plan-detail'; planId: string }
  | { type: 'menu-detail'; menuId: string }
  | { type: 'coupon-studio'; editMenuId?: string }
  | { type: 'kitchen-orders' }
  | { type: 'pet-diary' }
  | { type: 'savings-jar' }
  | { type: 'blind-box' }
  | { type: 'couple-qa' }
  | { type: 'love-letters' }
  | { type: 'memory-starmap' };

export type StarLayer = 'core' | 'episodic' | 'fleeting';
export type StarEmotion = '心动' | '开心' | '撒娇' | '担心' | '委屈' | '日常' | string;

export interface StarNodeItem {
  id: number;
  fact: string;
  rawUserMsg: string;
  rawAiReply: string;
  speakerRole: 'A' | 'B' | 'both';
  layer: StarLayer;
  emotion: StarEmotion;
  arousal: number;
  tags: string[];
  stability: number;
  recallCount: number;
  pinned: boolean;
  brightness: number;
  clarityPct: number;
  dayKey?: string;
  dayLabel?: string;
  createdAt: number;
  lastRecalledAt: number;
}

export interface StarEdgeItem {
  source: number;
  target: number;
  weight: number;
  relation: string;
}

export interface StarMapStats {
  totalStars: number;
  coreStars: number;
  brightStars: number;
  totalEdges: number;
  avgClarity: number;
}

export interface StarMapSnapshot {
  nodes: StarNodeItem[];
  edges: StarEdgeItem[];
  stats: StarMapStats;
}

export type ChatParticipantRole = PartnerRole | 'AI';

export interface ChatReplyQuote {
  id: string;
  senderRole: ChatParticipantRole;
  senderName: string;
  type: 'text' | 'image' | 'poke' | 'audio';
  preview: string;
}

export interface ChatMessageItem {
  id: string;
  senderRole: ChatParticipantRole;
  content: string;
  type: 'text' | 'image' | 'poke' | 'audio';
  mentionAi?: boolean;
  emotion?: string;
  audioUrl?: string;
  audioDurationSec?: number;
  replyTo?: ChatReplyQuote;
  createdAt: string;
}

export interface CoupleCloudSnapshot {
  config: CoupleSpaceConfig;
  memories: MemoryItem[];
  plans: PlanItem[];
  menu: MenuItem[];
  orders: KitchenOrder[];
  pet: PetState;
  rewardedPlanIds: string[];
}

export interface FishDiaryItem {
  id: number;
  dayKey: string;
  title: string;
  content: string;
  mood: string;
  createdAt: number;
}

export interface CoupleProfileData {
  partnerAProfile?: string;
  partnerBProfile?: string;
  relationshipDynamic?: string;
  updatedAt?: number;
}

export interface RollingSummaryData {
  summaryText?: string;
  lastTurnId?: number;
  updatedAt?: number;
}

export interface FishDiariesResponse {
  diaries: FishDiaryItem[];
  coupleProfile?: CoupleProfileData | null;
  rollingSummary?: RollingSummaryData | null;
}



