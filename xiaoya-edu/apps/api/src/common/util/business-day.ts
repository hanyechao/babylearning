import { BUSINESS_TZ } from '@xiaoya/shared';

/** 返回当前业务日（Asia/Shanghai）的本地日期字符串 YYYY-MM-DD */
export function businessDateStr(d = new Date()): string {
  // 取上海时区的年月日
  const shanghai = new Intl.DateTimeFormat('sv-SE', { timeZone: BUSINESS_TZ }).format(d);
  return shanghai.slice(0, 10);
}

/** 返回当前业务日 00:00（上海）对应的 UTC Date，用于按天过滤 createdAt */
export function startOfBusinessDay(d = new Date()): Date {
  // Asia/Shanghai 固定 UTC+8，无夏令时：上海 YYYY-MM-DD 00:00 = UTC 同日 00:00 减 8 小时
  const [y, m, day] = businessDateStr(d).split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, day) - 8 * 3600 * 1000);
}

/** 由出生月 YYYY-MM 与当前日期计算月龄，再映射年龄层 */
export function birthMonthToAgeBand(birthMonth: string, now = new Date()): 'l1' | 'l2' | 'l3' {
  const [by, bm] = birthMonth.split('-').map(Number);
  const nowStr = new Intl.DateTimeFormat('sv-SE', { timeZone: BUSINESS_TZ }).format(now).slice(0, 7);
  const [ny, nm] = nowStr.split('-').map(Number);
  const months = (ny - by) * 12 + (nm - bm);
  if (months <= 59) return 'l1';
  if (months <= 83) return 'l2';
  return 'l3';
}
