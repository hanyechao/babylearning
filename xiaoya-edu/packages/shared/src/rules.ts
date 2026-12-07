import { PointEvent, PointPreset } from './enums.js';
import { GLOBAL_DAILY_CAP } from './constants.js';

/** 单条积分规则模板 */
export interface PointRuleTemplate {
  event: PointEvent;
  /** 单次奖励（芽币），manual_grant 由家长自定义故为 0 占位 */
  value: number;
  /** 事件级日上限，null 表示不单独限制（走全局上限） */
  dailyCap: number | null;
  /** 默认倍率 */
  multiplier: number;
  enabled: boolean;
}

/** std 基准规则 —— 与 PRD 5.6 / 数值模型 v1 完全一致 */
const STD_RULES: PointRuleTemplate[] = [
  { event: 'task_done', value: 4, dailyCap: 16, multiplier: 1.0, enabled: true },
  { event: 'answer_correct', value: 1, dailyCap: 10, multiplier: 1.0, enabled: true },
  { event: 'all_tasks_done', value: 8, dailyCap: 8, multiplier: 1.0, enabled: true },
  { event: 'review_correct', value: 2, dailyCap: 6, multiplier: 1.0, enabled: true },
  { event: 'kp_first_master', value: 5, dailyCap: 10, multiplier: 1.0, enabled: true },
  { event: 'stage_pass', value: 15, dailyCap: 15, multiplier: 1.0, enabled: true },
  { event: 'streak_3d', value: 5, dailyCap: 10, multiplier: 1.0, enabled: true },
  { event: 'manual_grant', value: 0, dailyCap: null, multiplier: 1.0, enabled: true },
  { event: 'game_play', value: 0, dailyCap: 0, multiplier: 1.0, enabled: false },
];

/** 按预设缩放生成规则模板 */
function scale(base: PointRuleTemplate[], factor: number): PointRuleTemplate[] {
  return base.map((r) => ({
    ...r,
    value: r.event === 'manual_grant' ? 0 : Math.max(1, Math.round(r.value * factor)),
    dailyCap: r.dailyCap === null ? null : Math.max(0, Math.round(r.dailyCap * factor)),
  }));
}

/** 三档预设的规则模板（家长选预设时套用；后续可在高级面板微调） */
export const PRESET_RULE_TEMPLATES: Record<PointPreset, PointRuleTemplate[]> = {
  easy: scale(STD_RULES, 1.5),
  std: STD_RULES,
  strict: scale(STD_RULES, 0.6),
};

/** 取某预设的全局日上限 */
export function globalDailyCap(preset: PointPreset): number {
  return GLOBAL_DAILY_CAP[preset];
}

/** 取某预设的规则模板副本 */
export function rulesForPreset(preset: PointPreset): PointRuleTemplate[] {
  return PRESET_RULE_TEMPLATES[preset].map((r) => ({ ...r }));
}
