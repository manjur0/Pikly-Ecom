import { describe, expect, it } from "vitest";
import { getSafeRedirectPath, matchesPrefix } from "@/lib/auth/redirects";
import { formatBDT, getDiscountPercent } from "@/lib/format";

describe("format & redirect helpers", () => {
  it("formats BDT amounts cleanly with taka symbol", () => {
    expect(formatBDT(2850)).toBe("৳2,850");
    expect(formatBDT(950.4)).toBe("৳950");
    expect(formatBDT(0)).toBe("৳0");
  });

  it("computes discount percentage only when comparePrice > price", () => {
    expect(getDiscountPercent(2000, 2500)).toBe(20);
    expect(getDiscountPercent(2000, 2000)).toBeNull();
    expect(getDiscountPercent(2000, null)).toBeNull();
  });

  it("sanitizes unsafe redirect targets", () => {
    expect(getSafeRedirectPath("/account/orders")).toBe("/account/orders");
    expect(getSafeRedirectPath("//evil.example")).toBe("/account");
    expect(getSafeRedirectPath("https://evil.example")).toBe("/account");
    expect(getSafeRedirectPath(undefined, "/shop")).toBe("/shop");
  });

  it("matches route prefixes accurately without false positives", () => {
    expect(matchesPrefix("/admin", "/admin")).toBe(true);
    expect(matchesPrefix("/admin/orders", "/admin")).toBe(true);
    expect(matchesPrefix("/administrator", "/admin")).toBe(false);
  });
});
