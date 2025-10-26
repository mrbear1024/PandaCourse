type RateLimitBucket = {
  hits: number;
  reset: number;
};

const buckets = new Map<string, RateLimitBucket>();

export type RateLimitResult = {
  success: boolean;
  remaining: number;
  reset: number;
};

export function hitRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): RateLimitResult {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.reset < now) {
    const nextBucket = { hits: 1, reset: now + windowMs };
    buckets.set(key, nextBucket);
    return {
      success: true,
      remaining: limit - 1,
      reset: nextBucket.reset,
    };
  }

  if (bucket.hits >= limit) {
    return {
      success: false,
      remaining: 0,
      reset: bucket.reset,
    };
  }

  bucket.hits += 1;
  return {
    success: true,
    remaining: limit - bucket.hits,
    reset: bucket.reset,
  };
}

export function getClientKey(
  remoteAddress: string | undefined | null,
  extra?: string,
) {
  const base = remoteAddress ?? "unknown";
  return extra ? `${base}:${extra}` : base;
}
