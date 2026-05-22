/**
 * Per-IP token-bucket rate limiter — in-memory.
 *
 * Good enough for a single-instance deployment or a low-traffic site.
 * In serverless / multi-instance deployments the state is per-instance,
 * which means a determined attacker can burst by hitting cold instances.
 * For production multi-instance: swap the Map for Upstash Redis using
 * the @upstash/ratelimit package. The call signature here matches theirs
 * (returns { success, remaining, reset }) so the swap is a one-file edit.
 */

type Bucket = {
  tokens: number;
  last: number;
};

const buckets = new Map<string, Bucket>();

export type RateLimitResult = {
  success: boolean;
  remaining: number;
  reset: number;
};

export type RateLimitOptions = {
  /** Maximum tokens the bucket can hold (== max burst). */
  capacity: number;
  /** Tokens added per second. */
  refillPerSecond: number;
};

export function rateLimit(
  key: string,
  { capacity, refillPerSecond }: RateLimitOptions
): RateLimitResult {
  const now = Date.now();
  const bucket = buckets.get(key) ?? { tokens: capacity, last: now };
  // Refill since last check.
  const elapsed = (now - bucket.last) / 1000;
  bucket.tokens = Math.min(capacity, bucket.tokens + elapsed * refillPerSecond);
  bucket.last = now;

  if (bucket.tokens >= 1) {
    bucket.tokens -= 1;
    buckets.set(key, bucket);
    return {
      success: true,
      remaining: Math.floor(bucket.tokens),
      reset: now + Math.ceil(((capacity - bucket.tokens) / refillPerSecond) * 1000),
    };
  }
  buckets.set(key, bucket);
  return {
    success: false,
    remaining: 0,
    reset: now + Math.ceil(((1 - bucket.tokens) / refillPerSecond) * 1000),
  };
}

/** Pull the client IP from common proxy headers, falling back to a stable token. */
export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  const real = req.headers.get("x-real-ip");
  if (real) return real;
  return "unknown";
}
