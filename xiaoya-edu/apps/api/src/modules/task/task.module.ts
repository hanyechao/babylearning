import { Module } from '@nestjs/common';
import { PointModule } from '../point/point.module';
import { TaskService } from './task.service';
import { TaskController } from './task.controller';

@Module({
  imports: [PointModule],
  controllers: [TaskController],
  providers: [TaskService],
  exports: [TaskService],
})
export class TaskModule {}
