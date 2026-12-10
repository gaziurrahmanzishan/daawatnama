/**
 * Small per-instance rate limiter for the public API routes. It is a first line only: the real
 * caps live in the database (dn_throttle), which also covers direct calls with the public key.
 */
const hits = new Map<string, { n: number; reset: number }>();

export function clientIp(req: Request) {
  return (req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",")[0] || "anon").trim();
}

export function rateLimited(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  if (hits.size > 5000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
  const h = hits.get(key);
  if (!h || h.reset < now) {
    hits.set(key, { n: 1, reset: now + windowMs });
    return false;
  }
  h.n += 1;
  return h.n > limit;
}

export const tooMany = () => Response.json({ error: "slow_down" }, { status: 429 });
