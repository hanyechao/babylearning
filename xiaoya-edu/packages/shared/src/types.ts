import type { ErrorCode } from './enums.js';

/** 统一响应封装（PRD 8.1） */
export interface ApiResponse<T = unknown> {
  code: ErrorCode | string;
  message: string;
  data: T;
  traceId: string;
}

/** 字段级校验错误 */
export interface ValidationFieldError {
  field: string;
  message: string;
}

export interface ValidationErrorData {
  fields: ValidationFieldError[];
}

/** 分页响应 */
export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
