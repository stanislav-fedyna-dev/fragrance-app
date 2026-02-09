import { describe, it, expect, beforeEach, vi } from "vitest";

/**
 * Rate limiter logic test (AC #7).
 * Tests the core rate limiting algorithm isolated from Next.js middleware.
 */

const RATE_LIMIT = 10;
const WINDOW_MS = 60_000;

type RateLimitEntry = { count: number; resetTime: number };

function createRateLimiter() {
  const map = new Map<string, RateLimitEntry>();

  function isRateLimited(ip: string): boolean {
    const now = Date.now();
    const entry = map.get(ip);

    if (!entry || now > entry.resetTime) {
      map.set(ip, { count: 1, resetTime: now + WINDOW_MS });
      return false;
    }

    entry.count++;
    return entry.count > RATE_LIMIT;
  }

  return { isRateLimited, map };
}

describe("Rate Limiter (AC #7)", () => {
  let limiter: ReturnType<typeof createRateLimiter>;

  beforeEach(() => {
    limiter = createRateLimiter();
  });

  it("allows first request", () => {
    expect(limiter.isRateLimited("1.2.3.4")).toBe(false);
  });

  it("allows 10 requests from the same IP within window", () => {
    for (let i = 0; i < 10; i++) {
      expect(limiter.isRateLimited("1.2.3.4")).toBe(false);
    }
  });

  it("blocks 11th request from the same IP (AC #7: >10 req/min → 429)", () => {
    for (let i = 0; i < 10; i++) {
      limiter.isRateLimited("1.2.3.4");
    }
    expect(limiter.isRateLimited("1.2.3.4")).toBe(true);
  });

  it("tracks different IPs independently", () => {
    for (let i = 0; i < 10; i++) {
      limiter.isRateLimited("1.2.3.4");
    }
    // 11th from same IP → blocked
    expect(limiter.isRateLimited("1.2.3.4")).toBe(true);
    // Different IP → allowed
    expect(limiter.isRateLimited("5.6.7.8")).toBe(false);
  });

  it("resets after window expires", () => {
    vi.useFakeTimers();

    for (let i = 0; i < 10; i++) {
      limiter.isRateLimited("1.2.3.4");
    }
    expect(limiter.isRateLimited("1.2.3.4")).toBe(true);

    // Advance time past the window
    vi.advanceTimersByTime(WINDOW_MS + 1);

    expect(limiter.isRateLimited("1.2.3.4")).toBe(false);

    vi.useRealTimers();
  });
});
