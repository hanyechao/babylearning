import { HttpException } from '@nestjs/common';
import { ErrorCode, ERROR_HTTP_STATUS } from '@xiaoya/shared';

/**
 * 业务异常。错误语义由结构化 `code` 传递，AllExceptionsFilter 据此映射 HTTP 状态。
 * 禁止用 message 文本来判断错误类型（避免 401/403 被误判为 500）。
 */
export class BusinessException extends HttpException {
  readonly code: ErrorCode;

  constructor(code: ErrorCode, message?: string) {
    const status = ERROR_HTTP_STATUS[code] ?? 500;
    super({ code, message: message ?? code }, status);
    this.code = code;
  }
}
