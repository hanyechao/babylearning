import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BusinessException } from '../errors/business.exception';

/**
 * 儿童归属守卫：校验路由参数 :childId 属于当前登录家长，
 * 防止越权访问他人孩子数据。通过后把 child 挂到 req.child。
 */
@Injectable()
export class ChildScopeGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest();
    const childId = req.params?.childId;
    const userId = req.user?.userId;
    if (!childId || !userId) throw new BusinessException('UNAUTHORIZED');

    const child = await this.prisma.childProfile.findUnique({
      where: { id: childId, deletedAt: null },
      select: { id: true, parentId: true, ageBand: true, nickname: true },
    });
    if (!child) throw new BusinessException('RESOURCE_NOT_FOUND', 'child not found');
    if (child.parentId !== userId) throw new BusinessException('FORBIDDEN', 'child does not belong to user');

    req.child = child;
    return true;
  }
}
