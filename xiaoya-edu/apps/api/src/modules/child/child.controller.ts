import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../common/guards/auth.guard';
import { ChildScopeGuard } from '../../common/guards/child-scope.guard';
import { CurrentUser, type AuthUser } from '../../common/decorators/current-user.decorator';
import { ChildService } from './child.service';
import { CreateChildDto, UpdateSettingsDto } from './child.dto';

@Controller('children')
@UseGuards(AuthGuard)
export class ChildController {
  constructor(private readonly child: ChildService) {}

  @Post()
  create(@Body() dto: CreateChildDto, @CurrentUser() user: AuthUser) {
    return this.child.create(user.userId, dto);
  }

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.child.list(user.userId);
  }

  @Get(':childId')
  @UseGuards(ChildScopeGuard)
  get(@Param('childId') childId: string, @CurrentUser() user: AuthUser) {
    return this.child.get(user.userId, childId);
  }

  @Patch(':childId/settings')
  @UseGuards(ChildScopeGuard)
  updateSettings(@Param('childId') childId: string, @Body() dto: UpdateSettingsDto, @CurrentUser() user: AuthUser) {
    return this.child.updateSettings(user.userId, childId, dto);
  }
}
