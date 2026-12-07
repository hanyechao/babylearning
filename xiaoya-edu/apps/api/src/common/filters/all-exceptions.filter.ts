import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';
import { ErrorCode } from '@xiaoya/shared';
import { BusinessException } from '../errors/business.exception';

/**
 * 全局异常过滤器。错误语义优先读结构化 code，message 仅作兜底展示。
 * 校验失败统一返回 422 + 字段明细，避免 401/403 被吞成 500。
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();
    const traceId = (req as any).traceId;

    let code: string = ErrorCode.INTERNAL_ERROR;
    let message = 'Internal error';
    let status = 500;
    let data: unknown = null;

    if (exception instanceof BusinessException) {
      code = exception.code;
      status = exception.getStatus();
      const r = exception.getResponse();
      message = typeof r === 'string' ? r : (r as any).message ?? code;
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const r = exception.getResponse() as any;
      // 结构化映射：Nest 内置异常 → 业务码
      if (status === 401) code = ErrorCode.UNAUTHORIZED;
      else if (status === 403) code = ErrorCode.FORBIDDEN;
      else if (status === 404) code = ErrorCode.RESOURCE_NOT_FOUND;
      else if (status === 400 || status === 422) {
        code = ErrorCode.VALIDATION_FAILED;
        status = 422;
        data = r?.data ?? { fields: Array.isArray(r?.message) ? r.message.map((m: any) => ({ field: m.property ?? m, message: m })) : [{ field: '_', message: r?.message }] };
      }
      message = typeof r === 'string' ? r : r?.message ?? code;
    } else if (exception instanceof Error) {
      message = exception.message;
      this.logger.error(exception.stack ?? exception.message);
    }

    if (status >= 500) {
      this.logger.error(`[${code}] ${message}`, exception instanceof Error ? exception.stack : undefined);
    }
    res.status(status).json({ code, message, data, traceId });
  }
}
