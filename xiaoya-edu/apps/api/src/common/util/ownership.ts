import type { PrismaService } from '../prisma/prisma.service';
import { BusinessException } from '../errors/business.exception';

/** 校验 childId 归属当前用户，防止越权。供各 controller 复用。 */
export async function assertChildOwned(prisma: PrismaService, childId: string, userId: string) {
  const c = await prisma.childProfile.findUnique({
    where: { id: childId, deletedAt: null },
    select: { parentId: true, id: true },
  });
  if (!c) throw new BusinessException('RESOURCE_NOT_FOUND', 'child not found');
  if (c.parentId !== userId) throw new BusinessException('FORBIDDEN', 'child does not belong to user');
  return c.id;
}
