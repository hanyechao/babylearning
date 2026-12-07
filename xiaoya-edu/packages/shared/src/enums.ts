/**
 * 前后端共享枚举。
 * 采用 `as const` 对象 + 派生联合类型，既可在运行时取值校验，也可作为类型约束。
 * 所有值与 Prisma DDL 的 CHECK 约束保持一致（小写蛇形）。
 */

// ===== 账号与角色 =====
export const Role = {
  parent: 'parent',
  content_admin: 'content_admin',
  ops_admin: 'ops_admin',
  super_admin: 'super_admin',
} as const;
export type Role = (typeof Role)[keyof typeof Role];

export const AccountStatus = {
  active: 'active',
  locked: 'locked',
  deleted: 'deleted',
} as const;
export type AccountStatus = (typeof AccountStatus)[keyof typeof AccountStatus];

export const MemberTier = {
  free: 'free',
} as const;
export type MemberTier = (typeof MemberTier)[keyof typeof MemberTier];

// ===== 儿童 =====
export const AgeBand = {
  l1: 'l1',
  l2: 'l2',
  l3: 'l3',
} as const;
export type AgeBand = (typeof AgeBand)[keyof typeof AgeBand];

export const Gender = {
  male: 'male',
  female: 'female',
  unknown: 'unknown',
} as const;
export type Gender = (typeof Gender)[keyof typeof Gender];

// ===== 内容 =====
export const SubjectCode = {
  literacy: 'literacy',
  numeracy: 'numeracy',
  english: 'english',
  general: 'general',
} as const;
export type SubjectCode = (typeof SubjectCode)[keyof typeof SubjectCode];

export const SubjectLayout = {
  path: 'path',
  theme_grid: 'theme_grid',
} as const;
export type SubjectLayout = (typeof SubjectLayout)[keyof typeof SubjectLayout];

export const ContentStatus = {
  draft: 'draft',
  reviewing: 'reviewing',
  published: 'published',
  archived: 'archived',
} as const;
export type ContentStatus = (typeof ContentStatus)[keyof typeof ContentStatus];

export const UnitStatus = {
  draft: 'draft',
  published: 'published',
} as const;

export const ContentType = {
  pick_one: 'pick_one',
  match: 'match',
  drag: 'drag',
  read_along: 'read_along',
  listen: 'listen',
  story: 'story',
  sort: 'sort',
} as const;
export type ContentType = (typeof ContentType)[keyof typeof ContentType];

export const AssetKind = {
  audio: 'audio',
  image: 'image',
  lottie: 'lottie',
} as const;
export type AssetKind = (typeof AssetKind)[keyof typeof AssetKind];

// ===== 今日任务 =====
export const DailyTaskStatus = {
  pending: 'pending',
  partial: 'partial',
  completed: 'completed',
  skipped: 'skipped',
} as const;
export type DailyTaskStatus = (typeof DailyTaskStatus)[keyof typeof DailyTaskStatus];

export const DailyTaskItemStatus = {
  pending: 'pending',
  doing: 'doing',
  done: 'done',
  replaced: 'replaced',
  skipped: 'skipped',
} as const;
export type DailyTaskItemStatus = (typeof DailyTaskItemStatus)[keyof typeof DailyTaskItemStatus];

export const DailyTaskItemKind = {
  new: 'new',
  review: 'review',
} as const;
export type DailyTaskItemKind = (typeof DailyTaskItemKind)[keyof typeof DailyTaskItemKind];

// ===== 答题 =====
export const AnswerScene = {
  task: 'task',
  game_clear: 'game_clear',
  game_review: 'game_review',
  game_endless: 'game_endless',
  manual: 'manual',
} as const;
export type AnswerScene = (typeof AnswerScene)[keyof typeof AnswerScene];

export const KnowledgeState = {
  unknown: 'unknown',
  learning: 'learning',
  mastered: 'mastered',
  review_due: 'review_due',
} as const;
export type KnowledgeState = (typeof KnowledgeState)[keyof typeof KnowledgeState];

export const WrongQuestionStatus = {
  open: 'open',
  resolved: 'resolved',
  expired: 'expired',
} as const;
export type WrongQuestionStatus = (typeof WrongQuestionStatus)[keyof typeof WrongQuestionStatus];

// ===== 游戏 =====
export const GameScene = {
  lawn: 'lawn',
  yard: 'yard',
  pond: 'pond',
} as const;
export type GameScene = (typeof GameScene)[keyof typeof GameScene];

export const GameMode = {
  clear: 'clear',
  review: 'review',
  endless: 'endless',
} as const;
export type GameMode = (typeof GameMode)[keyof typeof GameMode];

export const GameSessionStatus = {
  reserved: 'reserved',
  running: 'running',
  finished: 'finished',
  abandoned: 'abandoned',
  failed: 'failed',
} as const;
export type GameSessionStatus = (typeof GameSessionStatus)[keyof typeof GameSessionStatus];

// ===== 积分 =====
export const PointEvent = {
  task_done: 'task_done',
  answer_correct: 'answer_correct',
  all_tasks_done: 'all_tasks_done',
  review_correct: 'review_correct',
  stage_pass: 'stage_pass',
  kp_first_master: 'kp_first_master',
  streak_3d: 'streak_3d',
  manual_grant: 'manual_grant',
  game_play: 'game_play',
} as const;
export type PointEvent = (typeof PointEvent)[keyof typeof PointEvent];

export const PointPreset = {
  easy: 'easy',
  std: 'std',
  strict: 'strict',
} as const;
export type PointPreset = (typeof PointPreset)[keyof typeof PointPreset];

// ===== 家长设置 =====
export const UnlockMode = {
  sequential: 'sequential',
  free: 'free',
} as const;
export type UnlockMode = (typeof UnlockMode)[keyof typeof UnlockMode];

// ===== 商城 =====
export const MallItemType = {
  skin: 'skin',
  theme: 'theme',
  privilege: 'privilege',
  real_coupon: 'real_coupon',
} as const;
export type MallItemType = (typeof MallItemType)[keyof typeof MallItemType];

export const MallItemStatus = {
  draft: 'draft',
  published: 'published',
  off_shelf: 'off_shelf',
} as const;
export type MallItemStatus = (typeof MallItemStatus)[keyof typeof MallItemStatus];

export const OrderType = {
  virtual: 'virtual',
  real_coupon: 'real_coupon',
} as const;
export type OrderType = (typeof OrderType)[keyof typeof OrderType];

export const OrderStatus = {
  pending: 'pending',
  approved: 'approved',
  rejected: 'rejected',
  fulfilled: 'fulfilled',
  done: 'done',
  refunded: 'refunded',
  expired: 'expired',
} as const;
export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];

// ===== 验证码场景 =====
export const OtpScene = {
  login: 'login',
  delete_account: 'delete_account',
  export_data: 'export_data',
} as const;
export type OtpScene = (typeof OtpScene)[keyof typeof OtpScene];

// ===== 业务错误码（PRD 10.3）=====
export const ErrorCode = {
  OK: 'OK',
  VALIDATION_FAILED: 'VALIDATION_FAILED',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  RESOURCE_NOT_FOUND: 'RESOURCE_NOT_FOUND',
  CONFLICT_VERSION: 'CONFLICT_VERSION',
  IDEMPOTENT_REPLAY: 'IDEMPOTENT_REPLAY',
  OTP_INVALID: 'OTP_INVALID',
  OTP_LOCKED: 'OTP_LOCKED',
  SMS_RATE_LIMIT: 'SMS_RATE_LIMIT',
  AGREEMENT_REQUIRED: 'AGREEMENT_REQUIRED',
  CHILD_LIMIT: 'CHILD_LIMIT',
  DUPLICATE_CHILD: 'DUPLICATE_CHILD',
  INVALID_BIRTH_MONTH: 'INVALID_BIRTH_MONTH',
  TIME_LIMIT: 'TIME_LIMIT',
  NO_QUOTA: 'NO_QUOTA',
  TASK_REQUIRED: 'TASK_REQUIRED',
  LEVEL_LOCKED: 'LEVEL_LOCKED',
  SESSION_RUNNING: 'SESSION_RUNNING',
  INSUFFICIENT_COIN: 'INSUFFICIENT_COIN',
  WEEK_LIMIT: 'WEEK_LIMIT',
  SINGLE_LIMIT: 'SINGLE_LIMIT',
  OWNED_LIMIT: 'OWNED_LIMIT',
  OUT_OF_STOCK: 'OUT_OF_STOCK',
  ILLEGAL_ORDER_TRANSITION: 'ILLEGAL_ORDER_TRANSITION',
  CONTENT_UNAVAILABLE: 'CONTENT_UNAVAILABLE',
  UPSTREAM_UNAVAILABLE: 'UPSTREAM_UNAVAILABLE',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const;
export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

// 错误码 → HTTP 状态映射
export const ERROR_HTTP_STATUS: Record<string, number> = {
  OK: 200,
  VALIDATION_FAILED: 422,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  RESOURCE_NOT_FOUND: 404,
  CONFLICT_VERSION: 409,
  IDEMPOTENT_REPLAY: 200,
  OTP_INVALID: 401,
  OTP_LOCKED: 429,
  SMS_RATE_LIMIT: 429,
  AGREEMENT_REQUIRED: 422,
  CHILD_LIMIT: 409,
  DUPLICATE_CHILD: 409,
  INVALID_BIRTH_MONTH: 422,
  TIME_LIMIT: 403,
  NO_QUOTA: 403,
  TASK_REQUIRED: 403,
  LEVEL_LOCKED: 403,
  SESSION_RUNNING: 409,
  INSUFFICIENT_COIN: 409,
  WEEK_LIMIT: 409,
  SINGLE_LIMIT: 409,
  OWNED_LIMIT: 409,
  OUT_OF_STOCK: 409,
  ILLEGAL_ORDER_TRANSITION: 409,
  CONTENT_UNAVAILABLE: 409,
  UPSTREAM_UNAVAILABLE: 503,
  INTERNAL_ERROR: 500,
};
