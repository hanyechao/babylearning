import type { AgeBand, PointPreset, SubjectCode } from './enums.js';

/** 年龄分层规则（月龄）：l1 36-59, l2 60-83, l3 84-107；超出 108 按 l3 */
export const AGE_BAND_RULES: Record<AgeBand, [number, number]> = {
  l1: [36, 59],
  l2: [60, 83],
  l3: [84, 107],
};

/** 各层单次学习时长（分钟） */
export const BAND_STUDY_MINUTES: Record<AgeBand, [number, number]> = {
  l1: [8, 10],
  l2: [12, 15],
  l3: [15, 20],
};

/** 全局日上限（芽币），按预设 */
export const GLOBAL_DAILY_CAP: Record<PointPreset, number> = {
  easy: 80,
  std: 50,
  strict: 30,
};

/** 家长可配置的积分倍率档位 */
export const MULTIPLIER_OPTIONS = [0.5, 1.0, 1.5, 2.0] as const;

/** 单事件 value 合法范围 */
export const EVENT_VALUE_RANGE = [0, 50] as const;

/** 单孩子档案上限 */
export const MAX_CHILDREN_PER_PARENT = 3;

/** 默认游戏配置 */
export const DEFAULT_GAME_CONFIG = {
  freeGamesPerDay: 2,
  coinPerGame: 10,
  paidGameDailyLimit: 2,
  firstLearnThenPlay: true,
} as const;

/** 默认兑换配置 */
export const DEFAULT_EXCHANGE_CONFIG = {
  singleLimit: 300,
  weekLimit: 1,
  needApprove: true,
} as const;

/** 价格按年龄层上限（芽币） */
export const PRICE_CAP_BY_BAND: Record<AgeBand, number> = {
  l1: 120,
  l2: 300,
  l3: 500,
};

/** 业务日时区 */
export const BUSINESS_TZ = 'Asia/Shanghai';

/** 种子科目元数据 */
export const SEED_SUBJECTS: Array<{
  code: SubjectCode;
  name: string;
  iconCode: string;
  color: string;
  layout: 'path' | 'theme_grid';
}> = [
  { code: 'literacy', name: '识字与阅读', iconCode: 'book', color: '#1E7F5C', layout: 'path' },
  { code: 'numeracy', name: '数感与逻辑', iconCode: 'abacus', color: '#4C9AFF', layout: 'path' },
  { code: 'english', name: '英语启蒙', iconCode: 'earth', color: '#FFB43B', layout: 'path' },
  { code: 'general', name: '通识与习惯', iconCode: 'bulb', color: '#8A6FD0', layout: 'theme_grid' },
];

/** 积分倍率校验用集合 */
export const VALID_MULTIPLIERS = new Set(MULTIPLIER_OPTIONS);
