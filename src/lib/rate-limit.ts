import { Ratelimit } from "@upstash/ratelimit";
import { redis } from "./redis";

const limiter = redis ? new Ratelimit({
  redis, limiter: Ratelimit.slidingWindow(30, "1 m"),
  analytics: true, prefix: "shopstack:ratelimit"
}) : null;

export async function checkRateLimit(identifier: string) {
  if (!limiter) return { success: true };
  return limiter.limit(identifier);
}
