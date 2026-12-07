import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { BusinessException } from '../errors/business.exception';
import { ROLES_KEY } from '../decorators/roles.decorator';
import type { Role } from '@xiaoya/shared';

/** 角色守卫：必须先过 AuthGuard；校验当前用户角色是否在 @Roles() 声明内 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [ctx.getHandler(), ctx.getClass()]);
    if (!required?.length) return true;
    const req = ctx.switchToHttp().getRequest();
    const role = req.user?.role as Role | undefined;
    if (!role || !required.includes(role)) {
      throw new BusinessException('FORBIDDEN', 'insufficient role');
    }
    return true;
  }
}
