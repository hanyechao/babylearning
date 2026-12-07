import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { BusinessException } from '../../common/errors/business.exception';
import { MAX_CHILDREN_PER_PARENT, rulesForPreset } from '@xiaoya/shared';
import { birthMonthToAgeBand } from '../../common/util/business-day';
import type { CreateChildDto, UpdateSettingsDto } from './child.dto';

@Injectable()
export class ChildService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateChildDto) {
    const count = await this.prisma.childProfile.count({ where: { parentId: userId, deletedAt: null } });
    if (count >= MAX_CHILDREN_PER_PARENT) throw new BusinessException('CHILD_LIMIT', `max ${MAX_CHILDREN_PER_PARENT} children`);

    const dup = await this.prisma.childProfile.findFirst({
      where: { parentId: userId, nickname: dto.nickname, birthMonth: dto.birthMonth, deletedAt: null },
    });
    if (dup) throw new BusinessException('DUPLICATE_CHILD', 'child with same nickname and birthMonth exists');

    const preset = dto.preset || 'std';
    const ageBand = birthMonthToAgeBand(dto.birthMonth);
    const isCurrent = count === 0;

    return this.prisma.$transaction(async (tx) => {
      const child = await tx.childProfile.create({
        data: {
          parentId: userId,
          nickname: dto.nickname,
          birthMonth: dto.birthMonth,
          gender: dto.gender || 'unknown',
          avatarCode: dto.avatarCode || 'default_01',
          ageBand,
          isCurrent,
        },
      });

      await tx.parentSettings.create({
        data: { childId: child.id, preset },
      });

      // 为该孩子初始化积分规则（从预设模板复制，家长可后续微调）
      const tmpl = rulesForPreset(preset);
      await tx.pointRule.createMany({
        data: tmpl.map((r) => ({
          childId: child.id,
          event: r.event,
          value: r.value,
          dailyCap: r.dailyCap,
          multiplier: r.multiplier,
          enabled: r.enabled,
          preset,
        })),
      });

      return { child, preset, ageBand, isCurrent };
    });
  }

  async list(userId: string) {
    return this.prisma.childProfile.findMany({
      where: { parentId: userId, deletedAt: null },
      orderBy: [{ isCurrent: 'desc' }, { createdAt: 'asc' }],
    });
  }

  async get(userId: string, childId: string) {
    const child = await this.prisma.childProfile.findFirst({ where: { id: childId, parentId: userId, deletedAt: null } });
    if (!child) throw new BusinessException('RESOURCE_NOT_FOUND', 'child not found');
    const settings = await this.prisma.parentSettings.findUnique({ where: { childId } });
    return { child, settings };
  }

  async updateSettings(userId: string, childId: string, dto: UpdateSettingsDto) {
    const owned = await this.prisma.childProfile.findFirst({ where: { id: childId, parentId: userId, deletedAt: null }, select: { id: true } });
    if (!owned) throw new BusinessException('FORBIDDEN');

    const { version, ...patch } = dto;
    const res = await this.prisma.parentSettings.updateMany({
      where: { childId, version },
      data: { ...patch, version: { increment: 1 } },
    });
    if (res.count === 0) throw new BusinessException('CONFLICT_VERSION', 'settings changed by another request');
    return this.prisma.parentSettings.findUnique({ where: { childId } });
  }
}
