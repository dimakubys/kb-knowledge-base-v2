const windowSeconds = Number(process.env.RATE_LIMIT_WINDOW_SECONDS ?? 60);
const maxRequests = Number(process.env.RATE_LIMIT_MAX_REQUESTS ?? 30);

type Bucket = {
  count: number;
  expiresAt: number;
};

const buckets = new Map<string, Bucket>();

export function rateLimit(identifier: string) {
  const now = Date.now();
  const bucket = buckets.get(identifier);
  if (!bucket || bucket.expiresAt < now) {
    buckets.set(identifier, { count: 1, expiresAt: now + windowSeconds * 1000 });
    return { success: true, remaining: maxRequests - 1 };
  }
  if (bucket.count >= maxRequests) {
    return { success: false, remaining: 0 };
  }
  bucket.count += 1;
  buckets.set(identifier, bucket);
  return { success: true, remaining: maxRequests - bucket.count };
}
