import { Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../common/guards/auth.guard';
import { ChildScopeGuard } from '../../common/guards/child-scope.guard';
import { CurrentUser, type AuthUser } from '../../common/decorators/current-user.decorator';
import { TaskService } from './task.service';
import { TodayQueryDto } from './task.dto';

@Controller('tasks')
@UseGuards(AuthGuard)
export class TaskController {
  constructor(private readonly task: TaskService) {}

  @Get('today')
  today(@Query() q: TodayQueryDto, @CurrentUser() user: AuthUser) {
    return this.task.today(user.userId, q.childId);
  }

  @Post(':childId/items/:itemId/done')
  @UseGuards(ChildScopeGuard)
  markDone(@Param('childId') childId: string, @Param('itemId') itemId: string, @CurrentUser() user: AuthUser) {
    return this.task.markItemDone(user.userId, childId, itemId);
  }
}
