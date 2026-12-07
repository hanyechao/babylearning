import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { BusinessException } from '../../common/errors/business.exception';
import { GLOBAL_DAILY_CAP, rulesForPreset, type PointEvent, type PointPreset } from '@xiaoya/shared';
import { startOfBusinessDay } from '../../common/util/business-day';
import type { PointLedger } from '@prisma/client';

interface GrantOpts {
  childId: string;
  event: PointEvent;
  /** 幂等键，必须由调用方按业务语义确定性生成 */
  eventId: string;
  refType?: string;
  refId?: string;
  note?: string;
  /** 覆盖规则计算值（如 manual_grant 家长自定义金额） */
  deltaOverride?: number;
}

/**
 * 积分服务 —— 芽币发放的唯一入口。
 * 红线：禁止其他模块直接写 point_ledgers；所有入账必须经过 grant()。
 * 幂等：eventId 唯一约束；重复调用返回首次结果，不重复发豆。
 * 日上限：事件级 + 全局级，命中即静默跳过（不报错）。
 */
@Injectable()
export class PointService {
  private readonly logger = new Logger(PointService.name);

  constructor(private readonly prisma: PrismaService) {}

  /** 取某孩子某事件的规则：先孩子专属，再全局默认，缺失则懒初始化全局默认 */
  private async ruleFor(childId: string, event: PointEvent) {
    let rule = await this.prisma.pointRule.findUnique({ where: { childId_event: { childId, event } } });
    if (!rule) rule = await this.prisma.pointRule.findFirst({ where: { childId: null, event } });
    if (!rule) {
      await this.ensureGlobalDefaults();
      rule = await this.prisma.pointRule.findFirst({ where: { childId: null, event } });
    }
    return rule;
  }

  /** 全局默认规则（childId = null），按 std 模板懒初始化 */
  async ensureGlobalDefaults() {
    const tmpl = rulesForPreset('std');
    // childId 可空，复合唯一键 childId_event 的 where 输入不接受 null，故用 findFirst + create/update
    await this.prisma.$transaction(async (tx) => {
      for (const r of tmpl) {
        const exist = await tx.pointRule.findFirst({ where: { childId: null, event: r.event } });
        const data = { value: r.value, dailyCap: r.dailyCap, multiplier: r.multiplier, enabled: r.enabled, preset: 'std' };
        if (exist) {
          await tx.pointRule.update({ where: { id: exist.id }, data });
        } else {
          await tx.pointRule.create({ data: { childId: null, event: r.event, ...data } });
        }
      }
    });
  }

  private async childPreset(childId: string): Promise<PointPreset> {
    const s = await this.prisma.parentSettings.findUnique({ where: { childId }, select: { preset: true } });
    return (s?.preset as PointPreset) || 'std';
  }

  /** 发放芽币。返回 ledger；若被规则禁用/命中上限/重复幂等则返回 null。 */
  async grant(opts: GrantOpts): Promise<PointLedger | null> {
    const { childId, event, eventId, refType, refId, note, deltaOverride } = opts;

    const rule = await this.ruleFor(childId, event);
    let delta = deltaOverride ?? (rule ? Math.max(0, Math.round(rule.value * Number(rule.multiplier))) : 0);
    if (delta <= 0) {
      this.logger.debug(`grant skipped: event=${event} delta<=0 (child=${childId})`);
      return null;
    }

    // 事件级日上限
    if (rule?.dailyCap != null && rule.dailyCap > 0) {
      const start = startOfBusinessDay();
      const agg = await this.prisma.pointLedger.aggregate({
        where: { childId, event, createdAt: { gte: start } },
        _sum: { delta: true },
      });
      if ((agg._sum.delta ?? 0) + delta > rule.dailyCap) {
        this.logger.log(`event daily cap hit: child=${childId} event=${event}`);
        return null;
      }
    }

    // 全局日上限
    const preset = await this.childPreset(childId);
    const globalCap = GLOBAL_DAILY_CAP[preset];
    const dayStart = startOfBusinessDay();
    const dayAgg = await this.prisma.pointLedger.aggregate({
      where: { childId, createdAt: { gte: dayStart } },
      _sum: { delta: true },
    });
    if ((dayAgg._sum.delta ?? 0) + delta > globalCap) {
      this.logger.log(`global daily cap hit: child=${childId} preset=${preset} cap=${globalCap}`);
      return null;
    }

    return this.prisma.$transaction(async (tx) => {
      // 幂等：已存在则返回首次结果
      const exist = await tx.pointLedger.findUnique({ where: { eventId } });
      if (exist) return exist;

      const last = await tx.pointLedger.findFirst({ where: { childId }, orderBy: { id: 'desc' } });
      const balanceAfter = (last?.balanceAfter ?? 0) + delta;
      if (balanceAfter < 0) throw new BusinessException('INTERNAL_ERROR', 'balance below zero');

      return tx.pointLedger.create({
        data: { childId, eventId, event, delta, balanceAfter, refType, refId, note },
      });
    });
  }

  async balance(childId: string): Promise<number> {
    const last = await this.prisma.pointLedger.findFirst({ where: { childId }, orderBy: { id: 'desc' }, select: { balanceAfter: true } });
    return last?.balanceAfter ?? 0;
  }

  async ledger(childId: string, page = 1, pageSize = 20) {
    const skip = (page - 1) * pageSize;
    const [items, total] = await Promise.all([
      this.prisma.pointLedger.findMany({ where: { childId }, orderBy: { id: 'desc' }, skip, take: pageSize }),
      this.prisma.pointLedger.count({ where: { childId } }),
    ]);
    return { items, total, page, pageSize };
  }

  /** 返回合并后的规则视图（孩子专属覆盖全局默认）+ 全局日上限 */
  async rulesView(childId: string) {
    const global = await this.prisma.pointRule.findMany({ where: { childId: null } });
    const child = await this.prisma.pointRule.findMany({ where: { childId } });
    const byEvent = new Map(global.map((r) => [r.event, r]));
    for (const r of child) byEvent.set(r.event, r);
    const preset = await this.childPreset(childId);
    return {
      preset,
      globalDailyCap: GLOBAL_DAILY_CAP[preset],
      rules: [...byEvent.values()].map((r) => ({
        event: r.event,
        value: r.value,
        multiplier: Number(r.multiplier),
        dailyCap: r.dailyCap,
        enabled: r.enabled,
        source: r.childId ? 'child' : 'global',
      })),
    };
  }
}
