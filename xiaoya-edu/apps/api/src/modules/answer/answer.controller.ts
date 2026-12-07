import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../common/guards/auth.guard';
import { CurrentUser, type AuthUser } from '../../common/decorators/current-user.decorator';
import { AnswerService } from './answer.service';
import { SubmitAnswerDto } from './answer.dto';

@Controller('answers')
@UseGuards(AuthGuard)
export class AnswerController {
  constructor(private readonly answer: AnswerService) {}

  @Post()
  submit(@Body() dto: SubmitAnswerDto, @CurrentUser() user: AuthUser) {
    return this.answer.submit(user.userId, dto);
  }
}
