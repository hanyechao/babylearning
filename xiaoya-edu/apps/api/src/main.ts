import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';

// 高频表（point_ledgers / answer_records）主键为 BigInt 自增，
// 原生 JSON.stringify 不支持 BigInt 会导致 res.json 抛 500。统一序列化为十进制字符串。
(BigInt.prototype as unknown as { toJSON: () => string }).toJSON = function () {
  return this.toString();
};
import { HttpException, ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { traceMiddleware } from './common/middleware/trace.middleware';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.setGlobalPrefix('api');
  app.enableCors();
  app.use(traceMiddleware);
  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(new TransformInterceptor());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      // 让 query/path 中的字符串数字（如 pageSize=50）按 DTO 声明类型自动转换，否则 @IsInt 校验失败
      transformOptions: { enableImplicitConversion: true },
      forbidNonWhitelisted: false,
      exceptionFactory: (errors) => {
        const fields = errors.map((e) => ({
          field: e.property,
          message: Object.values(e.constraints ?? {}).join('; '),
        }));
        return new HttpException({ code: 'VALIDATION_FAILED', message: 'validation failed', data: { fields } }, 422);
      },
    }),
  );

  const port = Number(process.env.PORT || 3000);
  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(`[xiaoya-api] listening on http://localhost:${port}`);
}

bootstrap().catch((e) => {
  // eslint-disable-next-line no-console
  console.error('bootstrap failed', e);
  process.exit(1);
});
