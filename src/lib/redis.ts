import { Redis } from "@upstash/redis";

export const redis = process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  ? new Redis({ url: process.env.UPSTASH_REDIS_REST_URL, token: process.env.UPSTASH_REDIS_REST_TOKEN })
  : null;

export async function cached<T>(key: string, ttlSeconds: number, load: () => Promise<T>): Promise<T> {
  if (!redis) return load();
  try {
    const hit = await redis.get<T>(key);
    if (hit) return hit;
    const value = await load();
    await redis.set(key, value, { ex: ttlSeconds });
    return value;
  } catch {
    return load(); // Redis failure should not take down the storefront.
  }
}
