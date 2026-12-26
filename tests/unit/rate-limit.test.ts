import { describe, expect, it } from "vitest";
import { checkRateLimit } from "@/lib/security/rate-limit";

describe("checkRateLimit", () => {
  it("allows up to maxRequests within the window and blocks overflow", () => {
    const key = `unit-test-${Date.now()}`;
    expect(checkRateLimit(key, { maxRequests: 2, windowMs: 10_000 }).allowed).toBe(true);
    expect(checkRateLimit(key, { maxRequests: 2, windowMs: 10_000 }).allowed).toBe(true);

    const third = checkRateLimit(key, { maxRequests: 2, windowMs: 10_000 });
    expect(third.allowed).toBe(false);
    expect(third.retryAfterSeconds).toBeGreaterThanOrEqual(1);
  });
});
