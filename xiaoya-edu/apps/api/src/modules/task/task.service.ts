import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { BusinessException } from '../../common/errors/business.exception';
import { PointService } from '../point/point.service';
import { startOfBusinessDay, businessDateStr } from '../../common/util/business-day';

const TASK_ITEM_COIN = 4; // 与 point_rules task_done 默认值一致

@Injectable()
export class TaskService {
  private readonly logger = new Logger(TaskService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly point: PointService,
  ) {}

  /** 取今日任务；childId 缺省时取该家长当前（is_current）孩子 */
  async today(userId: string, childId?: string) {
    const cid = childId || (await this.currentChildId(userId));
    const child = await this.prisma.childProfile.findFirst({ where: { id: cid, parentId: userId, deletedAt: null } });
    if (!child) throw new BusinessException('RESOURCE_NOT_FOUND', 'child not found');

    const dayStart = startOfBusinessDay();
    const dayEnd = new Date(dayStart.getTime() + 24 * 3600 * 1000);
    let task = await this.prisma.dailyTask.findFirst({
      where: { childId: cid, taskDate: { gte: dayStart, lt: dayEnd } },
      include: { items: { orderBy: { seq: 'asc' } } },
    });

    if (!task) {
      task = await this.generate(cid, child.ageBand, dayStart);
    }
    return task;
  }

  private async currentChildId(userId: string): Promise<string> {
    const c = await this.prisma.childProfile.findFirst({
      where: { parentId: userId, deletedAt: null, isCurrent: true },
      select: { id: true },
    });
    if (!c) {
      const any = await this.prisma.childProfile.findFirst({ where: { parentId: userId, deletedAt: null }, select: { id: true } });
      if (!any) throw new BusinessException('RESOURCE_NOT_FOUND', 'no child profile');
      return any.id;
    }
    return c.id;
  }

  /** 生成今日任务：每个启用科目取一个可学单元（按 ageBand） */
  private async generate(childId: string, ageBand: string, taskDate: Date) {
    const settings = await this.prisma.parentSettings.findUnique({ where: { childId } });
    const enabled = settings?.enabledSubjects?.length ? settings.enabledSubjects : ['literacy', 'numeracy', 'english', 'general'];

    // 每个科目取第一个有已发布题目的单元
    const units = await this.prisma.unit.findMany({
      where: {
        status: 'published',
        stage: { status: 'published', ageBand },
        contentUnits: { some: { status: 'published', deletedAt: null } },
      },
      include: {
        stage: { select: { subject: { select: { code: true } } } },
        contentUnits: { where: { status: 'published', deletedAt: null }, select: { id: true }, orderBy: { id: 'asc' } },
      },
      orderBy: { seq: 'asc' },
    });

    const picked: { subjectCode: string; unitId: string; contentIds: string[]; estMinutes: number }[] = [];
    const seen = new Set<string>();
    for (const u of units) {
      if (!enabled.includes(u.stage.subject.code)) continue;
      if (seen.has(u.stage.subject.code)) continue;
      if (!u.contentUnits.length) continue;
      seen.add(u.stage.subject.code);
      picked.push({ subjectCode: u.stage.subject.code, unitId: u.id, contentIds: u.contentUnits.map((c) => c.id), estMinutes: u.estMinutes });
      if (picked.length >= 4) break;
    }

    if (!picked.length) {
      this.logger.warn(`no published units for child=${childId} ageBand=${ageBand}; creating empty task`);
    }

    return this.prisma.$transaction(async (tx) => {
      const task = await tx.dailyTask.create({
        data: {
          childId,
          taskDate,
          unitCount: picked.length,
          estMinutes: picked.reduce((s, p) => s + p.estMinutes, 0) || 10,
          status: 'pending',
          genReason: { ageBand, enabledSubjects: enabled, source: 'auto' },
          items: {
            create: picked.map((p, i) => ({
              subjectCode: p.subjectCode,
              unitId: p.unitId,
              contentIds: p.contentIds,
              kind: 'new',
              coinReward: TASK_ITEM_COIN,
              seq: i,
              status: 'pending',
            })),
          },
        },
        include: { items: { orderBy: { seq: 'asc' } } },
      });
      return task;
    });
  }

  /** 标记任务项完成 → 发 task_done；全部完成 → 发 all_tasks_done */
  async markItemDone(userId: string, childId: string, itemId: string) {
    const owned = await this.prisma.childProfile.findFirst({ where: { id: childId, parentId: userId, deletedAt: null }, select: { id: true } });
    if (!owned) throw new BusinessException('FORBIDDEN');

    const item = await this.prisma.dailyTaskItem.findUnique({ where: { id: itemId }, include: { dailyTask: true } });
    if (!item) throw new BusinessException('RESOURCE_NOT_FOUND', 'task item not found');
    if (item.dailyTask.childId !== childId) throw new BusinessException('FORBIDDEN');
    if (item.status === 'done') {
      // 幂等：已完成则直接返回，不重复发豆
      return this.reloadTask(item.dailyTaskId);
    }

    await this.prisma.dailyTaskItem.update({ where: { id: itemId }, data: { status: 'done', doneAt: new Date() } });
    await this.point.grant({ childId, event: 'task_done', eventId: `task_item:${itemId}`, refType: 'task_item', refId: itemId });

    // 检查是否全部完成
    const task = await this.reloadTask(item.dailyTaskId);
    const allDone = task.items.length > 0 && task.items.every((it) => it.status === 'done' || it.status === 'skipped');
    const hasDone = task.items.some((it) => it.status === 'done');
    if (allDone && hasDone && task.status !== 'completed') {
      await this.prisma.dailyTask.update({ where: { id: task.id }, data: { status: 'completed', completedAt: new Date() } });
      const dateStr = businessDateStr();
      await this.point.grant({ childId, event: 'all_tasks_done', eventId: `all_tasks:${childId}:${dateStr}`, refType: 'daily_task', refId: task.id });
    } else if (task.status === 'pending') {
      await this.prisma.dailyTask.update({ where: { id: task.id }, data: { status: 'partial' } });
    }

    return this.reloadTask(item.dailyTaskId);
  }

  private async reloadTask(taskId: string) {
    return this.prisma.dailyTask.findUniqueOrThrow({
      where: { id: taskId },
      include: { items: { orderBy: { seq: 'asc' } } },
    });
  }
}
