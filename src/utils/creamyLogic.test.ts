import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDaysTogether,
  calculateNextMilestone,
  calculateCoupleMilestoneProgress,
  filterMemories,
  flattenOrderedMemories,
  groupMemoriesByMonth,
  MEMORY_FILTER_CATALOG,
  nextAlbumRatioMode,
  resolveAlbumRatioModeMeta,
  resolveMemoryAspectClass,
  resolveMemoryFilterMeta,
  resolvePolaroidScatterStyle,
  togglePlanItem,
  calculateCartTotals,
  interactWithPet,
  selectPetSpecies,
  switchPetGrowthStage,
  claimPetDailyTask,
  validatePetInteraction,
  feedPetWithTreat,
  touchPetBodyZone,
  startPetTravel,
  completePetTravel,
  switchPetNestTheme,
  createCustomMenuItem,
  updateMenuItem,
  deleteMenuItem,
  ALL_COUPON_ILLUSTRATIONS,
  COUPON_EDGE_STAMPS,
  COUPON_THEME_PALETTES,
  MOOD_STICKERS_CATALOG,
  HANDBOOK_GUIDE_SECTIONS,
  updatePartnerMoodSticker,
  resolveMoodStickerMeta,
  formatRelativeMoodTime,
  PET_DAILY_ACTION_LIMIT,
  PET_FEED_SUGAR_COST,
  CANDY_NOTE_UNLOCK_COST,
  calculateCandyJarProgress,
  addSweetCandyNote,
  unlockSweetCandyNote,
  shakeSweetCandyJar,
  drawBlindBoxCapsule,
  answerCoupleQA,
  syncPartnerNamesInData,
  mergeCoupleSnapshots,
  rescueNonDeletedMemories,
  adoptSanitizedMediaIntoSnapshot,
  appendDeletedId,
  resolveMemoryPhotos,
  serializeMemoryPhotos,
  applySerializedPhotosToMemory,
  buildChatReplyQuote,
  resolveHeroCelebrationState,
  resolveHeroCoverImage,
  resolveActiveQuickPing,
  QUICK_PING_TTL_MS,
  resolveMemoryLikeState,
  toggleMemoryLikeForRole,
  mergeMemoryItemWithLikes,
  isOrderClosedForHistory,
  isOrderActiveForRole,
  isOrderAwaitingMyFulfillment,
  mergeKitchenOrders,
} from './creamyLogic';
import {
  BlindBoxItem,
  ChatMessageItem,
  CoupleCloudSnapshot,
  CoupleQAItem,
  CoupleSpaceConfig,
  KitchenOrder,
  MAX_POLAROID_PHOTOS,
  MemoryItem,
  MenuItem,
  PetState,
  PlanItem,
  SweetCandyNote,
} from '../types/creamy';
import {
  INITIAL_COUPLE_CONFIG,
  INITIAL_MENU,
  INITIAL_PET_STATE,
  INITIAL_PLANS,
} from '../data/creamySeed';

test('calculateDaysTogether computes exact day count for 520 days', () => {
  const days = calculateDaysTogether('2025-05-26', '2026-10-27');
  assert.equal(days, 520);
});

test('calculateNextMilestone identifies next anniversary target and progress', () => {
  const milestone = calculateNextMilestone(520);
  assert.equal(milestone.targetDays, 600);
  assert.equal(milestone.daysRemaining, 80);
  assert.ok(milestone.progressPercent >= 8 && milestone.progressPercent <= 99);
});

test('filterMemories filters by category and returns all for 全部回忆', () => {
  const sample: MemoryItem[] = [
    {
      id: '1',
      title: 'A',
      caption: 'c',
      date: '2026.10.01',
      location: '上海',
      category: '甜蜜日常',
      scene: 'cafe_date',
      likes: 5,
      likedByMe: true,
      rotationDeg: -1,
      partnerTag: '双人',
      weather: '晴',
    },
    {
      id: '2',
      title: 'B',
      caption: 'c2',
      date: '2026.10.05',
      location: '镰仓',
      category: '旅行足迹',
      scene: 'sunset_beach',
      likes: 8,
      likedByMe: false,
      rotationDeg: 1,
      partnerTag: '旅行',
      weather: '微风',
    },
  ];
  assert.equal(filterMemories(sample, '全部回忆').length, 2);
  assert.equal(filterMemories(sample, '旅行足迹').length, 1);
  assert.equal(filterMemories(sample, '旅行足迹')[0].id, '2');
});

test('togglePlanItem flips completion and updates progress percentage', () => {
  const plans: PlanItem[] = [
    {
      id: 'p1',
      title: '一起看日落',
      note: '海边漫步',
      targetDate: '2026-11-02',
      category: '近期约会',
      completed: false,
      assignee: '双人同行',
      priority: '心动必做',
    },
    {
      id: 'p2',
      title: '做草莓蛋糕',
      note: '周末烘焙',
      targetDate: '2026-11-08',
      category: '纪念日筹备',
      completed: false,
      assignee: '小糯筹备',
      priority: '周末慢享',
    },
  ];

  const res = togglePlanItem(plans, 'p1');
  assert.equal(res.completedCount, 1);
  assert.equal(res.progressPercent, 50);
  assert.equal(res.plans[0].completed, true);
});

test('calculateCartTotals computes accurate quantity and single-digit heart cost', () => {
  const menu: MenuItem[] = [
    {
      id: 'm1',
      name: '夸夸卡',
      description: '连夸十句彩虹屁',
      category: '心动卡券',
      heartCost: 2,
      prepMinutes: 5,
      tag: '今日必点',
      illustration: 'praise_card',
      orderedCount: 19,
    },
    {
      id: 'm2',
      name: '撒娇劵',
      description: '无理由撒娇一次',
      category: '撒娇特权',
      heartCost: 4,
      prepMinutes: 15,
      tag: '特权免审',
      illustration: 'coquetry_coupon',
      orderedCount: 12,
    },
  ];

  const totals = calculateCartTotals(
    [
      { menuId: 'm1', quantity: 2 },
      { menuId: 'm2', quantity: 1 },
    ],
    menu
  );

  assert.equal(totals.totalItems, 3);
  assert.equal(totals.totalHearts, 8);
  assert.equal(totals.itemsWithDetails.length, 2);
});

test('interactWithPet feed consumes sugar cubes, increases fullness by 25%, grants 0 sugar cubes, and triggers stage evolution at maxExp', () => {
  const initialPet: PetState = {
    name: '布丁',
    breed: '奶油垂耳兔猫',
    stage: 'youth',
    level: 4,
    exp: 85,
    maxExp: 100,
    fullness: 70,
    mood: 80,
    energy: 70,
    accessory: 'strawberry_beret',
    statusBubble: '今天也要贴贴～',
    lastAction: 'pet',
    diary: [],
  };

  const {
    nextPet,
    rewardHearts,
    sugarCost,
    evolved,
    previousStage,
    nextStage,
  } = interactWithPet(initialPet, 'feed', '14:20');
  assert.equal(sugarCost, PET_FEED_SUGAR_COST);
  assert.equal(rewardHearts, 0);
  assert.equal(nextPet.fullness, 95);
  assert.equal(nextPet.level, 5);
  assert.equal(evolved, true);
  assert.equal(previousStage, 'youth');
  assert.equal(nextStage, 'bloom');
  assert.equal(nextPet.stage, 'bloom');
  assert.equal(nextPet.diary.length, 1);
});

test('egg stage pet hatches into baby stage when feed or warm_egg crosses maxExp, and enforces thresholds & 0 sugar rewards', () => {
  const eggPet: PetState = {
    name: '糯米布丁',
    breed: '奶油垂耳兔',
    speciesId: 'mochi_bunny',
    stage: 'egg',
    level: 1,
    exp: 80,
    maxExp: 100,
    fullness: 70,
    mood: 90,
    energy: 88,
    cleanliness: 90,
    accessory: 'strawberry_beret',
    statusBubble: '蛋壳微热～',
    lastAction: 'warm_egg',
    diary: [],
    dailyTasks: [
      {
        id: 'task-hatch',
        title: '守护心动蛋',
        rewardSugar: 0,
        rewardExp: 30,
        completed: true,
        claimed: false,
      },
    ],
  };

  // 1. Locked stage cannot be switched before evolution threshold
  const lockedAttempt = switchPetGrowthStage(eggPet, 'adult');
  assert.equal(lockedAttempt.unlocked, false);
  assert.equal(lockedAttempt.nextPet.stage, 'egg');

  // 2. Hatch egg via feed (+25 EXP -> 105 >= 100 -> Level 2, stage: 'baby', evolved: true)
  const hatched = interactWithPet(eggPet, 'feed', '15:00');
  assert.equal(hatched.evolved, true);
  assert.equal(hatched.previousStage, 'egg');
  assert.equal(hatched.nextStage, 'baby');
  assert.equal(hatched.nextPet.level, 2);
  assert.equal(hatched.nextPet.stage, 'baby');
  assert.equal(hatched.nextPet.fullness, 95);
  assert.equal(hatched.sugarCost, 2);
  assert.equal(hatched.rewardHearts, 0);

  // 3. Non-feeding interaction grants 0 sugar cubes and consumes fullness
  const petted = interactWithPet(hatched.nextPet, 'pet', '15:01');
  assert.equal(petted.rewardHearts, 0);
  assert.equal(petted.sugarCost, 0);
  assert.equal(petted.nextPet.fullness, 85);

  // 4. Validate fullness threshold blocks non-feeding interactions when hungry (<30%)
  const hungryCheck = validatePetInteraction(
    { ...petted.nextPet, fullness: 20 },
    'play',
    100
  );
  assert.equal(hungryCheck.allowed, false);

  // 5. Switch pet species to caramel_kitty
  const switchedSpecies = selectPetSpecies(petted.nextPet, 'caramel_kitty', '15:02');
  assert.equal(switchedSpecies.speciesId, 'caramel_kitty');
  assert.equal(switchedSpecies.breed, '焦糖布偶猫');
  assert.equal(switchedSpecies.name, '焦糖奶冻');

  // 6. Claim daily co-parenting task (grants EXP and 0 sugar cubes)
  const claimed = claimPetDailyTask(switchedSpecies, 'task-hatch');
  assert.equal(claimed.rewardSugar, 0);
  assert.equal(claimed.nextPet.dailyTasks?.[0].claimed, true);
});

test('addSweetCandyNote stores sealed love-note with 0 sugar reward, and unlockSweetCandyNote / shakeSweetCandyJar consume 2 sugar cubes once', () => {
  assert.equal(CANDY_NOTE_UNLOCK_COST, 2);
  assert.equal(calculateCandyJarProgress(2, 6), 33);

  const initialNotes: SweetCandyNote[] = [
    {
      id: 'n1',
      author: '阿泽',
      content: '已拆封的第一句情话',
      flavor: '草莓粉',
      date: '2026.10.26',
      unlocked: true,
    },
  ];

  // 1. Storing a new love-note defaults to unlocked: false and grants 0 sugar cubes
  const added = addSweetCandyNote(initialNotes, 1, {
    author: '小糯',
    content: '你说“回家路上看见好看的晚霞，第一反应是拍给我看” ♡',
    flavor: '奶油杏',
    date: '刚刚',
  });
  assert.equal(added.candyCount, 2);
  assert.equal(added.candyNotes.length, 2);
  assert.equal(added.rewardHearts, 0);
  assert.equal(added.candyNotes[0].unlocked, false);

  const lockedId = added.candyNotes[0].id;

  // 2. Insufficient sugar (< 2) blocks unlocking a sealed note
  const blocked = unlockSweetCandyNote(added.candyNotes, lockedId, 1);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.sugarCost, 0);

  // 3. Sufficient sugar (>= 2) unlocks the sealed note and costs 2 sugar cubes
  const unlockedRes = unlockSweetCandyNote(added.candyNotes, lockedId, 10);
  assert.equal(unlockedRes.allowed, true);
  assert.equal(unlockedRes.sugarCost, 2);
  assert.equal(unlockedRes.unlockedNote?.unlocked, true);

  // 4. Re-reading an already unlocked note is free (0 sugar cubes)
  const rereadRes = unlockSweetCandyNote(unlockedRes.candyNotes, lockedId, 0);
  assert.equal(rereadRes.allowed, true);
  assert.equal(rereadRes.sugarCost, 0);

  // 5. Shaking the jar when locked notes exist costs 2 sugar cubes and unlocks one
  const shakeLocked = shakeSweetCandyJar(added.candyNotes, 8, undefined, 0);
  assert.equal(shakeLocked.allowed, true);
  assert.equal(shakeLocked.sugarCost, 2);
  assert.equal(shakeLocked.newlyUnlocked, true);
  assert.equal(shakeLocked.drawnNote?.unlocked, true);

  // 6. Shaking the jar when all notes are already unlocked costs 0 sugar cubes
  const shakeAllUnlocked = shakeSweetCandyJar(
    shakeLocked.candyNotes,
    0,
    undefined,
    0
  );
  assert.equal(shakeAllUnlocked.allowed, true);
  assert.equal(shakeAllUnlocked.sugarCost, 0);
  assert.equal(shakeAllUnlocked.newlyUnlocked, false);
});

test('drawBlindBoxCapsule filters by category and selects deterministically with seed', () => {
  const boxes: BlindBoxItem[] = [
    { id: 'b1', category: '甜蜜约会', title: '看海', hint: '浪漫' },
    { id: 'b2', category: '撒娇惩罚', title: '抱抱五分钟', hint: '贴贴' },
  ];
  const drawn = drawBlindBoxCapsule(boxes, '撒娇惩罚', 0);
  assert.ok(drawn);
  assert.equal(drawn?.id, 'b2');
});

test('answerCoupleQA unlocks pending question and grants 2 sugar cubes only on first unlock', () => {
  const qaList: CoupleQAItem[] = [
    {
      id: 'q1',
      date: '今日',
      question: '最喜欢对方哪个瞬间？',
      partnerAAnswer: '对我笑的时候',
      partnerBAnswer: '',
      unlocked: false,
    },
  ];
  const res = answerCoupleQA(qaList, 'q1', '给我煮热牛奶的时候 ♡');
  assert.equal(res.unlockedNow, true);
  assert.equal(res.rewardHearts, 2);
  assert.equal(res.coupleQA[0].unlocked, true);
  assert.equal(res.coupleQA[0].partnerBAnswer, '给我煮热牛奶的时候 ♡');

  // Re-answering an already unlocked question grants 0 sugar cubes
  const secondRes = answerCoupleQA(res.coupleQA, 'q1', '更新一下答案');
  assert.equal(secondRes.unlockedNow, false);
  assert.equal(secondRes.rewardHearts, 0);
});

test('pet daily interaction limit caps EXP at 1 time per day and switches to coquettish dialogue on 2nd click, plus supports treats, body touch, and travel postcards', () => {
  assert.equal(PET_DAILY_ACTION_LIMIT, 1);

  const initialPet: PetState = {
    name: '糯米布丁',
    breed: '奶油垂耳兔',
    stage: 'baby',
    level: 2,
    exp: 10,
    maxExp: 200,
    fullness: 95,
    mood: 80,
    energy: 80,
    cleanliness: 90,
    accessory: 'strawberry_beret',
    statusBubble: '贴贴～',
    lastAction: 'pet',
    diary: [],
    dailyActionCounts: { pet: 0 },
    postcards: [],
  };

  // First pet click grants +8 EXP
  const firstClick = interactWithPet(initialPet, 'pet');
  assert.equal(firstClick.dailyLimitReached, false);
  assert.equal(firstClick.nextPet.dailyActionCounts?.pet, 1);
  assert.equal(firstClick.nextPet.exp, 18);
  const expAfterOne = firstClick.nextPet.exp;
  const fullnessAfterOne = firstClick.nextPet.fullness;

  // 2nd click triggers coquettish dialogue without adding EXP or deducting fullness
  const secondClick = interactWithPet(firstClick.nextPet, 'pet');
  assert.equal(secondClick.dailyLimitReached, true);
  assert.equal(secondClick.nextPet.exp, expAfterOne);
  assert.equal(secondClick.nextPet.fullness, fullnessAfterOne);
  assert.ok(secondClick.nextPet.statusBubble.includes('今日摸摸经验已满'));

  // Dessert treat feeding (sakura_jelly: 1 sugar, +12 fullness, +10 EXP)
  const treatRes = feedPetWithTreat(secondClick.nextPet, 'sakura_jelly', 5);
  assert.equal(treatRes.allowed, true);
  assert.equal(treatRes.sugarCost, 1);
  assert.equal(treatRes.nextPet.exp, expAfterOne + 10);

  // Body-zone touch Easter egg
  const touched = touchPetBodyZone(treatRes.nextPet, 'cheek');
  assert.ok(touched.reactionTitle.includes('软脸'));

  // Pet travel & postcard collection + cross-module surprise candy note
  const started = startPetTravel(touched.nextPet, 'breeze_bakery');
  assert.equal(started.nextPet.travelState?.active, true);
  assert.equal(started.nextPet.travelState?.destinationId, 'breeze_bakery');

  const completed = completePetTravel(started.nextPet);
  assert.equal(completed.nextPet.travelState, null);
  assert.equal(completed.nextPet.postcards?.length, 1);
  assert.equal(completed.postcard?.destinationName, '晚风面包房');
  assert.ok(completed.surpriseCandyNote);
  assert.equal(completed.surpriseCandyNote?.flavor, '奶油杏');
  assert.equal(completed.surpriseCandyNote?.unlocked, false);
});

test('updatePartnerMoodSticker, createCustomMenuItem, updateMenuItem, deleteMenuItem, and switchPetNestTheme work deterministically', () => {
  // 1. Custom DIY Coupon creation supports 0-999 sugar cost, 5 themes, 22 illustrations, 8 edge stamps, and contract rules
  assert.equal(ALL_COUPON_ILLUSTRATIONS.length, 22);
  assert.equal(COUPON_EDGE_STAMPS.length, 8);
  assert.equal(Object.keys(COUPON_THEME_PALETTES).length, 5);

  const initialMenu: MenuItem[] = [];
  const customRes = createCustomMenuItem(initialMenu, {
    name: '周末洗碗豁免券',
    description: '凭券免洗碗一次',
    category: '甜蜜契约',
    heartCost: 0,
    prepMinutes: 20,
    illustration: 'favor_coupon',
    ticketTheme: 'matcha',
    edgeStamps: ['balloon', 'cat_paw', 'star', 'milk_tea'],
    coverMode: 'emoji',
    customCoverEmoji: '🧹',
    stampText: '特权免死',
    validityText: '本周末前',
    maxUses: 3,
    assignee: '阿泽专属兑现',
    promiseClause: '凭券召唤，绝不推脱耍赖 ♡',
  });
  assert.equal(customRes.menu.length, 1);
  assert.equal(customRes.created.name, '周末洗碗豁免券');
  assert.equal(customRes.created.heartCost, 0);
  assert.equal(customRes.created.ticketTheme, 'matcha');
  assert.deepEqual(customRes.created.edgeStamps, [
    'balloon',
    'cat_paw',
    'star',
    'milk_tea',
  ]);
  assert.equal(customRes.created.coverMode, 'emoji');
  assert.equal(customRes.created.customCoverEmoji, '🧹');
  assert.equal(customRes.created.stampText, '特权免死');
  assert.equal(customRes.created.maxUses, 3);
  assert.equal(customRes.created.assignee, '阿泽专属兑现');

  const editedRes = updateMenuItem(customRes.menu, customRes.created.id, {
    name: '升级版洗碗豁免券',
    heartCost: 12,
    ticketTheme: 'lavender',
    edgeStamps: ['sakura', 'ribbon'],
  });
  assert.equal(editedRes.updated?.name, '升级版洗碗豁免券');
  assert.equal(editedRes.updated?.heartCost, 12);
  assert.equal(editedRes.updated?.ticketTheme, 'lavender');
  assert.deepEqual(editedRes.updated?.edgeStamps, ['sakura', 'ribbon']);

  const deletedRes = deleteMenuItem(editedRes.menu, customRes.created.id);
  assert.equal(deletedRes.menu.length, 0);
  assert.equal(deletedRes.removed?.id, customRes.created.id);

  // 2. Pet Nest Theme switcher enforces level threshold
  const lv1Pet: PetState = {
    name: '糯米布丁',
    breed: '奶油垂耳兔',
    stage: 'egg',
    nestTheme: 'sakura_window',
    level: 1,
    exp: 15,
    maxExp: 120,
    fullness: 80,
    mood: 90,
    energy: 90,
    accessory: 'none',
    statusBubble: '温温的',
    lastAction: 'warm_egg',
    diary: [],
  };

  const lockedTheme = switchPetNestTheme(lv1Pet, 'starlight_lawn');
  assert.equal(lockedTheme.unlocked, false);
  assert.equal(lockedTheme.nextPet.nestTheme, 'sakura_window');

  const lv2Pet: PetState = { ...lv1Pet, level: 2, stage: 'baby' };
  const unlockedTheme = switchPetNestTheme(lv2Pet, 'warm_tent');
  assert.equal(unlockedTheme.unlocked, true);
  assert.equal(unlockedTheme.nextPet.nestTheme, 'warm_tent');

  // 3. 32 preset mood stickers catalog, custom moods, optional note & merge behavior
  assert.equal(MOOD_STICKERS_CATALOG.length, 32);
  const sampleConfig: CoupleSpaceConfig = {
    partnerAName: '阿泽',
    partnerBName: '小糯',
    partnerAMood: '今日超元气 ✨',
    partnerBMood: '求投喂小甜品 🍓',
    partnerASticker: 'energetic',
    partnerBSticker: 'feed_me',
    anniversaryDate: '2025-05-25',
    heartPoints: 18,
    pingCount: 5,
    lastPingMessage: '想你了',
    lastPingTime: '刚刚',
    candyJarGoalName: '初雪旅行心愿罐',
    candyTarget: 10,
    candyCount: 6,
    candyNotes: [],
    blindBoxes: [],
    coupleQA: [],
    settings: {
      morningNightRemind: true,
      pinAnniversaryBanner: true,
      handwrittenPolaroidFont: true,
      liveTetherPulse: true,
    },
    loveLetters: [],
  };
  const updatedMood = updatePartnerMoodSticker(
    sampleConfig,
    'B',
    'sweet_love',
    '好想喝奶茶呀'
  );
  assert.equal(updatedMood.nextConfig.partnerBSticker, 'sweet_love');
  assert.equal(updatedMood.nextConfig.partnerASticker, 'energetic');
  assert.equal(updatedMood.stickerLabel, '冒粉泡');
  assert.equal(updatedMood.moodNote, '好想喝奶茶呀');
  assert.equal(updatedMood.nextConfig.partnerBMoodNote, '好想喝奶茶呀');
  assert.ok(updatedMood.nextConfig.partnerBMoodUpdatedAt);

  // Expanded preset + custom preset resolution
  const expandedUpdated = updatePartnerMoodSticker(sampleConfig, 'A', 'hug_me');
  assert.equal(expandedUpdated.stickerLabel, '求抱抱');
  assert.equal(expandedUpdated.stickerEmoji, '🤗');

  const configWithCustom: CoupleSpaceConfig = {
    ...sampleConfig,
    customMoodPresets: [
      {
        id: 'custom_milk_tea',
        emoji: '🧋',
        label: '喝芋泥啵啵',
        tone: 'amber',
        createdBy: 'B',
        createdAt: '2026-11-13T10:00:00.000Z',
      },
    ],
  };
  const customMeta = resolveMoodStickerMeta(
    'custom_milk_tea',
    configWithCustom.customMoodPresets
  );
  assert.equal(customMeta.label, '喝芋泥啵啵');
  assert.equal(customMeta.tone, 'amber');
  const equippedCustom = updatePartnerMoodSticker(
    configWithCustom,
    'B',
    'custom_milk_tea',
    '三分糖去冰'
  );
  assert.equal(equippedCustom.stickerEmoji, '🧋');
  assert.equal(equippedCustom.nextConfig.partnerBMoodNote, '三分糖去冰');

  // formatRelativeMoodTime sanity check
  assert.equal(formatRelativeMoodTime(undefined), '');
  assert.equal(formatRelativeMoodTime(new Date().toISOString()), '刚刚');

  // mergeCoupleSnapshots preserves newer partner mood + custom presets + deletedIds
  const localSnap: CoupleCloudSnapshot = {
    config: {
      ...configWithCustom,
      partnerBMoodUpdatedAt: '2026-11-13T09:00:00.000Z',
      partnerBSticker: 'feed_me',
      partnerBMoodNote: '旧留言',
      deletedIds: ['custom_deleted_1'],
    },
    memories: [],
    plans: [],
    menu: [],
    orders: [],
    pet: lv1Pet,
    rewardedPlanIds: [],
  };
  const remoteSnap: CoupleCloudSnapshot = {
    config: {
      ...sampleConfig,
      customMoodPresets: [
        {
          id: 'custom_deleted_1',
          emoji: '🧁',
          label: '旧心情',
          tone: 'pink' as const,
          createdBy: 'A' as const,
          createdAt: '2026-11-13T08:00:00.000Z',
        },
        {
          id: 'custom_remote_2',
          emoji: '🌈',
          label: '见到彩虹',
          tone: 'mint' as const,
          createdBy: 'B' as const,
          createdAt: '2026-11-13T10:05:00.000Z',
        },
      ],
      partnerBSticker: 'date_wait',
      partnerBMood: '期待见一面 🥰',
      partnerBMoodNote: '今晚去散步好不好',
      partnerBMoodUpdatedAt: '2026-11-13T10:10:00.000Z',
    },
    memories: [],
    plans: [],
    menu: [],
    orders: [],
    pet: lv1Pet,
    rewardedPlanIds: [],
  };
  const mergedMoodSnap = mergeCoupleSnapshots(localSnap, remoteSnap);
  assert.equal(mergedMoodSnap.config.partnerBSticker, 'date_wait');
  assert.equal(mergedMoodSnap.config.partnerBMoodNote, '今晚去散步好不好');
  const mergedCustomIds = (mergedMoodSnap.config.customMoodPresets ?? []).map(
    (c) => c.id
  );
  assert.ok(mergedCustomIds.includes('custom_milk_tea'));
  assert.ok(mergedCustomIds.includes('custom_remote_2'));
  assert.ok(!mergedCustomIds.includes('custom_deleted_1'));

  // 4. Handbook User Guide sections cover sugar, wishlist, and polaroid
  assert.equal(HANDBOOK_GUIDE_SECTIONS.length, 3);
  assert.deepEqual(
    HANDBOOK_GUIDE_SECTIONS.map((s) => s.id),
    ['sugar', 'wishlist', 'polaroid']
  );
  assert.ok(HANDBOOK_GUIDE_SECTIONS.every((s) => s.tips.length >= 2));

  // 5. Couple milestone dynamic progress bar & wishlist countdown calculation
  const samplePlans: PlanItem[] = [
    {
      id: 'p1',
      title: '心愿一',
      note: '',
      targetDate: '2026-10-31',
      category: '近期约会',
      completed: true,
      assignee: '双人同行',
      priority: '心动必做',
    },
    {
      id: 'p2',
      title: '心愿二',
      note: '',
      targetDate: '2026-11-02',
      category: '纪念日筹备',
      completed: true,
      assignee: '小糯筹备',
      priority: '纪念日特辑',
    },
    {
      id: 'p3',
      title: '去植物园温室拍一组胶片合照',
      note: '',
      targetDate: '2026-11-08',
      category: '近期约会',
      completed: false,
      assignee: '阿泽筹备',
      priority: '心动必做',
    },
    {
      id: 'p4',
      title: '在家布置天幕帐篷看老电影马拉松',
      note: '',
      targetDate: '2026-11-15',
      category: '近期约会',
      completed: false,
      assignee: '双人同行',
      priority: '周末慢享',
    },
  ];

  const step1 = calculateCoupleMilestoneProgress('2025-05-26', samplePlans, '2026-10-27');
  assert.equal(step1.daysTogether, 520);
  assert.equal(step1.anniversaryTargetDays, 600);
  assert.equal(step1.anniversaryDaysRemaining, 80);
  assert.equal(step1.completedWishes, 2);
  assert.equal(step1.totalWishes, 4);
  assert.equal(step1.wishlistMilestoneTarget, 3);
  assert.equal(step1.wishesRemainingToMilestone, 1);
  assert.equal(step1.nextWishId, 'p3');
  assert.equal(step1.nextWishCountdownDays, 12);

  // Achieving wish p3 increases dynamicProgressPercent and updates nextWishId
  const toggled = togglePlanItem(samplePlans, 'p3');
  const step2 = calculateCoupleMilestoneProgress('2025-05-26', toggled.plans, '2026-10-27');
  assert.equal(step2.completedWishes, 3);
  assert.ok(step2.dynamicProgressPercent > step1.dynamicProgressPercent);
  assert.equal(step2.nextWishId, 'p4');
  assert.equal(step2.nextWishCountdownDays, 19);
});

test('syncPartnerNamesInData updates partner names across candy notes, letters, and plans', () => {
  const dummyConfig: CoupleSpaceConfig = {
    ...INITIAL_COUPLE_CONFIG,
    partnerAName: '阿泽',
    partnerBName: '小糯',
    candyNotes: [
      {
        id: 'c1',
        author: '阿泽',
        content: '小糯今天辛苦啦 ♡',
        flavor: '草莓粉',
        date: '2026.10.01',
        unlocked: true,
      },
      {
        id: 'c2',
        author: '小糯',
        content: '阿泽记得早点睡',
        flavor: '奶油杏',
        date: '2026.10.02',
        unlocked: false,
      },
    ],
    loveLetters: [
      {
        id: 'l1',
        from: '阿泽',
        title: '致小糯的第一封信',
        preview: '和小糯在一起的每一天都很开心',
        unlockDate: '2026.10.01 · 已展信',
        opened: true,
      },
    ],
    blindBoxes: [
      {
        id: 'b1',
        category: '甜蜜约会',
        title: '小糯陪阿泽去海边看日出',
        hint: '阿泽定制',
      },
    ],
    moodSyncLine: '阿泽 晴空心动 · 小糯 甜莓微醺',
  };

  const dummyPlans: PlanItem[] = [
    {
      ...INITIAL_PLANS[0],
      id: 'p1',
      title: '阿泽与小糯的迪士尼之约',
      note: '阿泽准备相机',
      assignee: '阿泽 & 小糯',
    },
  ];

  const dummyMenu: MenuItem[] = [
    {
      ...INITIAL_MENU[0],
      id: 'm1',
      description: '阿泽为小糯送上温暖早安吻',
      assignee: '阿泽专属兑现',
    },
  ];

  const synced = syncPartnerNamesInData(
    { config: dummyConfig, plans: dummyPlans, menu: dummyMenu },
    '阿泽',
    '小糯',
    '小明',
    '小美'
  );

  assert.equal(synced.config.partnerAName, '小明');
  assert.equal(synced.config.partnerBName, '小美');
  assert.equal(synced.config.candyNotes[0].author, '小明');
  assert.equal(synced.config.candyNotes[0].content, '小美今天辛苦啦 ♡');
  assert.equal(synced.config.candyNotes[1].author, '小美');
  assert.equal(synced.config.candyNotes[1].content, '小明记得早点睡');
  assert.equal(synced.config.loveLetters[0].from, '小明');
  assert.equal(synced.config.loveLetters[0].title, '致小美的第一封信');
  assert.equal(synced.config.loveLetters[0].preview, '和小美在一起的每一天都很开心');
  assert.equal(synced.config.blindBoxes[0].title, '小美陪小明去海边看日出');
  assert.equal(synced.config.blindBoxes[0].hint, '小明定制');
  assert.equal(synced.plans[0].title, '小明与小美的迪士尼之约');
  assert.equal(synced.plans[0].assignee, '小明 & 小美');
  assert.equal(synced.menu[0].description, '小明为小美送上温暖早安吻');
  assert.equal(synced.menu[0].assignee, '小明专属兑现');
});

test('mergeCoupleSnapshots intelligently merges local and remote state without data loss', () => {
  const local: CoupleCloudSnapshot = {
    config: {
      ...INITIAL_COUPLE_CONFIG,
      candyNotes: [
        {
          id: 'c1',
          content: '本地糖果',
          author: '小明',
          date: '2026.11.01',
          flavor: '草莓粉',
          unlocked: true,
        },
      ],
      coupleQA: [
        {
          id: 'qa1',
          date: '2026.11.01',
          question: '第一次心动时刻',
          partnerAAnswer: '下雨天撑伞',
          partnerBAnswer: '',
          unlocked: false,
        },
      ],
    },
    memories: [
      {
        id: 'm-local',
        title: '本地新增回忆',
        caption: '海边看烟火',
        date: '2026.11.02',
        location: '海边',
        category: '甜蜜日常',
        scene: 'sunset_beach',
        likes: 1,
        likedByMe: true,
        rotationDeg: 0,
        partnerTag: '小明',
        weather: '晴',
      },
    ],
    plans: [
      {
        id: 'p1',
        title: '看电影',
        note: '周末晚上',
        targetDate: '2026-11-10',
        category: '近期约会',
        completed: true, // Local checked as completed
        assignee: '双人同行',
        priority: '心动必做',
      },
    ],
    menu: [],
    orders: [],
    pet: {
      name: '布丁',
      breed: '奶油猫',
      stage: 'youth',
      level: 5,
      exp: 40,
      maxExp: 100,
      fullness: 80,
      mood: 90,
      energy: 85,
      accessory: 'none',
      statusBubble: '喵~',
      lastAction: 'pet',
      diary: [
        {
          id: 'd-local',
          time: '12:00',
          text: '本地日记',
          intimacyDelta: 2,
        },
      ],
    },
    rewardedPlanIds: ['p1'],
  };

  const remote: CoupleCloudSnapshot = {
    config: {
      ...INITIAL_COUPLE_CONFIG,
      candyNotes: [
        {
          id: 'c1',
          content: '本地糖果',
          author: '小明',
          date: '2026.11.01',
          flavor: '草莓粉',
          unlocked: false, // Remote hadn't unlocked it yet
        },
        {
          id: 'c2',
          content: '伴侣新增糖果',
          author: '小美',
          date: '2026.11.02',
          flavor: '薄荷蜜',
          unlocked: true,
        },
      ],
      coupleQA: [
        {
          id: 'qa1',
          date: '2026.11.01',
          question: '第一次心动时刻',
          partnerAAnswer: '',
          partnerBAnswer: '操场散步',
          unlocked: true,
        },
      ],
    },
    memories: [
      {
        id: 'm-remote',
        title: '伴侣新增回忆',
        caption: '做草莓蛋糕',
        date: '2026.11.01',
        location: '厨房',
        category: '甜蜜日常',
        scene: 'picnic_cake',
        likes: 3,
        likedByMe: false,
        rotationDeg: 2,
        partnerTag: '小美',
        weather: '晴',
      },
    ],
    plans: [
      {
        id: 'p1',
        title: '看电影',
        note: '周末晚上',
        targetDate: '2026-11-10',
        category: '近期约会',
        completed: false, // Remote was not completed
        assignee: '双人同行',
        priority: '心动必做',
      },
      {
        id: 'p2',
        title: '去野餐',
        note: '公园草坪',
        targetDate: '2026-11-15',
        category: '旅行足迹',
        completed: false,
        assignee: '双人同行',
        priority: '周末慢享',
      },
    ],
    menu: [],
    orders: [],
    pet: {
      name: '布丁',
      breed: '奶油猫',
      stage: 'youth',
      level: 4,
      exp: 90,
      maxExp: 100,
      fullness: 70,
      mood: 80,
      energy: 70,
      accessory: 'none',
      statusBubble: '喵~',
      lastAction: 'feed',
      diary: [
        {
          id: 'd-remote',
          time: '10:00',
          text: '伴侣日记',
          intimacyDelta: 3,
        },
      ],
    },
    rewardedPlanIds: ['p0'],
  };

  const merged = mergeCoupleSnapshots(local, remote);

  // 1. Memories union
  assert.equal(merged.memories.length, 2);
  const memoryIds = merged.memories.map((m) => m.id);
  assert.ok(memoryIds.includes('m-local'));
  assert.ok(memoryIds.includes('m-remote'));

  // 2. Plans union & completed preserves true
  assert.equal(merged.plans.length, 2);
  const p1 = merged.plans.find((p) => p.id === 'p1');
  assert.equal(p1?.completed, true);

  // 3. Q&A answers merged (both A and B preserved)
  const qa1 = merged.config.coupleQA.find((q) => q.id === 'qa1');
  assert.equal(qa1?.partnerAAnswer, '下雨天撑伞');
  assert.equal(qa1?.partnerBAnswer, '操场散步');
  assert.equal(qa1?.unlocked, true);

  // 4. Candy notes union & unlocked preserves true
  assert.equal(merged.config.candyNotes.length, 2);
  const c1 = merged.config.candyNotes.find((c) => c.id === 'c1');
  assert.equal(c1?.unlocked, true);

  // 5. Pet level & exp takes max, diary unioned
  assert.equal(merged.pet.level, 5);
  assert.equal(merged.pet.exp, 90);
  assert.equal(merged.pet.diary.length, 2);

  // 6. Rewarded plan IDs unioned
  assert.deepEqual(merged.rewardedPlanIds.sort(), ['p0', 'p1'].sort());
});

test('INITIAL_COUPLE_CONFIG starts with clean candyNotes, blindBoxes, coupleQA, loveLetters and mergeCoupleSnapshots honors deletedIds tombstones', () => {
  assert.deepEqual(INITIAL_COUPLE_CONFIG.candyNotes, []);
  assert.equal(INITIAL_COUPLE_CONFIG.candyCount, 0);
  assert.deepEqual(INITIAL_COUPLE_CONFIG.blindBoxes, []);
  assert.deepEqual(INITIAL_COUPLE_CONFIG.coupleQA, []);
  assert.deepEqual(INITIAL_COUPLE_CONFIG.loveLetters, []);

  let deletedIds = appendDeletedId(undefined, 'plan-del');
  deletedIds = appendDeletedId(deletedIds, 'candy-del');
  deletedIds = appendDeletedId(deletedIds, 'box-del');
  deletedIds = appendDeletedId(deletedIds, 'qa-del');
  deletedIds = appendDeletedId(deletedIds, 'letter-del');
  deletedIds = appendDeletedId(deletedIds, 'mem-del');
  deletedIds = appendDeletedId(deletedIds, 'diary-del');

  const local: CoupleCloudSnapshot = {
    config: {
      ...INITIAL_COUPLE_CONFIG,
      deletedIds,
    },
    memories: [],
    plans: [],
    menu: [],
    orders: [],
    pet: {
      name: '布丁',
      breed: '奶油猫',
      stage: 'youth',
      level: 3,
      exp: 10,
      maxExp: 100,
      fullness: 80,
      mood: 90,
      energy: 85,
      accessory: 'none',
      statusBubble: '喵~',
      lastAction: 'pet',
      diary: [],
    },
    rewardedPlanIds: [],
  };

  const remote: CoupleCloudSnapshot = {
    ...local,
    config: {
      ...INITIAL_COUPLE_CONFIG,
      candyNotes: [
        { id: 'candy-del', content: '旧纸条', author: 'A', date: '2026.11.01', flavor: '草莓粉', unlocked: true },
        { id: 'candy-keep', content: '新纸条', author: 'B', date: '2026.11.02', flavor: '奶油杏', unlocked: false },
      ],
      blindBoxes: [
        { id: 'box-del', title: '旧盲盒', category: '甜蜜约会', hint: 'A' },
      ],
      coupleQA: [
        { id: 'qa-del', date: '2026.11.01', question: '旧问答', partnerAAnswer: '1', partnerBAnswer: '2', unlocked: true },
      ],
      loveLetters: [
        { id: 'letter-del', from: 'A', title: '旧信', preview: 'p', unlockDate: '已拆封', opened: true },
      ],
    },
    memories: [
      {
        id: 'mem-del',
        title: '旧回忆',
        caption: 'c',
        date: '2026.11.01',
        location: '家',
        category: '甜蜜日常',
        scene: 'cinema_night',
        likes: 0,
        likedByMe: false,
        rotationDeg: 0,
        partnerTag: 'A',
        weather: '晴',
      },
    ],
    plans: [
      {
        id: 'plan-del',
        title: '旧规划',
        note: '',
        targetDate: '2026-12-01',
        category: '近期约会',
        completed: false,
        assignee: '双人同行',
        priority: '心动必做',
      },
    ],
    pet: {
      ...local.pet,
      diary: [{ id: 'diary-del', time: '10:00', text: '旧日记', intimacyDelta: 2 }],
    },
  };

  const merged = mergeCoupleSnapshots(local, remote);
  assert.equal(merged.config.candyNotes.length, 1);
  assert.equal(merged.config.candyNotes[0].id, 'candy-keep');
  assert.equal(merged.config.candyCount, 1);
  assert.equal(merged.config.blindBoxes.length, 0);
  assert.equal(merged.config.coupleQA.length, 0);
  assert.equal(merged.config.loveLetters.length, 0);
  assert.equal(merged.memories.length, 0);
  assert.equal(merged.plans.length, 0);
  assert.equal(merged.pet.diary.length, 0);
  assert.ok(merged.config.deletedIds?.includes('plan-del'));
});

test('groupMemoriesByMonth groups memories newest-first by month and isolates undated postcards', () => {
  const base: Omit<MemoryItem, 'id' | 'date' | 'title'> = {
    caption: '甜',
    location: '小馆',
    category: '甜蜜日常',
    scene: 'cinema_night',
    likes: 1,
    likedByMe: true,
    rotationDeg: 0,
    partnerTag: '双人手账',
    weather: '晴',
  };
  const samples: MemoryItem[] = [
    { ...base, id: 'm1', date: '2026.10.05 · 18:20', title: '十月秋风' },
    { ...base, id: 'm2', date: '2026.11.13 · 12:40', title: '十一月午后' },
    { ...base, id: 'm3', date: '萌宠捎回', title: '小狗明信片' },
    { ...base, id: 'm4', date: '2026-11-01', title: '十一月初' },
  ];

  const groups = groupMemoriesByMonth(samples);
  assert.equal(groups.length, 3);
  assert.equal(groups[0].key, '2026-11');
  assert.equal(groups[0].label, '2026年11月');
  assert.deepEqual(
    groups[0].items.map((x) => x.id),
    ['m2', 'm4']
  );
  assert.equal(groups[1].key, '2026-10');
  assert.equal(groups[2].key, 'special-travel');
  assert.equal(groups[2].items[0].id, 'm3');
});

test('resolveMemoryAspectClass & nextAlbumRatioMode support auto, short, and tall album layouts', () => {
  assert.equal(resolveMemoryAspectClass({ cardRatio: undefined }, 'auto'), 'aspect-[4/3]');
  assert.equal(resolveMemoryAspectClass({ cardRatio: 'short' }, 'auto'), 'aspect-[4/3]');
  assert.equal(resolveMemoryAspectClass({ cardRatio: 'tall' }, 'auto'), 'aspect-[3/4]');

  assert.equal(resolveMemoryAspectClass({ cardRatio: 'tall' }, 'short'), 'aspect-[4/3]');
  assert.equal(resolveMemoryAspectClass({ cardRatio: 'short' }, 'tall'), 'aspect-[3/4]');

  for (const id of ['m1', 'm2', 'm3', 'm4', 'm5']) {
    assert.equal(
      resolveMemoryAspectClass({ id, cardRatio: undefined } as any, 'auto'),
      'aspect-[4/3]',
      'unset cardRatio in auto mode should default strictly to short 4:3'
    );
  }

  const s0 = resolvePolaroidScatterStyle('mem-a', 0);
  const s1 = resolvePolaroidScatterStyle('mem-b', 1);
  assert.ok(Math.abs(s0.rotateDeg) > 0 && Math.abs(s0.rotateDeg) <= 1.6);
  assert.ok(Math.abs(s1.rotateDeg) > 0 && Math.abs(s1.rotateDeg) <= 1.6);
  assert.deepEqual(s0, resolvePolaroidScatterStyle('mem-a', 0));

  assert.equal(nextAlbumRatioMode('auto'), 'short');
  assert.equal(nextAlbumRatioMode('short'), 'tall');
  assert.equal(nextAlbumRatioMode('tall'), 'auto');
  assert.equal(resolveAlbumRatioModeMeta('auto').shortLabel, '自选');
  assert.equal(resolveAlbumRatioModeMeta('short').shortLabel, '短图');
  assert.equal(resolveAlbumRatioModeMeta('tall').shortLabel, '长图');
});

test('MEMORY_FILTER_CATALOG & resolveMemoryFilterMeta return magazine filter presets and safe fallback', () => {
  assert.equal(MEMORY_FILTER_CATALOG.length, 8);
  assert.equal(resolveMemoryFilterMeta(undefined).id, 'original');
  assert.equal(resolveMemoryFilterMeta('original').cssFilter, 'none');
  const monochrome = resolveMemoryFilterMeta('monochrome_vogue');
  assert.ok(monochrome.cssFilter.includes('grayscale(1)'));
  assert.equal(monochrome.underlayBlend, 'lighten');
  const film = resolveMemoryFilterMeta('kodak_film');
  assert.equal(film.underlayBlend, 'color-dodge');
  assert.equal(film.overlayBlend, 'darken');
});

test('groupMemoriesByMonth floats pinned cover memories first inside each month', () => {
  const base: Omit<MemoryItem, 'id' | 'date' | 'title'> = {
    caption: '甜',
    location: '小馆',
    category: '甜蜜日常',
    scene: 'cinema_night',
    likes: 1,
    likedByMe: true,
    rotationDeg: 0,
    partnerTag: '双人手账',
    weather: '晴',
  };
  const samples: MemoryItem[] = [
    { ...base, id: 'm1', date: '2026.11.12', title: '普通' },
    { ...base, id: 'm2', date: '2026.11.03', title: '置顶星标', isPinned: true },
    { ...base, id: 'm3', date: '2026.10.20', title: '十月' },
  ];
  const groups = groupMemoriesByMonth(samples);
  assert.deepEqual(
    groups[0].items.map((x) => x.id),
    ['m2', 'm1']
  );
  assert.deepEqual(
    flattenOrderedMemories(samples).map((x) => x.id),
    ['m2', 'm1', 'm3']
  );
});

test('resolveMemoryPhotos, serializeMemoryPhotos, and applySerializedPhotosToMemory support up to 9 photos and remove stale extras', () => {
  assert.equal(MAX_POLAROID_PHOTOS, 9);

  // Legacy single photo
  const singleResolved = resolveMemoryPhotos({
    photoDataUrl: '/api/photos/a1',
    photoPosition: { x: 20, y: 80 },
  });
  assert.deepEqual(singleResolved, [
    { photoDataUrl: '/api/photos/a1', photoPosition: { x: 20, y: 80 } },
  ]);

  // 12 items supplied -> capped at 9
  const manyFrames = Array.from({ length: 12 }, (_, idx) => ({
    photoDataUrl: `/api/photos/p${idx + 1}`,
    photoPosition: { x: 50, y: idx * 10 },
  }));
  const serialized = serializeMemoryPhotos(manyFrames);
  assert.equal(serialized.photoDataUrl, '/api/photos/p1');
  assert.equal(serialized.extraPhotos?.length, 8);
  assert.equal(
    resolveMemoryPhotos(serialized).length,
    MAX_POLAROID_PHOTOS
  );

  // Updating an existing multi-photo memory down to 1 photo clears extraPhotos completely
  const baseMem: MemoryItem = {
    id: 'm-multi',
    title: '九宫格回忆',
    caption: '甜',
    date: '2026.11.14',
    location: '海边',
    category: '甜蜜日常',
    scene: 'sunset_beach',
    likes: 1,
    likedByMe: true,
    rotationDeg: 0,
    partnerTag: '双人',
    weather: '晴',
    photoDataUrl: '/api/photos/p1',
    photoPosition: { x: 50, y: 50 },
    extraPhotos: [{ photoDataUrl: '/api/photos/p2' }, { photoDataUrl: '/api/photos/p3' }],
  };

  const trimmed = applySerializedPhotosToMemory(baseMem, [
    { photoDataUrl: '/api/photos/p2', photoPosition: { x: 30, y: 70 } },
  ]);
  assert.equal(trimmed.photoDataUrl, '/api/photos/p2');
  assert.equal(trimmed.extraPhotos, undefined);
  assert.deepEqual(trimmed.photoPosition, { x: 30, y: 70 });

  const emptied = applySerializedPhotosToMemory(baseMem, []);
  assert.equal(emptied.photoDataUrl, undefined);
  assert.equal(emptied.extraPhotos, undefined);
});

test('Live Photo metadata survives resolve/serialize/reorder and strips stale or ephemeral blob URLs', () => {
  const frames = [
    {
      photoDataUrl: '/api/photos/p1',
      photoPosition: { x: 40, y: 60 },
      liveVideoUrl: '/api/videos/v1',
      liveDurationMs: 2850,
    },
    {
      photoDataUrl: '/api/photos/p2',
      photoPosition: { x: 50, y: 50 },
      liveVideoUrl: 'blob:http://localhost:3000/ephemeral-id',
      liveDurationMs: 3200,
    },
    {
      photoDataUrl: '/api/photos/p3',
      photoPosition: { x: 50, y: 20 },
      liveVideoUrl: '/api/videos/v3',
      liveDurationMs: 4100,
    },
  ];

  const serialized = serializeMemoryPhotos(frames);
  assert.equal(serialized.photoDataUrl, '/api/photos/p1');
  assert.equal(serialized.liveVideoUrl, '/api/videos/v1');
  assert.equal(serialized.liveDurationMs, 2850);
  assert.equal(serialized.extraPhotos?.length, 2);
  // Ephemeral blob: URL stripped on serialize so it never pollutes cloud state
  assert.equal(serialized.extraPhotos?.[0]?.liveVideoUrl, undefined);
  assert.equal(serialized.extraPhotos?.[0]?.liveDurationMs, undefined);
  // Server /api/videos/ URL preserved on extra photo
  assert.equal(serialized.extraPhotos?.[1]?.liveVideoUrl, '/api/videos/v3');
  assert.equal(serialized.extraPhotos?.[1]?.liveDurationMs, 4100);

  const resolved = resolveMemoryPhotos(serialized);
  assert.equal(resolved[0].liveVideoUrl, '/api/videos/v1');
  assert.equal(resolved[0].liveDurationMs, 2850);
  assert.equal(resolved[1].liveVideoUrl, undefined);
  assert.equal(resolved[2].liveVideoUrl, '/api/videos/v3');

  // Reordering frame 2 (static) to cover must clear old cover's liveVideoUrl/liveDurationMs
  const baseMem: MemoryItem = {
    id: 'm-live',
    title: '实况拍立得',
    caption: '海风吹过',
    date: '2026.12.05',
    location: '海边',
    category: '甜蜜日常',
    scene: 'sunset_beach',
    likes: 0,
    likedByMe: false,
    rotationDeg: 0,
    partnerTag: '双人',
    weather: '晴',
    ...serialized,
  };

  const swapped = applySerializedPhotosToMemory(baseMem, [
    resolved[1], // static frame becomes cover
    resolved[0], // old cover live photo becomes extraPhotos[0]
  ]);
  assert.equal(swapped.photoDataUrl, '/api/photos/p2');
  assert.equal(swapped.liveVideoUrl, undefined);
  assert.equal(swapped.liveDurationMs, undefined);
  assert.equal(swapped.extraPhotos?.[0]?.photoDataUrl, '/api/photos/p1');
  assert.equal(swapped.extraPhotos?.[0]?.liveVideoUrl, '/api/videos/v1');
  assert.equal(swapped.extraPhotos?.[0]?.liveDurationMs, 2850);
});

test('buildChatReplyQuote builds safe snapshots for text, image, audio, and AI messages', () => {
  const cfg = { partnerAName: '哥哥', partnerBName: '宝宝' };
  const textMsg: ChatMessageItem = {
    id: 'msg-1',
    senderRole: 'B',
    content: '  今天一起去吃\n草莓松饼吧   好不好？  ',
    type: 'text',
    createdAt: '2026-11-14T10:00:00Z',
  };
  const q1 = buildChatReplyQuote(textMsg, cfg);
  assert.equal(q1.senderName, '宝宝');
  assert.equal(q1.preview, '今天一起去吃 草莓松饼吧 好不好？');

  const audioMsg: ChatMessageItem = {
    id: 'msg-2',
    senderRole: 'A',
    content: '[语音消息]',
    type: 'audio',
    audioUrl: '/api/audio/abc',
    audioDurationSec: 14,
    createdAt: '2026-11-14T10:01:00Z',
  };
  const q2 = buildChatReplyQuote(audioMsg, cfg);
  assert.equal(q2.senderName, '哥哥');
  assert.equal(q2.type, 'audio');
  assert.equal(q2.preview, '[语音 14"]');

  const imgMsg: ChatMessageItem = {
    id: 'msg-3',
    senderRole: 'AI',
    content: '/api/photos/xyz',
    type: 'image',
    createdAt: '2026-11-14T10:02:00Z',
  };
  const q3 = buildChatReplyQuote(imgMsg, cfg);
  assert.equal(q3.senderName, '小鱼');
  assert.equal(q3.preview, '[相片]');
});

test('resolveHeroCelebrationState detects anniversary, 100-day, 520, custom anniversaries, and ordinary days', () => {
  const c1 = resolveHeroCelebrationState('2025-11-14', '2026-11-14');
  assert.equal(c1.isCelebration, true);
  assert.equal(c1.reason, 'anniversary');
  assert.match(c1.badgeLabel, /1 周年/);

  // 2024-08-19 + 99 days = 2024-11-26 (Day 100 inclusive)
  const c100 = resolveHeroCelebrationState('2024-08-19', '2024-11-26');
  assert.equal(c100.isCelebration, true);
  assert.equal(c100.reason, 'hundred_days');
  assert.match(c100.badgeLabel, /100 天/);

  const customList = [
    { id: 'c-1', title: '小可爱生日', date: '2023-06-18' },
  ];
  // 2024-01-02 -> 2026-06-18 is Day 899 (non-milestone day)
  const cCustom = resolveHeroCelebrationState('2024-01-02', '2026-06-18', customList);
  assert.equal(cCustom.isCelebration, true);
  assert.equal(cCustom.reason, 'custom');
  assert.equal(cCustom.badgeLabel, '小可爱生日');

  const normal = resolveHeroCelebrationState('2025-01-01', '2026-11-14', customList);
  assert.equal(normal.isCelebration, false);
  assert.equal(normal.reason, null);
});

test('resolveHeroCoverImage honors manual custom or Polaroid cover selection without auto-picking pinned photos', () => {
  const pinnedMem: MemoryItem = {
    id: 'mem-pinned',
    title: '置顶合照',
    caption: '...',
    date: '2026.11.10',
    location: '杭州',
    category: '旅行足迹',
    scene: 'sakura_train',
    likes: 3,
    likedByMe: false,
    rotationDeg: 0,
    partnerTag: '双人手账',
    weather: '晴',
    isPinned: true,
    photoDataUrl: '/api/photos/pinned-1.jpg',
    extraPhotos: [
      { photoDataUrl: '/api/photos/pinned-2.jpg', photoPosition: { x: 25, y: 70 } },
    ],
  };

  // Unset cover must stay default, NEVER auto-pick pinnedMem
  const def = resolveHeroCoverImage({}, [pinnedMem]);
  assert.equal(def.active, false);
  assert.equal(def.mode, 'default');
  assert.equal(def.imageUrl, null);

  // Manual Polaroid selection resolves chosen slide & position
  const pickedMem = resolveHeroCoverImage(
    {
      heroCoverMode: 'memory',
      heroCoverMemoryId: 'mem-pinned',
      heroCoverSlideIndex: 1,
    },
    [pinnedMem]
  );
  assert.equal(pickedMem.active, true);
  assert.equal(pickedMem.mode, 'memory');
  assert.equal(pickedMem.imageUrl, '/api/photos/pinned-2.jpg');
  assert.deepEqual(pickedMem.position, { x: 25, y: 70 });

  // Custom photo upload cover
  const custom = resolveHeroCoverImage(
    {
      heroCoverMode: 'custom',
      heroCoverUrl: '/api/photos/hero-custom.jpg',
      heroCoverPosition: { x: 50, y: 30, scale: 1.45 },
    },
    [pinnedMem]
  );
  assert.equal(custom.active, true);
  assert.equal(custom.mode, 'custom');
  assert.equal(custom.imageUrl, '/api/photos/hero-custom.jpg');
  assert.deepEqual(custom.position, { x: 50, y: 30 });
  assert.equal(custom.scale, 1.45);
  assert.equal(def.scale, 1);
});

test('resolveActiveQuickPing respects 12h TTL and mergeCoupleSnapshots resolves fresher quick ping or dismissal', () => {
  const baseTime = Date.parse('2026-11-14T10:00:00.000Z');
  const active = resolveActiveQuickPing(
    {
      quickPingFrom: 'A',
      quickPingBadge: '💭 想你了',
      quickPingNote: '什么时候下班呀',
      quickPingAt: '2026-11-14T09:30:00.000Z',
    },
    baseTime
  );
  assert.deepEqual(active, {
    fromRole: 'A',
    badge: '💭 想你了',
    note: '什么时候下班呀',
    createdAt: '2026-11-14T09:30:00.000Z',
  });

  // Expired after > 12h
  const expired = resolveActiveQuickPing(
    {
      quickPingFrom: 'A',
      quickPingBadge: '🫂 抱抱我',
      quickPingAt: new Date(baseTime - QUICK_PING_TTL_MS - 1000).toISOString(),
    },
    baseTime
  );
  assert.equal(expired, null);

  // Cloud merge picks fresher remote ping over stale local ping
  const dummyPet: PetState = {
    name: '布丁',
    breed: '奶油兔',
    stage: 'youth',
    level: 1,
    exp: 0,
    maxExp: 100,
    fullness: 80,
    mood: 80,
    energy: 80,
    accessory: 'none',
    statusBubble: '开心',
    lastAction: 'pet',
    diary: [],
  };
  const baseConfig: CoupleSpaceConfig = {
    ...INITIAL_COUPLE_CONFIG,
    quickPingFrom: 'A',
    quickPingBadge: '💭 想你了',
    quickPingAt: '2026-11-14T08:00:00.000Z',
  };
  const mergedNewerRemote = mergeCoupleSnapshots(
    {
      config: baseConfig,
      memories: [],
      plans: [],
      menu: [],
      orders: [],
      pet: dummyPet,
      rewardedPlanIds: [],
    },
    {
      config: {
        ...INITIAL_COUPLE_CONFIG,
        quickPingFrom: 'B',
        quickPingBadge: '🫂 抱抱我',
        quickPingNote: '早点休息',
        quickPingAt: '2026-11-14T09:45:00.000Z',
      },
      memories: [],
      plans: [],
      menu: [],
      orders: [],
      pet: dummyPet,
      rewardedPlanIds: [],
    }
  );
  assert.equal(mergedNewerRemote.config.quickPingFrom, 'B');
  assert.equal(mergedNewerRemote.config.quickPingBadge, '🫂 抱抱我');
  assert.equal(mergedNewerRemote.config.quickPingNote, '早点休息');

  // Newer local dismissal overrides older remote ping cleanly
  const mergedDismissedLocal = mergeCoupleSnapshots(
    {
      config: {
        ...INITIAL_COUPLE_CONFIG,
        quickPingFrom: undefined,
        quickPingBadge: undefined,
        quickPingNote: undefined,
        quickPingAt: '2026-11-14T10:10:00.000Z',
      },
      memories: [],
      plans: [],
      menu: [],
      orders: [],
      pet: dummyPet,
      rewardedPlanIds: [],
    },
    {
      config: {
        ...INITIAL_COUPLE_CONFIG,
        quickPingFrom: 'B',
        quickPingBadge: '🫂 抱抱我',
        quickPingAt: '2026-11-14T09:45:00.000Z',
      },
      memories: [],
      plans: [],
      menu: [],
      orders: [],
      pet: dummyPet,
      rewardedPlanIds: [],
    }
  );
  assert.equal(mergedDismissedLocal.config.quickPingBadge, undefined);
});

test('album likes track per-role state independently without auto-filling legacy or partner hearts', () => {
  // Legacy photo created with auto-seeded likes=1, likedByMe=true and no likedByRoles
  const legacyAutoLiked: MemoryItem = {
    id: 'm-legacy',
    title: '旧相纸',
    caption: '...',
    date: '2026.11.10',
    location: '公园',
    category: '甜蜜日常',
    scene: 'sakura_train',
    likes: 1,
    likedByMe: true,
    rotationDeg: 0,
    partnerTag: '双人',
    weather: '晴',
  };

  assert.deepEqual(resolveMemoryLikeState(legacyAutoLiked, 'A'), {
    likedByMe: false,
    likeCount: 0,
  });
  assert.deepEqual(resolveMemoryLikeState(legacyAutoLiked, 'B'), {
    likedByMe: false,
    likeCount: 0,
  });

  // Partner A likes -> A sees red heart count=1, Partner B sees outline heart count=1
  const afterA = toggleMemoryLikeForRole(
    legacyAutoLiked,
    'A',
    '2026-11-16T10:00:00.000Z'
  );
  assert.equal(afterA.nextLiked, true);
  assert.equal(afterA.memory.likedByMe, false);
  assert.deepEqual(resolveMemoryLikeState(afterA.memory, 'A'), {
    likedByMe: true,
    likeCount: 1,
  });
  assert.deepEqual(resolveMemoryLikeState(afterA.memory, 'B'), {
    likedByMe: false,
    likeCount: 1,
  });

  // Partner B independently likes on remote -> merging keeps BOTH likes = 2
  const afterB = toggleMemoryLikeForRole(
    legacyAutoLiked,
    'B',
    '2026-11-16T10:01:00.000Z'
  );
  const merged = mergeMemoryItemWithLikes(afterB.memory, afterA.memory);
  assert.equal(merged.likes, 2);
  assert.deepEqual(resolveMemoryLikeState(merged, 'A'), {
    likedByMe: true,
    likeCount: 2,
  });
  assert.deepEqual(resolveMemoryLikeState(merged, 'B'), {
    likedByMe: true,
    likeCount: 2,
  });

  // Partner A unlikes later -> B stays liked = true, A = false, count = 1
  const afterAUnlike = toggleMemoryLikeForRole(
    merged,
    'A',
    '2026-11-16T10:05:00.000Z'
  );
  assert.equal(afterAUnlike.nextLiked, false);
  const mergedAfterUnlike = mergeMemoryItemWithLikes(merged, afterAUnlike.memory);
  assert.deepEqual(resolveMemoryLikeState(mergedAfterUnlike, 'A'), {
    likedByMe: false,
    likeCount: 1,
  });
  assert.deepEqual(resolveMemoryLikeState(mergedAfterUnlike, 'B'), {
    likedByMe: true,
    likeCount: 1,
  });
});

test('kitchen order lifecycle closes cleanly on fulfillment/withdraw and prevents stale remote reversion', () => {
  const pendingOrder: KitchenOrder = {
    id: 'ORD-1001',
    items: [{ name: '夸夸卡', quantity: 1, heartCost: 2 }],
    totalHearts: 2,
    sweetNote: '想要夸夸',
    createdAt: '刚刚',
    createdAtTs: 1000,
    updatedAt: '2026-11-16T10:00:00.000Z',
    status: '待TA接单',
    fromRole: 'A',
  };

  // While pending: awaiting B fulfillment, active on both screens
  assert.equal(isOrderAwaitingMyFulfillment(pendingOrder, 'B'), true);
  assert.equal(isOrderAwaitingMyFulfillment(pendingOrder, 'A'), false);
  assert.equal(isOrderActiveForRole(pendingOrder, 'A'), true);
  assert.equal(isOrderActiveForRole(pendingOrder, 'B'), true);

  // Fulfiller B marks fulfilled -> immediately disappears for B & badge = 0, A gets dismissible receipt
  const fulfilledByB: KitchenOrder = {
    ...pendingOrder,
    status: '已温柔兑现',
    fulfilledAt: '2026-11-16T10:02:00.000Z',
    fulfilledBy: 'B',
    updatedAt: '2026-11-16T10:02:00.000Z',
  };
  assert.equal(isOrderAwaitingMyFulfillment(fulfilledByB, 'B'), false);
  assert.equal(isOrderActiveForRole(fulfilledByB, 'B'), false);
  assert.equal(isOrderActiveForRole(fulfilledByB, 'A'), true);

  // Merge stale local pendingOrder with newer remote fulfilledByB -> fulfilled state MUST win
  const mergedOrders = mergeKitchenOrders([pendingOrder], [fulfilledByB]);
  assert.equal(mergedOrders.length, 1);
  assert.equal(mergedOrders[0].status, '已温柔兑现');
  assert.equal(mergedOrders[0].fulfilledBy, 'B');

  // Requester A closes receipt -> closed for both
  const closedByA: KitchenOrder = {
    ...fulfilledByB,
    closedAt: '2026-11-16T10:03:00.000Z',
    updatedAt: '2026-11-16T10:03:00.000Z',
  };
  assert.equal(isOrderClosedForHistory(closedByA), true);
  assert.equal(isOrderActiveForRole(closedByA, 'A'), false);
  assert.equal(isOrderActiveForRole(closedByA, 'B'), false);

  // Legacy fulfilled order without fulfilledAt auto-closes cleanly
  const legacyFulfilled: KitchenOrder = {
    id: 'ORD-OLD',
    items: [{ name: '拥抱卡', quantity: 1, heartCost: 1 }],
    totalHearts: 1,
    sweetNote: 'old',
    createdAt: '昨天',
    status: '已温柔兑现',
  };
  assert.equal(isOrderClosedForHistory(legacyFulfilled), true);
  assert.equal(isOrderActiveForRole(legacyFulfilled, 'A'), false);
  assert.equal(isOrderActiveForRole(legacyFulfilled, 'B'), false);
});

test('mergeCoupleSnapshots keeps newly published local Polaroids at the front (newest-first) during concurrent partner sync', () => {
  const makeMem = (id: string, title: string, date: string): MemoryItem => ({
    id,
    title,
    caption: '回忆',
    date,
    location: '方糖小馆',
    category: '甜蜜日常',
    scene: 'cinema_night',
    photoDataUrl: `/api/photos/${id}`,
    likes: 0,
    likedByMe: false,
    likedByRoles: [],
    rotationDeg: 0,
    partnerTag: '双人手账',
    weather: '晴',
  });

  const old1 = makeMem('mem-100', '十一月相册1', '2026.11.20 · 12:00');
  const old2 = makeMem('mem-99', '十一月相册2', '2026.11.10 · 10:00');
  const brandNew = makeMem('mem-200', '十二月新相册', '2026.12.05 · 12:00');

  const local = {
    config: { ...INITIAL_COUPLE_CONFIG },
    memories: [brandNew, old1, old2],
    plans: [],
    menu: [],
    orders: [],
    pet: { ...INITIAL_PET_STATE },
    rewardedPlanIds: [],
  };
  const remote = {
    config: {
      ...INITIAL_COUPLE_CONFIG,
      partnerAMood: '超级开心',
      partnerAMoodUpdatedAt: '2026-12-05T04:00:00.000Z',
    },
    memories: [{ ...old1, likedByRoles: ['A' as const], likes: 1 }, old2],
    plans: [],
    menu: [],
    orders: [],
    pet: { ...INITIAL_PET_STATE },
    rewardedPlanIds: [],
  };

  const merged = mergeCoupleSnapshots(local, remote);
  assert.deepEqual(
    merged.memories.map((m) => m.id),
    ['mem-200', 'mem-100', 'mem-99'],
    'newly created local Polaroid must stay at index 0 rather than being pushed to the bottom'
  );
  assert.deepEqual(merged.memories[1].likedByRoles, ['A']);
  assert.equal(merged.config.partnerAMood, '超级开心');
});

test('rescueNonDeletedMemories rescues unsynced local Polaroids while honoring deletedIds tombstones', () => {
  const makeMem = (id: string): MemoryItem => ({
    id,
    title: id,
    caption: 'c',
    date: '2026.12.05 · 11:00',
    location: '小馆',
    category: '甜蜜日常',
    scene: 'cinema_night',
    photoDataUrl: `/api/photos/${id}`,
    likes: 0,
    likedByMe: false,
    rotationDeg: 0,
    partnerTag: '双人手账',
    weather: '晴',
  });

  const localMems = [makeMem('mem-unsent'), makeMem('mem-deleted'), makeMem('mem-shared')];
  const remoteMems = [makeMem('mem-remote-new'), makeMem('mem-shared')];

  const { memories, rescuedIds } = rescueNonDeletedMemories(
    localMems,
    remoteMems,
    ['mem-deleted']
  );

  assert.deepEqual(rescuedIds, ['mem-unsent']);
  assert.deepEqual(
    memories.map((m) => m.id),
    ['mem-unsent', 'mem-remote-new', 'mem-shared']
  );
});

test('adoptSanitizedMediaIntoSnapshot replaces inline Base64 media URLs without clobbering concurrent new memories', () => {
  const baseMem: MemoryItem = {
    id: 'mem-uploading',
    title: '上传中',
    caption: '甜',
    date: '2026.12.05 · 11:30',
    location: '小馆',
    category: '甜蜜日常',
    scene: 'cinema_night',
    photoDataUrl: 'data:image/webp;base64,AAAA',
    extraPhotos: [{ photoDataUrl: 'data:image/webp;base64,BBBB', photoPosition: { x: 40, y: 60 } }],
    voiceStickerUrl: 'data:audio/mp3;base64,CCCC',
    likes: 0,
    likedByMe: false,
    rotationDeg: 0,
    partnerTag: '双人手账',
    weather: '晴',
  };
  const addedMidFlight: MemoryItem = {
    ...baseMem,
    id: 'mem-added-mid-flight',
    title: '并发新增相纸',
    photoDataUrl: '/api/photos/already-clean',
    extraPhotos: undefined,
    voiceStickerUrl: undefined,
  };

  const liveSnapshot = {
    config: {
      ...INITIAL_COUPLE_CONFIG,
      partnerAAvatar: 'data:image/webp;base64,AVATAR',
      heartPoints: 99,
    },
    memories: [addedMidFlight, { ...baseMem, caption: '刚刚修改了文案' }],
    plans: [],
    menu: [],
    orders: [],
    pet: { ...INITIAL_PET_STATE },
    rewardedPlanIds: [],
  };

  const serverConfirmedSnapshot = {
    config: {
      ...INITIAL_COUPLE_CONFIG,
      partnerAAvatar: '/api/photos/avatar-clean',
      heartPoints: 97,
    },
    memories: [
      {
        ...baseMem,
        photoDataUrl: '/api/photos/main-clean',
        extraPhotos: [{ photoDataUrl: '/api/photos/extra-clean', photoPosition: { x: 40, y: 60 } }],
        voiceStickerUrl: '/api/audio/voice-clean',
      },
    ],
    plans: [],
    menu: [],
    orders: [],
    pet: { ...INITIAL_PET_STATE },
    rewardedPlanIds: [],
  };

  const adopted = adoptSanitizedMediaIntoSnapshot(liveSnapshot, serverConfirmedSnapshot);
  assert.equal(adopted.memories.length, 2, 'concurrently added memory must not be wiped');
  assert.equal(adopted.memories[0].id, 'mem-added-mid-flight');
  assert.equal(adopted.memories[1].id, 'mem-uploading');
  assert.equal(adopted.memories[1].caption, '刚刚修改了文案', 'concurrent caption edit must be preserved');
  assert.equal(adopted.memories[1].photoDataUrl, '/api/photos/main-clean');
  assert.equal(adopted.memories[1].extraPhotos?.[0]?.photoDataUrl, '/api/photos/extra-clean');
  assert.equal(adopted.memories[1].voiceStickerUrl, '/api/audio/voice-clean');
  assert.equal(adopted.config.partnerAAvatar, '/api/photos/avatar-clean');
  assert.equal(adopted.config.heartPoints, 99, 'live heartPoints must not be reverted');
});



