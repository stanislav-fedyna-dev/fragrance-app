/**
 * Redis client singleton.
 * Story 2.3 — search result caching.
 */
import Redis from "ioredis";
import { env } from "~/env";

const globalForRedis = globalThis as unknown as {
  redis: Redis | undefined;
};

export const redis =
  globalForRedis.redis ??
  new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: 3,
    lazyConnect: true,
  });

if (env.NODE_ENV !== "production") globalForRedis.redis = redis;
