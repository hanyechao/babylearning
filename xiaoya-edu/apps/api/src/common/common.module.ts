import { Global, Module } from '@nestjs/common';
import { AuthGuard } from './guards/auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { ChildScopeGuard } from './guards/child-scope.guard';
import { IdempotencyService } from './idempotency/idempotency.service';

/** 全局导出通用守卫与幂等服务，业务模块可直接注入 / @UseGuards 使用 */
@Global()
@Module({
  providers: [AuthGuard, RolesGuard, ChildScopeGuard, IdempotencyService],
  exports: [AuthGuard, RolesGuard, ChildScopeGuard, IdempotencyService],
})
export class CommonModule {}
