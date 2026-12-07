import { Injectable } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';

/**
 * 通用幂等服务：基于 Redis SET NX。
 * 业务键 = `${scope}:${key}`，TTL 内重复请求返回首次结果引用。
 * 积分发放的幂等另由 point_ledgers.event_id 唯一约束保证（DB 层最终防线）。
 */
@Injectable()
export class IdempotencyService {
  constructor(private readonly redis: RedisService) {}

  /** 返回 true 表示首次（应执行业务），false 表示重复命中 */
  async tryAcquire(scope: string, key: string, ttlSec = 86400): Promise<boolean> {
    const r = await this.redis.client.set(`idem:${scope}:${key}`, '1', 'EX', ttlSec, 'NX');
    return r === 'OK';
  }

  async release(scope: string, key: string): Promise<void> {
    await this.redis.client.del(`idem:${scope}:${key}`).catch(() => undefined);
  }
}
