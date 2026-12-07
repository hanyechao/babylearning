import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import type { Request } from 'express';

/** 统一响应封装：{ code, message, data, traceId } */
@Injectable()
export class TransformInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest<Request>();
    const traceId = (req as any).traceId;
    return next.handle().pipe(
      map((data) => ({
        code: 'OK',
        message: 'OK',
        data: data === undefined ? null : data,
        traceId,
      })),
    );
  }
}
