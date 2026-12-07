import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PrismaModule } from './common/prisma/prisma.module';
import { RedisModule } from './common/redis/redis.module';
import { CommonModule } from './common/common.module';
import { AuthModule } from './modules/auth/auth.module';
import { ChildModule } from './modules/child/child.module';
import { TaskModule } from './modules/task/task.module';
import { AnswerModule } from './modules/answer/answer.module';
import { PointModule } from './modules/point/point.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }),
    JwtModule.registerAsync({
      global: true,
      useFactory: () => ({
        secret: process.env.JWT_ACCESS_SECRET || 'dev_secret_change_me',
        signOptions: { expiresIn: Number(process.env.JWT_ACCESS_TTL || 7200) },
      }),
    }),
    PrismaModule,
    RedisModule,
    CommonModule,
    AuthModule,
    ChildModule,
    TaskModule,
    AnswerModule,
    PointModule,
  ],
})
export class AppModule {}
