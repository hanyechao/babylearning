import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/** 从路由参数取出 childId（配合 ChildScopeGuard 做归属校验） */
export const CurrentChildId = createParamDecorator((_: unknown, ctx: ExecutionContext) => {
  const req = ctx.switchToHttp().getRequest();
  return req.params.childId as string;
});
