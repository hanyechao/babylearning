import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { BusinessException } from '../errors/business.exception';

/** JWT 鉴权守卫：校验 Bearer token，挂载 req.user = { userId, role } */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest();
    const header = req.headers['authorization'] as string | undefined;
    if (!header?.startsWith('Bearer ')) {
      throw new BusinessException('UNAUTHORIZED', 'missing bearer token');
    }
    const token = header.slice(7);
    try {
      const payload = await this.jwt.verifyAsync<{ sub: string; role: string }>(token);
      req.user = { userId: payload.sub, role: payload.role };
      return true;
    } catch {
      throw new BusinessException('UNAUTHORIZED', 'invalid or expired token');
    }
  }
}
