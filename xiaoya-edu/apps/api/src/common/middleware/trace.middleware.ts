import { randomUUID } from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';

/** 为每个请求生成 traceId（若上游未提供），挂到 req/res，便于链路追踪。 */
export function traceMiddleware(req: Request, res: Response, next: NextFunction) {
  const traceId = (req.headers['x-trace-id'] as string) || randomUUID();
  (req as any).traceId = traceId;
  res.setHeader('X-Trace-Id', traceId);
  next();
}
