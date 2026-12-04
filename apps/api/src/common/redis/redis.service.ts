import { Injectable, Logger } from '@nestjs/common';

interface CachedPresence {
  userId: string;
  auraColor: string;
  currentMood: string;
  updatedAt: number;
  expiresAt: number;
}

/**
 * Adapter lưu trạng thái Online/Offline & màu hào quang tạm thời.
 * Dùng Upstash Redis REST API trên production (tối ưu gói miễn phí 10k req/ngày với TTL)
 * và fallback về Map bộ nhớ khi chạy cục bộ.
 */
@Injectable()
export class RedisService {
  private readonly logger = new Logger(RedisService.name);
  private readonly localCache = new Map<string, CachedPresence>();
  private readonly upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
  private readonly upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  async setUserPresence(
    userId: string,
    auraColor: string,
    currentMood: string,
    ttlSeconds = 120,
  ): Promise<void> {
    const payload: CachedPresence = {
      userId,
      auraColor,
      currentMood,
      updatedAt: Date.now(),
      expiresAt: Date.now() + ttlSeconds * 1000,
    };
    this.localCache.set(userId, payload);

    if (this.upstashUrl && this.upstashToken) {
      try {
        await fetch(`${this.upstashUrl}/set/presence:${userId}/${encodeURIComponent(JSON.stringify(payload))}?EX=${ttlSeconds}`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${this.upstashToken}` },
        });
      } catch (err) {
        this.logger.warn(`Upstash Redis write skipped: ${(err as Error).message}`);
      }
    }
  }

  getActivePresenceByMood(mood: string, excludeUserId?: string): CachedPresence[] {
    const now = Date.now();
    const matches: CachedPresence[] = [];
    for (const [key, item] of this.localCache.entries()) {
      if (item.expiresAt < now) {
        this.localCache.delete(key);
        continue;
      }
      if (item.currentMood === mood && item.userId !== excludeUserId) {
        matches.push(item);
      }
    }
    return matches;
  }
}
