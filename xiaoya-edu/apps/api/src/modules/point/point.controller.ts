import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../common/guards/auth.guard';
import { CurrentUser, type AuthUser } from '../../common/decorators/current-user.decorator';
import { PrismaService } from '../../common/prisma/prisma.service';
import { assertChildOwned } from '../../common/util/ownership';
import { PointService } from './point.service';
import { GrantManualDto, LedgerQueryDto } from './point.dto';

@Controller('points')
@UseGuards(AuthGuard)
export class PointController {
  constructor(
    private readonly point: PointService,
    private readonly prisma: PrismaService,
  ) {}

  /** 家长手动发放芽币（manual_grant），幂等 */
  @Post('grant')
  async grantManual(@Body() dto: GrantManualDto, @CurrentUser() user: AuthUser) {
    await assertChildOwned(this.prisma, dto.childId, user.userId);
    const eventId = `manual:${user.userId}:${dto.childId}:${dto.requestId}`;
    const ledger = await this.point.grant({
      childId: dto.childId,
      event: 'manual_grant',
      eventId,
      deltaOverride: dto.amount,
      refType: 'manual',
      refId: dto.requestId,
      note: dto.note?.slice(0, 120),
    });
    return { granted: !!ledger, balance: ledger?.balanceAfter ?? (await this.point.balance(dto.childId)), ledgerId: ledger?.id ?? null };
  }

  @Get('balance')
  async balance(@Query() q: { childId: string }, @CurrentUser() user: AuthUser) {
    await assertChildOwned(this.prisma, q.childId, user.userId);
    return { balance: await this.point.balance(q.childId) };
  }

  @Get('ledger')
  async ledger(@Query() q: LedgerQueryDto, @CurrentUser() user: AuthUser) {
    await assertChildOwned(this.prisma, q.childId, user.userId);
    return this.point.ledger(q.childId, q.page, q.pageSize);
  }

  @Get('rules')
  async rules(@Query() q: { childId: string }, @CurrentUser() user: AuthUser) {
    await assertChildOwned(this.prisma, q.childId, user.userId);
    return this.point.rulesView(q.childId);
  }
}
